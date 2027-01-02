import db from "./db";

export const CLIENT_EVENT_TYPES = [
  "pageview",
  "page_leave",
  "click",
  "scroll",
  "heartbeat",
  "form_start",
] as const;

export type ClientEventType = (typeof CLIENT_EVENT_TYPES)[number];

type CollectPayload = {
  visitorId?: unknown;
  sessionId?: unknown;
  startedAt?: unknown;
  screen?: unknown;
  language?: unknown;
  events?: unknown;
};

type CleanEvent = {
  type: ClientEventType;
  path: string | null;
  label: string | null;
  href: string | null;
  section: string | null;
  value: number | null;
  durationMs: number | null;
  isCta: boolean;
  engagedMs: number | null;
  title: string | null;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
};

type SessionRow = {
  id: string;
  exit_path: string;
  entry_path: string;
};

const ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const SCREEN_RE = /^\d{3,5}x\d{3,5}$/;
const LANGUAGE_RE = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/;
const MAX_DURATION_MS = 2 * 60 * 60 * 1000;
const MAX_ENGAGED_MS = 24 * 60 * 60 * 1000;
const MAX_EVENTS_PER_BATCH = 80;

function toText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  return cleaned.slice(0, maxLength);
}

function toInt(value: unknown, min: number, max: number): number | null {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.min(max, Math.max(min, Math.round(number)));
}

export function sanitizeId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const id = value.trim();
  return ID_RE.test(id) ? id : null;
}

export function sanitizePath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let path = value.trim();
  if (!path) return null;

  try {
    if (/^https?:\/\//i.test(path)) {
      path = new URL(path).pathname;
    }
  } catch {
    return null;
  }

  path = path.split("#")[0].split("?")[0];
  if (!path.startsWith("/")) path = "/" + path;
  path = path.replace(/\/{2,}/g, "/");
  if (path.length > 1) path = path.replace(/\/+$/, "");

  if (path === "/api" || path.startsWith("/api/") || path === "/admin" || path.startsWith("/admin/")) {
    return null;
  }

  return path.slice(0, 200) || "/";
}

function sanitizeScreen(value: unknown): string | null {
  const screen = toText(value, 24);
  return screen && SCREEN_RE.test(screen) ? screen : null;
}

function sanitizeLanguage(value: unknown): string | null {
  const language = toText(value, 24);
  return language && LANGUAGE_RE.test(language) ? language : null;
}

function sanitizeReferrer(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString().slice(0, 500);
  } catch {
    return null;
  }
}

function normalizeUtm(value: unknown): string | null {
  return toText(value, 100)?.toLowerCase() ?? null;
}

export function isBotUserAgent(userAgent: string): boolean {
  if (!userAgent) return false;
  return /googlebot|bingbot|yandexbot|yandeximages|mail\.ru_bot|telegrambot|twitterbot|facebookexternalhit|facebookbot|applebot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|duckduckbot|slurp|crawler|spider|crawling|headlesschrome|lighthouse|pagespeed|curl\/|wget\/|python-requests|python-urllib|go-http-client|node-fetch|axios\/|okhttp|postmanruntime|libwww-perl|scrapy|apache-httpclient/i.test(
    userAgent
  );
}

