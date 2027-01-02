const VISITOR_KEY = "dc_vid";
const SESSION_KEY = "dc_sid";
const SESSION_START_KEY = "dc_sst";
const LAST_ACTIVITY_KEY = "dc_last";
const ENGAGED_KEY = "dc_eng";

export const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
export const IDLE_LIMIT_MS = 5 * 60 * 1000;

const HEARTBEAT_INTERVAL_MS = 10_000;
const FLUSH_INTERVAL_MS = 4_000;
const MAX_QUEUE_SIZE = 20;
const MAX_ENGAGED_MS = 24 * 60 * 60 * 1000;
const MAX_STORED_ENGAGED_MS = MAX_ENGAGED_MS;

export type AnalyticsClientEvent = {
  type: "pageview" | "page_leave" | "click" | "scroll" | "heartbeat" | "form_start";
  path?: string;
  title?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  label?: string;
  href?: string;
  section?: string;
  value?: number;
  durationMs?: number;
  engagedMs?: number;
  isCta?: boolean;
};

export type AnalyticsIdentity = {
  visitorId: string;
  sessionId: string;
  startedAt: number;
  isNewSession: boolean;
};

export type ActiveAnalyticsSession = {
  sessionId: string;
  startedAt: number;
  lastActivity: number;
};

type QueuedEvent = {
  identity: AnalyticsIdentity;
  event: AnalyticsClientEvent;
};

type CollectPayload = {
  visitorId: string;
  sessionId: string;
  startedAt: number;
  screen?: string;
  language?: string;
  events: AnalyticsClientEvent[];
};

const memoryStorage: Record<string, string> = {};
let queue: QueuedEvent[] = [];
let flushTimer: number | null = null;

function canUseDom(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

export function isAnalyticsEnabled(): boolean {
  if (!canUseDom()) return false;

  const navigatorWithPrivacy = window.navigator as Navigator & {
    globalPrivacyControl?: boolean;
  };
  const legacyWindow = window as Window & { doNotTrack?: string | null };

  if (
    navigatorWithPrivacy.doNotTrack === "1" ||
    legacyWindow.doNotTrack === "1" ||
    navigatorWithPrivacy.globalPrivacyControl === true
  ) {
    return false;
  }

  return true;
}

function readKey(key: string): string | null {
  try {
    const value = window.localStorage.getItem(key);
    if (value !== null) return value;
  } catch {
    // localStorage может быть недоступен в приватном режиме — используем память страницы.
  }
  return memoryStorage[key] ?? null;
}

function writeKey(key: string, value: string): void {
  memoryStorage[key] = value;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // В памяти значение уже сохранено.
  }
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return (
    "dc-" +
    Date.now().toString(36) +
    "-" +
    Math.random().toString(36).slice(2, 12) +
    Math.random().toString(36).slice(2, 6)
  );
}

function isValidStoredId(value: string | null): value is string {
  return Boolean(value && /^[a-zA-Z0-9_-]{8,64}$/.test(value));
}

function currentStoredEngagedMs(): number {
  const value = Number(readKey(ENGAGED_KEY));
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_STORED_ENGAGED_MS, Math.max(0, Math.round(value)));
}

export function getStoredEngagedMs(): number {
  return currentStoredEngagedMs();
}

export function setStoredEngagedMs(value: number): void {
  if (!Number.isFinite(value)) return;
  const clamped = Math.min(MAX_STORED_ENGAGED_MS, Math.max(0, Math.round(value)));
  writeKey(ENGAGED_KEY, String(clamped));
}

function readStoredSession(now: number): ActiveAnalyticsSession | null {
  const sessionId = readKey(SESSION_KEY);
  const rawStartedAt = readKey(SESSION_START_KEY);
  const rawLastActivity = readKey(LAST_ACTIVITY_KEY);

  if (!isValidStoredId(sessionId) || rawStartedAt === null || rawLastActivity === null) {
    return null;
  }

  const startedAt = Number(rawStartedAt);
  const lastActivity = Number(rawLastActivity);
  if (!Number.isFinite(startedAt) || !Number.isFinite(lastActivity)) return null;
  if (now - lastActivity > SESSION_TIMEOUT_MS) return null;

  return { sessionId, startedAt, lastActivity };
}

