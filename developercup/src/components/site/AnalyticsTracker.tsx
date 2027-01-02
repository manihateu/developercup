import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import {
  IDLE_LIMIT_MS,
  flushAnalytics,
  getActiveAnalyticsSession,
  getAnalyticsPath,
  getAnalyticsTitle,
  getStoredEngagedMs,
  isAnalyticsEnabled,
  isTrackableAnalyticsPath,
  normalizeAnalyticsPath,
  setStoredEngagedMs,
  trackInteractionEvent,
  trackPassiveEvent,
} from "@/lib/analytics-client";

const HEARTBEAT_INTERVAL_MS = 10_000;
const SHORT_PAGE_DELAY_MS = 900;
const SCROLL_MILESTONES = [25, 50, 75, 90, 100] as const;
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, input[type="submit"], input[type="button"], [data-track-click]';
const CTA_LABEL_RE =
  /обсудить|оставить заявку|отправить заявку|связаться|получить консультацию|заказать|рассчитать/i;

function getExternalReferrer(value: string): string | undefined {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    if (url.host === window.location.host) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

function getLabel(element: Element): string {
  const explicit = element.getAttribute("data-track-label");
  const aria = element.getAttribute("aria-label");
  const title = element.getAttribute("title");
  const inputValue = element instanceof HTMLInputElement ? element.value : "";
  const text = element.textContent || inputValue;

  return (explicit || aria || text || title || "").replace(/\s+/g, " ").trim().slice(0, 160);
}

function isCtaElement(element: Element, label: string, href: string | undefined): boolean {
  if (
    element.hasAttribute("data-cta") ||
    element.getAttribute("data-track") === "cta" ||
    element.classList.contains("btn--primary") ||
    element.classList.contains("btn--submit")
  ) {
    return true;
  }

  if (href && href.includes("#contact")) return true;
  return CTA_LABEL_RE.test(label);
}

export function AnalyticsTracker() {
  const router = useRouter();

  const activeMsRef = useRef(0);
  const pageActiveMsRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const lastInteractionRef = useRef(0);
  const lastHeartbeatRef = useRef(0);
  const sessionIdRef = useRef<string | null>(null);
  const currentPathRef = useRef<string | null>(null);
  const trackingRef = useRef(false);
  const pageLeftRef = useRef(false);
  const scrollMilestonesRef = useRef<Set<number>>(new Set());
  const firstPageviewSentRef = useRef(false);
  const initialRef = useRef<{ path: string; search: string; referrer: string } | null>(null);

  useEffect(() => {
    if (!isAnalyticsEnabled()) return;

    let dispose: (() => void) | null = null;
    const initTimer = window.setTimeout(() => {
      dispose = setup();
    }, 0);

    function setup(): () => void {
      const initial = initialRef.current ?? {
        path: getAnalyticsPath(),
        search: window.location.search,
        referrer: document.referrer,
      };
      initialRef.current = initial;

      let shortPageTimer: number | null = null;
      let scrollRaf: number | null = null;

      function syncSessionState(): void {
        const active = getActiveAnalyticsSession();
        const nextId = active ? active.sessionId : null;
        if (nextId === sessionIdRef.current) return;

        sessionIdRef.current = nextId;
        activeMsRef.current = nextId ? getStoredEngagedMs() : 0;
        lastHeartbeatRef.current = activeMsRef.current;
        pageActiveMsRef.current = 0;
        scrollMilestonesRef.current.clear();
      }

      function syncActiveTime(now = Date.now()): void {
        if (lastTickRef.current === null) return;

        const since = lastTickRef.current;
        const activeUntil = Math.min(now, lastInteractionRef.current + IDLE_LIMIT_MS);
        if (activeUntil > since) {
          const delta = activeUntil - since;
          activeMsRef.current += delta;
          pageActiveMsRef.current += delta;
        }
        lastTickRef.current = now;
      }

      function touchInteraction(): void {
        syncActiveTime();
        lastInteractionRef.current = Date.now();
      }

      function persistEngaged(): void {
        setStoredEngagedMs(activeMsRef.current);
      }

      function getAttribution(path: string) {
        const attribution: {
          referrer?: string;
          utmSource?: string;
          utmMedium?: string;
          utmCampaign?: string;
        } = {};

        if (firstPageviewSentRef.current) return attribution;

        if (path === initial.path) {
          const referrer = getExternalReferrer(initial.referrer);
          if (referrer) attribution.referrer = referrer;
        }

        const search = path === initial.path ? initial.search : window.location.search;
        try {
          const params = new URLSearchParams(search);
          const source = params.get("utm_source")?.trim();
          const medium = params.get("utm_medium")?.trim();
          const campaign = params.get("utm_campaign")?.trim();
          if (source) attribution.utmSource = source;
          if (medium) attribution.utmMedium = medium;
          if (campaign) attribution.utmCampaign = campaign;
        } catch {
          // Некорректный query string не должен ломать аналитику.
        }

        return attribution;
      }

      function sendPageview(path: string): void {
        if (!isTrackableAnalyticsPath(path)) return;

        const attribution = getAttribution(path);
        firstPageviewSentRef.current = true;

        trackInteractionEvent({
          type: "pageview",
          path,
          title: getAnalyticsTitle(),
          ...attribution,
        });
      }

      function reportNonScrollablePage(): void {
        if (document.visibilityState === "hidden") return;
        if (!trackingRef.current || !currentPathRef.current) return;
        if (!isTrackableAnalyticsPath(currentPathRef.current)) return;
        if (scrollMilestonesRef.current.has(100)) return;

        const doc = document.documentElement;
        if (doc.scrollHeight > window.innerHeight + 2) return;

        scrollMilestonesRef.current.add(100);
        touchInteraction();
        trackInteractionEvent({
          type: "scroll",
          path: currentPathRef.current,
          value: 100,
        });
      }

      function finalizeCurrentPage(): void {
        const path = currentPathRef.current;

        if (!trackingRef.current || !path || !isTrackableAnalyticsPath(path)) {
          lastTickRef.current = null;
          pageActiveMsRef.current = 0;
          scrollMilestonesRef.current.clear();
          return;
        }

        syncSessionState();

        if (sessionIdRef.current) {
          syncActiveTime();
          const durationMs = Math.round(pageActiveMsRef.current);
          const engagedMs = Math.round(activeMsRef.current);
          persistEngaged();

          if (durationMs > 0) {
            trackPassiveEvent({
              type: "page_leave",
              path,
              durationMs,
              engagedMs,
            });
          }
        }

        lastTickRef.current = null;
        pageActiveMsRef.current = 0;
        scrollMilestonesRef.current.clear();
      }

      function beginPage(path: string): void {
        if (shortPageTimer !== null) {
          window.clearTimeout(shortPageTimer);
          shortPageTimer = null;
        }

        currentPathRef.current = path;
        pageLeftRef.current = false;

        if (!isTrackableAnalyticsPath(path)) {
          trackingRef.current = false;
          lastTickRef.current = null;
          pageActiveMsRef.current = 0;
          scrollMilestonesRef.current.clear();
          return;
        }

        trackingRef.current = true;

        syncSessionState();
        lastTickRef.current = Date.now();
        lastInteractionRef.current = Date.now();
        pageActiveMsRef.current = 0;
        scrollMilestonesRef.current.clear();

        sendPageview(path);
        // Если pageview открыл новую сессию, подхватываем её идентификатор до запуска таймеров.
        syncSessionState();

        shortPageTimer = window.setTimeout(() => {
          shortPageTimer = null;
          reportNonScrollablePage();
        }, SHORT_PAGE_DELAY_MS);
      }

      function trackUserActivity(): void {
        if (document.visibilityState === "hidden") return;
        if (!trackingRef.current || !currentPathRef.current) return;
        if (!isTrackableAnalyticsPath(currentPathRef.current)) return;
        touchInteraction();
      }

      function handlePointerDown(): void {
        trackUserActivity();
      }

      function handleKeyDown(): void {
        trackUserActivity();
      }

      function handleFocusIn(): void {
        trackUserActivity();
      }

      function processScroll(): void {
        if (document.visibilityState === "hidden") return;
        if (!trackingRef.current || !currentPathRef.current) return;
        if (!isTrackableAnalyticsPath(currentPathRef.current)) return;

        touchInteraction();

        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - window.innerHeight;
        const percent =
          scrollable <= 0
            ? 100
            : Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));

        for (const milestone of SCROLL_MILESTONES) {
          if (percent >= milestone && !scrollMilestonesRef.current.has(milestone)) {
            scrollMilestonesRef.current.add(milestone);
            trackInteractionEvent({
              type: "scroll",
              path: currentPathRef.current,
              value: milestone,
            });
          }
        }
      }

      function handleScroll(): void {
        if (scrollRaf !== null) return;
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = null;
          processScroll();
        });
      }

      function handleClick(event: MouseEvent): void {
        if (!trackingRef.current || !currentPathRef.current) return;
        if (!isTrackableAnalyticsPath(currentPathRef.current)) return;

        const target = event.target;
        if (!(target instanceof Element)) return;

        const element = target.closest(INTERACTIVE_SELECTOR);
        if (!element) return;

        touchInteraction();

        const label = getLabel(element);
        const href = element.getAttribute("href") || undefined;
        const sectionElement = element.closest("section[id], [data-section], header, footer, form");
        const section = sectionElement
          ? sectionElement.getAttribute("data-section") ||
            sectionElement.id ||
            sectionElement.tagName.toLowerCase()
          : undefined;

        trackInteractionEvent({
          type: "click",
          path: currentPathRef.current,
          label: label || undefined,
          href,
          section: section ? section.slice(0, 80) : undefined,
          isCta: isCtaElement(element, label, href),
        });
      }

      function handleHeartbeat(): void {
        if (document.visibilityState === "hidden") return;
        if (!trackingRef.current || !currentPathRef.current) return;
        if (!isTrackableAnalyticsPath(currentPathRef.current)) return;

        syncSessionState();
        if (!sessionIdRef.current) return;

        syncActiveTime();
        const engagedMs = Math.round(activeMsRef.current);
        persistEngaged();

        if (engagedMs <= lastHeartbeatRef.current) return;
        lastHeartbeatRef.current = engagedMs;

        trackPassiveEvent({
          type: "heartbeat",
          path: currentPathRef.current,
          engagedMs,
        });
      }

      function handleVisibilityChange(): void {
        if (document.visibilityState === "hidden") {
          if (
            trackingRef.current &&
            currentPathRef.current &&
            isTrackableAnalyticsPath(currentPathRef.current)
          ) {
            syncSessionState();

            if (sessionIdRef.current) {
              syncActiveTime();
              const engagedMs = Math.round(activeMsRef.current);
              persistEngaged();

              if (engagedMs > lastHeartbeatRef.current) {
                lastHeartbeatRef.current = engagedMs;
                trackPassiveEvent({
                  type: "heartbeat",
                  path: currentPathRef.current,
                  engagedMs,
                });
              }
            }
          }

          lastTickRef.current = null;
          flushAnalytics({ beacon: true });
          return;
        }

        if (!trackingRef.current || !currentPathRef.current) return;
        if (!isTrackableAnalyticsPath(currentPathRef.current)) return;

        syncSessionState();

        if (!sessionIdRef.current) {
          beginPage(currentPathRef.current);
          return;
        }

        lastTickRef.current = Date.now();
        lastInteractionRef.current = Date.now();
      }

      function handlePageHide(): void {
        if (!pageLeftRef.current && trackingRef.current) {
          pageLeftRef.current = true;
          finalizeCurrentPage();
        }
        flushAnalytics({ beacon: true });
      }

      function handlePageShow(event: PageTransitionEvent): void {
        if (!event.persisted) return;
        if (!pageLeftRef.current) return;

        const path = currentPathRef.current;
        if (!path || !isTrackableAnalyticsPath(path)) return;

        beginPage(path);
      }

      function handleRouteChange(url: string): void {
        let nextPath: string;
        try {
          nextPath = normalizeAnalyticsPath(new URL(url, window.location.origin).pathname);
        } catch {
          return;
        }

        if (nextPath === currentPathRef.current) return;
        if (pageLeftRef.current) return;

        finalizeCurrentPage();
        beginPage(nextPath);
      }

      const heartbeatTimer = window.setInterval(handleHeartbeat, HEARTBEAT_INTERVAL_MS);

      document.addEventListener("pointerdown", handlePointerDown, true);
      document.addEventListener("keydown", handleKeyDown, true);
      document.addEventListener("focusin", handleFocusIn, true);
      document.addEventListener("click", handleClick, true);
      document.addEventListener("visibilitychange", handleVisibilityChange);
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("pagehide", handlePageHide);
      window.addEventListener("pageshow", handlePageShow);
      window.addEventListener("load", reportNonScrollablePage);
      router.events.on("routeChangeComplete", handleRouteChange);

      beginPage(initial.path);

      return () => {
        router.events.off("routeChangeComplete", handleRouteChange);
        document.removeEventListener("pointerdown", handlePointerDown, true);
        document.removeEventListener("keydown", handleKeyDown, true);
        document.removeEventListener("focusin", handleFocusIn, true);
        document.removeEventListener("click", handleClick, true);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("pagehide", handlePageHide);
        window.removeEventListener("pageshow", handlePageShow);
        window.removeEventListener("load", reportNonScrollablePage);
        window.clearInterval(heartbeatTimer);

        if (shortPageTimer !== null) window.clearTimeout(shortPageTimer);
        if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);

        if (!pageLeftRef.current && trackingRef.current) {
          pageLeftRef.current = true;
          finalizeCurrentPage();
        }
        flushAnalytics({ beacon: true });
      };
    }

    return () => {
      window.clearTimeout(initTimer);
      if (dispose) {
        dispose();
        dispose = null;
      }
    };
  }, [router.events]);

  return null;
}