export function detectClient(userAgent: string): { device: string; browser: string; os: string } {
  const ua = userAgent.toLowerCase();

  let device = "desktop";
  if (/ipad|tablet|playbook|silk/.test(ua) || (/macintosh/.test(ua) && /mobile/.test(ua))) {
    device = "tablet";
  } else if (/android(?!.*mobile)/.test(ua)) {
    device = "tablet";
  } else if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(ua)) {
    device = "mobile";
  }

  let browser = "Другое";
  if (/yabrowser|yaapp_android|yaapp_ios/.test(ua)) browser = "Яндекс.Браузер";
  else if (/edg\//.test(ua)) browser = "Edge";
  else if (/opr\/|opera/.test(ua)) browser = "Opera";
  else if (/crios\/|chrome\//.test(ua)) browser = "Chrome";
  else if (/fxios\/|firefox\//.test(ua)) browser = "Firefox";
  else if (/safari\//.test(ua)) browser = "Safari";

  let os = "Другое";
  if (/iphone|ipad|ipod/.test(ua)) os = "iOS";
  else if (/android/.test(ua)) os = "Android";
  else if (/windows/.test(ua)) os = "Windows";
  else if (/mac os x|macintosh/.test(ua)) os = "macOS";
  else if (/linux/.test(ua)) os = "Linux";

  return { device, browser, os };
}

export function resolveSource(referrer: string | null, utmSource: string | null): string {
  if (utmSource) return utmSource;
  if (!referrer) return "Прямой заход";

  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "Прямой заход";
  }
  if (!host) return "Прямой заход";

  if (host === "developercup.tech" || host.endsWith(".developercup.tech")) return "Прямой заход";

  if (host.includes("yandex") || host === "ya.ru" || host.endsWith(".ya.ru")) return "Яндекс";
  if (host.includes("google.")) return "Google";
  if (host.includes("bing.com")) return "Bing";
  if (host.includes("duckduckgo.com")) return "DuckDuckGo";
  if (host.includes("mail.ru")) return "Mail.ru";
  if (host.includes("rambler.ru")) return "Rambler";
  if (host.includes("search.yahoo.")) return "Yahoo";

  if (host === "t.me" || host.endsWith(".telegram.org") || host === "telegram.me") return "Telegram";
  if (host.includes("vk.com") || host.includes("vk.ru")) return "ВКонтакте";
  if (host.includes("instagram.com")) return "Instagram";
  if (host.includes("facebook.com")) return "Facebook";
  if (host.includes("youtube.com") || host.includes("youtu.be")) return "YouTube";
  if (host === "x.com" || host.includes("twitter.com")) return "X (Twitter)";
  if (host.includes("linkedin.com")) return "LinkedIn";
  if (host.includes("ok.ru")) return "Одноклассники";
  if (host.includes("dzen.ru")) return "Дзен";
  if (host.includes("pinterest.")) return "Pinterest";
  if (host.includes("tiktok.com")) return "TikTok";
  if (host.includes("whatsapp.com")) return "WhatsApp";

  return host.slice(0, 120);
}

function parseEvent(raw: unknown): CleanEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const input = raw as Record<string, unknown>;
  const type = input.type;
  if (typeof type !== "string" || !(CLIENT_EVENT_TYPES as readonly string[]).includes(type)) {
    return null;
  }

  const hasPath = input.path !== undefined && input.path !== null && input.path !== "";
  const path = hasPath ? sanitizePath(input.path) : null;
  if (hasPath && path === null) return null;
  if (type === "pageview" && path === null) return null;

  return {
    type: type as ClientEventType,
    path,
    label: toText(input.label, 160),
    href: toText(input.href, 400),
    section: toText(input.section, 80),
    value: toInt(input.value, 0, 100),
    durationMs: toInt(input.durationMs, 0, MAX_DURATION_MS),
    isCta: input.isCta === true,
    engagedMs: toInt(input.engagedMs, 0, MAX_ENGAGED_MS),
    title: toText(input.title, 180),
    referrer: sanitizeReferrer(input.referrer),
    utmSource: normalizeUtm(input.utmSource),
    utmMedium: normalizeUtm(input.utmMedium),
    utmCampaign: normalizeUtm(input.utmCampaign),
  };
}

const insertEvent = db.prepare(
  `INSERT INTO analytics_events
    (session_id, visitor_id, type, path, label, href, section, value, duration_ms, is_cta, meta, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

const insertSession = db.prepare(
  `INSERT INTO analytics_sessions
    (id, visitor_id, started_at, last_seen_at, entry_path, exit_path, referrer, source,
     utm_source, utm_medium, utm_campaign, device, browser, os, screen, language,
     form_started, form_attempts, form_errors, leads)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

const updateSession = db.prepare(
  `UPDATE analytics_sessions SET
     last_seen_at = ?,
     engaged_ms = MAX(engaged_ms, ?),
     pageviews = pageviews + ?,
     clicks = clicks + ?,
     cta_clicks = cta_clicks + ?,
     scroll_depth = MAX(scroll_depth, ?),
     form_started = MAX(form_started, ?),
     exit_path = COALESCE(?, exit_path),
     screen = COALESCE(screen, ?),
     language = COALESCE(language, ?)
   WHERE id = ?`
);

const ingestTransaction = db.transaction(
  (
    sessionId: string,
    visitorId: string,
    events: CleanEvent[],
    context: {
      now: number;
      startedAt: number;
      screen: string | null;
      language: string | null;
      userAgent: string;
    }
  ) => {
    const existing = db
      .prepare("SELECT id, exit_path, entry_path FROM analytics_sessions WHERE id = ?")
      .get(sessionId) as SessionRow | undefined;

    const firstPageview = events.find((event) => event.type === "pageview");
    const fallbackPath =
      firstPageview?.path ?? events.find((event) => event.path)?.path ?? "/";

    if (!existing) {
      const client = detectClient(context.userAgent);
      const source = resolveSource(
        firstPageview?.referrer ?? null,
        firstPageview?.utmSource ?? null
      );
      // Форма может отправиться раньше, чем батч с pageview создаст сессию.
      // Подхватываем такие события и заявки, чтобы не потерять конверсию.
      const priorForms = db
        .prepare(
          `SELECT
             COALESCE(SUM(CASE WHEN type = 'form_start' THEN 1 ELSE 0 END), 0) AS starts,
             COALESCE(SUM(CASE WHEN type = 'form_submit' THEN 1 ELSE 0 END), 0) AS attempts,
             COALESCE(SUM(CASE WHEN type = 'form_error' THEN 1 ELSE 0 END), 0) AS errors
           FROM analytics_events
           WHERE session_id = ?`
        )
        .get(sessionId) as { starts: number; attempts: number; errors: number };
      const priorLeads = db
        .prepare("SELECT COUNT(*) AS count FROM analytics_leads WHERE session_id = ?")
        .get(sessionId) as { count: number };
      insertSession.run(
        sessionId,
        visitorId,
        context.startedAt,
        context.now,
        fallbackPath,
        fallbackPath,
        firstPageview?.referrer ?? null,
        source,
        firstPageview?.utmSource ?? null,
        firstPageview?.utmMedium ?? null,
        firstPageview?.utmCampaign ?? null,
        client.device,
        client.browser,
        client.os,
        context.screen,
        context.language,
        priorForms.starts > 0 ? 1 : 0,
        priorForms.attempts,
        priorForms.errors,
        priorLeads.count
      );
    }

    let pageviews = 0;
    let clicks = 0;
    let ctaClicks = 0;
    let maxScroll = 0;
    let formStarted = 0;
    let maxEngaged = 0;
    let exitPath: string | null = null;

    for (const event of events) {
      if (event.engagedMs !== null) {
        maxEngaged = Math.max(maxEngaged, event.engagedMs);
      }

      if (event.type === "heartbeat") {
        continue;
      }

      const path = event.path ?? existing?.exit_path ?? fallbackPath;
      const meta = event.title ? JSON.stringify({ title: event.title }) : null;

      insertEvent.run(
        sessionId,
        visitorId,
        event.type,
        path,
        event.label,
        event.href,
        event.section,
        event.value,
        event.durationMs,
        event.isCta ? 1 : 0,
        meta,
        context.now
      );

      if (event.type === "pageview") {
        pageviews += 1;
        exitPath = path;
      } else if (event.type === "click") {
        clicks += 1;
        if (event.isCta) ctaClicks += 1;
      } else if (event.type === "scroll") {
        maxScroll = Math.max(maxScroll, event.value ?? 0);
      } else if (event.type === "form_start") {
        formStarted = 1;
      }
    }

    updateSession.run(
      context.now,
      maxEngaged,
      pageviews,
      clicks,
      ctaClicks,
      maxScroll,
      formStarted,
      exitPath,
      context.screen,
      context.language,
      sessionId
    );
  }
);

export function ingestAnalyticsEvents(
  payload: unknown,
  userAgent: string,
  now = Date.now()
): { accepted: number } {
  if (!payload || typeof payload !== "object") return { accepted: 0 };

  const input = payload as CollectPayload;
  const visitorId = sanitizeId(input.visitorId);
  const sessionId = sanitizeId(input.sessionId);
  if (!visitorId || !sessionId) return { accepted: 0 };

  const rawEvents = Array.isArray(input.events) ? input.events.slice(0, MAX_EVENTS_PER_BATCH) : [];
  const events = rawEvents.map(parseEvent).filter((event): event is CleanEvent => event !== null);
  if (events.length === 0) return { accepted: 0 };

  const rawStartedAt = typeof input.startedAt === "number" ? input.startedAt : Number(input.startedAt);
  const startedAt =
    Number.isFinite(rawStartedAt) && rawStartedAt > now - 48 * 60 * 60 * 1000 && rawStartedAt <= now
      ? Math.round(rawStartedAt)
      : now;

  ingestTransaction(sessionId, visitorId, events, {
    now,
    startedAt,
    screen: sanitizeScreen(input.screen),
    language: sanitizeLanguage(input.language),
    userAgent,
  });

  return { accepted: events.length };
}

export type FormContext = {
  sessionId?: unknown;
  visitorId?: unknown;
  page?: unknown;
  topic?: unknown;
};

function sessionExists(sessionId: string | null): sessionId is string {
  if (!sessionId) return false;
  return Boolean(db.prepare("SELECT 1 FROM analytics_sessions WHERE id = ?").get(sessionId));
}

function contextIds(context: FormContext): {
  sessionId: string | null;
  visitorId: string | null;
  page: string;
  topic: string | null;
} {
  return {
    sessionId: sanitizeId(context.sessionId),
    visitorId: sanitizeId(context.visitorId),
    page: sanitizePath(context.page) ?? "/",
    topic: toText(context.topic, 120),
  };
}

export function recordFormAttempt(context: FormContext, now = Date.now()): void {
  const { sessionId, visitorId, page, topic } = contextIds(context);
  const knownSession = sessionExists(sessionId) ? sessionId : null;

  db.transaction(() => {
    db.prepare(
      `INSERT INTO analytics_events (session_id, visitor_id, type, path, label, created_at)
       VALUES (?, ?, 'form_submit', ?, ?, ?)`
    ).run(sessionId, visitorId, page, topic, now);

    if (knownSession) {
      db.prepare(
        `UPDATE analytics_sessions
         SET form_attempts = form_attempts + 1, last_seen_at = ?, exit_path = ?
         WHERE id = ?`
      ).run(now, page, knownSession);
    }
  })();
}

export function recordFormError(context: FormContext, now = Date.now()): void {
  const { sessionId, visitorId, page, topic } = contextIds(context);
  const knownSession = sessionExists(sessionId) ? sessionId : null;

  db.transaction(() => {
    db.prepare(
      `INSERT INTO analytics_events (session_id, visitor_id, type, path, label, created_at)
       VALUES (?, ?, 'form_error', ?, ?, ?)`
    ).run(sessionId, visitorId, page, topic, now);

    if (knownSession) {
      db.prepare(
        `UPDATE analytics_sessions
         SET form_errors = form_errors + 1, last_seen_at = ?
         WHERE id = ?`
      ).run(now, knownSession);
    }
  })();
}

export type LeadInput = FormContext & {
  name?: unknown;
  email?: unknown;
  message?: unknown;
};

export function recordLead(input: LeadInput, now = Date.now()): number {
  const { sessionId, visitorId, page, topic } = contextIds(input);
  const knownSession = sessionExists(sessionId) ? sessionId : null;
  const name = toText(input.name, 200) ?? "Без имени";
  const email = toText(input.email, 300) ?? "";
  const message = toText(input.message, 5000);

  return db.transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO analytics_leads
          (session_id, visitor_id, name, email, topic, message, page, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(sessionId, visitorId, name, email, topic, message, page, now);

    db.prepare(
      `INSERT INTO analytics_events (session_id, visitor_id, type, path, label, created_at)
       VALUES (?, ?, 'lead', ?, ?, ?)`
    ).run(sessionId, visitorId, page, topic, now);

    if (knownSession) {
      db.prepare(
        `UPDATE analytics_sessions
         SET leads = leads + 1, last_seen_at = ?, exit_path = ?
         WHERE id = ?`
      ).run(now, page, knownSession);
    }

    return Number(result.lastInsertRowid);
  })();
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function allowCollectRequest(key: string, now = Date.now()): boolean {
  if (rateBuckets.size > 5000) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(bucketKey);
    }
  }

  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= 240) return false;
  bucket.count += 1;
  return true;
}