/**
 * Возвращает текущую сессию, только если она ещё не истекла по 30-минутному таймауту.
 * Ничего не создаёт и не продлевает.
 */
export function getActiveAnalyticsSession(now = Date.now()): ActiveAnalyticsSession | null {
  if (!isAnalyticsEnabled()) return null;
  return readStoredSession(now);
}

export function getAnalyticsIdentity(
  options: { touch?: boolean } = {}
): AnalyticsIdentity | null {
  if (!isAnalyticsEnabled()) return null;

  const now = Date.now();
  const touch = options.touch !== false;
  const current = readStoredSession(now);

  if (current) {
    let visitorId = readKey(VISITOR_KEY);
    if (!isValidStoredId(visitorId)) {
      visitorId = makeId();
      writeKey(VISITOR_KEY, visitorId);
    }

    if (touch) writeKey(LAST_ACTIVITY_KEY, String(now));

    return {
      visitorId,
      sessionId: current.sessionId,
      startedAt: current.startedAt,
      isNewSession: false,
    };
  }

  if (!touch) return null;

  let visitorId = readKey(VISITOR_KEY);
  if (!isValidStoredId(visitorId)) {
    visitorId = makeId();
    writeKey(VISITOR_KEY, visitorId);
  }

  const sessionId = makeId();
  writeKey(SESSION_KEY, sessionId);
  writeKey(SESSION_START_KEY, String(now));
  writeKey(LAST_ACTIVITY_KEY, String(now));
  writeKey(ENGAGED_KEY, "0");

  return {
    visitorId,
    sessionId,
    startedAt: now,
    isNewSession: true,
  };
}

/**
 * Контекст для формы: возвращает идентификаторы сессии и страницу, а если сессия
 * успела истечь — сразу ставит pageview новой сессии, чтобы заявка не потеряла
 * привязку к странице входа.
 */
export function getFormAnalyticsContext(): {
  visitorId?: string;
  sessionId?: string;
  page: string;
} {
  const page = getAnalyticsPath();
  const identity = getAnalyticsIdentity();
  if (!identity) return { page };

  if (identity.isNewSession) {
    pushEvent(identity, {
      type: "pageview",
      path: page,
      title: getAnalyticsTitle(),
    });
  }

  return {
    visitorId: identity.visitorId,
    sessionId: identity.sessionId,
    page,
  };
}

export function normalizeAnalyticsPath(input: string): string {
  let path = input.trim().split("#")[0].split("?")[0];
  if (!path) return "/";
  if (!path.startsWith("/")) path = "/" + path;
  path = path.replace(/\/{2,}/g, "/");
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return path.slice(0, 200) || "/";
}

export function getAnalyticsPath(): string {
  if (!canUseDom()) return "/";
  return normalizeAnalyticsPath(window.location.pathname);
}

export function isTrackableAnalyticsPath(path: string): boolean {
  return !(
    path === "/admin" ||
    path.startsWith("/admin/") ||
    path === "/api" ||
    path.startsWith("/api/") ||
    path.startsWith("/_next/")
  );
}

export function getAnalyticsTitle(): string {
  if (!canUseDom()) return "";
  return (document.title || "").replace(/\s+/g, " ").trim().slice(0, 180);
}

function getScreen(): string | undefined {
  if (!canUseDom()) return undefined;
  const { width, height } = window.screen;
  if (!Number.isFinite(width) || !Number.isFinite(height)) return undefined;
  return Math.round(width) + "x" + Math.round(height);
}

function getLanguage(): string | undefined {
  if (!canUseDom()) return undefined;
  return window.navigator.language || undefined;
}

function clearFlushTimer(): void {
  if (flushTimer !== null) {
    window.clearTimeout(flushTimer);
    flushTimer = null;
  }
}

function scheduleFlush(): void {
  if (flushTimer !== null) return;
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    flushAnalytics();
  }, FLUSH_INTERVAL_MS);
}

function pushEvent(identity: AnalyticsIdentity, event: AnalyticsClientEvent): void {
  queue.push({ identity, event });

  if (queue.length >= MAX_QUEUE_SIZE) {
    flushAnalytics();
  } else {
    scheduleFlush();
  }
}

/**
 * Пользовательское событие: продлевает сессию. Если сессия успела истечь,
 * перед событием автоматически ставится pageview, чтобы новая сессия
 * не начиналась с клика или отправки формы.
 */
export function trackInteractionEvent(event: AnalyticsClientEvent): void {
  if (!isAnalyticsEnabled()) return;

  const identity = getAnalyticsIdentity();
  if (!identity) return;

  if (identity.isNewSession && event.type !== "pageview") {
    pushEvent(identity, {
      type: "pageview",
      path: getAnalyticsPath(),
      title: getAnalyticsTitle(),
    });
  }

  pushEvent(identity, event);
}

/**
 * Служебное событие (heartbeat, page_leave): не продлевает сессию.
 * Если сессия уже истекла, событие отбрасывается.
 */
export function trackPassiveEvent(event: AnalyticsClientEvent): boolean {
  if (!isAnalyticsEnabled()) return false;

  const identity = getAnalyticsIdentity({ touch: false });
  if (!identity) return false;

  pushEvent(identity, event);
  return true;
}

export function trackFormStart(
  options: { path?: string; label?: string; section?: string } = {}
): void {
  trackInteractionEvent({
    type: "form_start",
    path: options.path ?? getAnalyticsPath(),
    label: options.label ?? "contact_form",
    section: options.section ?? "contact",
  });
}

function sendWithFetch(body: string, keepalive: boolean): void {
  try {
    void fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive,
      credentials: "same-origin",
    }).catch(() => undefined);
  } catch {
    // Сетевые сбои аналитики не должны влиять на работу сайта.
  }
}

function sendWithBeacon(body: string): boolean {
  if (!canUseDom() || typeof window.navigator.sendBeacon !== "function") return false;

  try {
    return window.navigator.sendBeacon(
      "/api/analytics/collect",
      new Blob([body], { type: "application/json" })
    );
  } catch {
    return false;
  }
}

function groupBySession(items: QueuedEvent[]): QueuedEvent[][] {
  const groups: QueuedEvent[][] = [];
  const indexBySession = new Map<string, number>();

  for (const item of items) {
    const existing = indexBySession.get(item.identity.sessionId);
    if (existing === undefined) {
      indexBySession.set(item.identity.sessionId, groups.length);
      groups.push([item]);
    } else {
      groups[existing].push(item);
    }
  }

  return groups;
}

export function flushAnalytics(options: { beacon?: boolean } = {}): void {
  if (!canUseDom()) {
    queue = [];
    return;
  }

  clearFlushTimer();
  if (queue.length === 0) return;

  const items = queue;
  queue = [];

  const groups = groupBySession(items);
  const screen = getScreen();
  const language = getLanguage();

  for (const group of groups) {
    const identity = group[0].identity;
    const payload: CollectPayload = {
      visitorId: identity.visitorId,
      sessionId: identity.sessionId,
      startedAt: identity.startedAt,
      screen,
      language,
      events: group.map((item) => item.event),
    };

    const body = JSON.stringify(payload);
    if (options.beacon === true) {
      if (!sendWithBeacon(body)) sendWithFetch(body, true);
    } else {
      sendWithFetch(body, false);
    }
  }
}

export function getAnalyticsTiming() {
  return {
    heartbeatIntervalMs: HEARTBEAT_INTERVAL_MS,
    flushIntervalMs: FLUSH_INTERVAL_MS,
    idleLimitMs: IDLE_LIMIT_MS,
    sessionTimeoutMs: SESSION_TIMEOUT_MS,
    maxQueueSize: MAX_QUEUE_SIZE,
  };
}