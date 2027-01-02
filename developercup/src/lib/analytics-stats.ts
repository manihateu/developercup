import db from "./db";
import type {
  AnalyticsCampaignRow,
  AnalyticsClickRow,
  AnalyticsDailyPoint,
  AnalyticsFunnelStep,
  AnalyticsLandingRow,
  AnalyticsLeadRow,
  AnalyticsPageRow,
  AnalyticsShareRow,
  AnalyticsSourceRow,
  AnalyticsStats,
  AnalyticsSummary,
} from "./analytics-types";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 90;

type CountRow = { count: number | null };
type AvgRow = { avg: number | null };

type SummaryRow = {
  sessions: number;
  visitors: number;
  pageviews: number | null;
  clicks: number | null;
  cta_clicks: number | null;
  form_started_sessions: number | null;
  form_attempts: number | null;
  form_errors: number | null;
  engaged_sessions: number;
  bounce_sessions: number;
  scroll50_sessions: number;
  total_session_time: number | null;
  avg_scroll_depth: number | null;
};

type DailySessionRow = {
  date: string;
  sessions: number;
  visitors: number;
  pageviews: number | null;
  clicks: number | null;
};

type DailyLeadRow = { date: string; leads: number };
type PageRow = {
  path: string;
  views: number;
  sessions: number;
  avg_time: number | null;
  clicks: number | null;
  leads: number | null;
};
type LandingRow = {
  path: string;
  sessions: number;
  bounces: number | null;
  total_time: number | null;
  leads: number | null;
};
type SourceRow = { source: string; sessions: number; leads: number | null };
type ShareRow = { name: string; sessions: number };
type CampaignRow = { source: string; medium: string; campaign: string; sessions: number; leads: number | null };
type ClickRow = {
  label: string;
  href: string;
  is_cta: number;
  count: number;
  sessions: number;
  paths: string | null;
};
type LeadRow = {
  id: number;
  name: string;
  email: string;
  topic: string | null;
  message: string | null;
  page: string | null;
  source: string;
  created_at: number;
};

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function round1(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

function percent(part: number, total: number): number {
  if (!total) return 0;
  return round1((part / total) * 100);
}

const ENGAGED_CONDITION = `(
  engaged_ms >= 15000 OR clicks > 0 OR scroll_depth >= 50 OR form_started = 1 OR leads > 0
)`;

const BOUNCE_CONDITION = `pageviews <= 1 AND NOT ${ENGAGED_CONDITION}`;

export type StatsOptions = {
  days?: number;
  tzOffset?: number;
  now?: number;
};

export function getAnalyticsStats(options: StatsOptions = {}): AnalyticsStats {
  const days = clampInt(options.days, 1, MAX_RANGE_DAYS, 7);
  const tzOffset = clampInt(options.tzOffset, -840, 840, 0);
  const now = options.now ?? Date.now();
  const sqlTz = `${-tzOffset} minutes`;

  const localTodayStart = Math.floor((now - tzOffset * 60_000) / DAY_MS) * DAY_MS;
  const sinceMs = localTodayStart - (days - 1) * DAY_MS + tzOffset * 60_000;
  const sinceIso = new Date(sinceMs).toISOString();
  const untilIso = new Date(now).toISOString();

  const totalLeads =
    (db.prepare("SELECT COUNT(*) AS count FROM analytics_leads WHERE created_at >= ?").get(sinceMs) as CountRow).count ?? 0;

  const leadVisitors =
    (
      db
        .prepare(
          "SELECT COUNT(DISTINCT visitor_id) AS count FROM analytics_leads WHERE created_at >= ? AND visitor_id IS NOT NULL"
        )
        .get(sinceMs) as CountRow
    ).count ?? 0;

  const avgPageMs =
    (
      db
        .prepare(
          "SELECT AVG(duration_ms) AS avg FROM analytics_events WHERE type = 'page_leave' AND duration_ms > 0 AND created_at >= ?"
        )
        .get(sinceMs) as AvgRow
    ).avg ?? 0;

  const sessionSummary = db
    .prepare(
      `SELECT
         COUNT(*) AS sessions,
         COUNT(DISTINCT visitor_id) AS visitors,
         SUM(pageviews) AS pageviews,
         SUM(clicks) AS clicks,
         SUM(cta_clicks) AS cta_clicks,
         SUM(form_started) AS form_started_sessions,
         SUM(form_attempts) AS form_attempts,
         SUM(form_errors) AS form_errors,
         SUM(CASE WHEN ${ENGAGED_CONDITION} THEN 1 ELSE 0 END) AS engaged_sessions,
         SUM(CASE WHEN ${BOUNCE_CONDITION} THEN 1 ELSE 0 END) AS bounce_sessions,
         SUM(CASE WHEN scroll_depth >= 50 THEN 1 ELSE 0 END) AS scroll50_sessions,
         SUM(CASE WHEN engaged_ms > 0 THEN engaged_ms ELSE MIN(1800000, MAX(0, last_seen_at - started_at)) END) AS total_session_time,
         AVG(scroll_depth) AS avg_scroll_depth
       FROM analytics_sessions
       WHERE started_at >= ?`
    )
    .get(sinceMs) as SummaryRow;

  const sessions = sessionSummary.sessions || 0;
  const visitors = sessionSummary.visitors || 0;
  const pageviews = sessionSummary.pageviews || 0;
  const clicks = sessionSummary.clicks || 0;
  const ctaClicks = sessionSummary.cta_clicks || 0;
  const engagedSessions = sessionSummary.engaged_sessions || 0;
  const bounceSessions = sessionSummary.bounce_sessions || 0;
  const formStarts = sessionSummary.form_started_sessions || 0;
  const formAttempts = sessionSummary.form_attempts || 0;
  const formErrors = sessionSummary.form_errors || 0;
  const scroll50Sessions = sessionSummary.scroll50_sessions || 0;
  const totalSessionTime = sessionSummary.total_session_time || 0;

  const summary: AnalyticsSummary = {
    visitors,
    sessions,
    pageviews,
    clicks,
    ctaClicks,
    leads: totalLeads,
    formStarts,
    formAttempts,
    formErrors,
    engagedSessions,
    bounceSessions,
    avgSessionMs: sessions ? Math.round(totalSessionTime / sessions) : 0,
    avgPageMs: Math.round(avgPageMs),
    avgScrollDepth: round1(sessionSummary.avg_scroll_depth || 0),
    scroll50Sessions,
    pagesPerSession: sessions ? round1(pageviews / sessions) : 0,
    clicksPerSession: sessions ? round1(clicks / sessions) : 0,
    bounceRate: percent(bounceSessions, sessions),
    conversionRate: percent(totalLeads, sessions),
    visitorConversionRate: percent(leadVisitors, visitors),
  };

  const formAttemptSessions =
    (
      db
        .prepare(
          "SELECT COUNT(DISTINCT session_id) AS count FROM analytics_events WHERE type = 'form_submit' AND session_id IS NOT NULL AND created_at >= ?"
        )
        .get(sinceMs) as CountRow
    ).count ?? 0;

  const funnel: AnalyticsFunnelStep[] = [
    { key: "sessions", label: "Все сессии", value: sessions },
    { key: "engaged", label: "Вовлечённые", value: engagedSessions },
    { key: "form_started", label: "Начали форму", value: formStarts },
    { key: "form_attempts", label: "Отправили форму", value: formAttemptSessions },
    { key: "leads", label: "Заявки", value: totalLeads },
  ];

  const dateKeys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    dateKeys.push(new Date(localTodayStart - i * DAY_MS).toISOString().slice(0, 10));
  }

  const dailySessions = db
    .prepare(
      `SELECT
         date(started_at / 1000, 'unixepoch', ?) AS date,
         COUNT(*) AS sessions,
         COUNT(DISTINCT visitor_id) AS visitors,
         SUM(pageviews) AS pageviews,
         SUM(clicks) AS clicks
       FROM analytics_sessions
       WHERE started_at >= ?
       GROUP BY date`
    )
    .all(sqlTz, sinceMs) as DailySessionRow[];

  const dailyLeads = db
    .prepare(
      `SELECT date(created_at / 1000, 'unixepoch', ?) AS date, COUNT(*) AS leads
       FROM analytics_leads
       WHERE created_at >= ?
       GROUP BY date`
    )
    .all(sqlTz, sinceMs) as DailyLeadRow[];

  const sessionsByDate = new Map(dailySessions.map((row) => [row.date, row]));
  const leadsByDate = new Map(dailyLeads.map((row) => [row.date, row.leads]));

  const daily: AnalyticsDailyPoint[] = dateKeys.map((date) => {
    const row = sessionsByDate.get(date);
    return {
      date,
      sessions: row?.sessions ?? 0,
      visitors: row?.visitors ?? 0,
      pageviews: row?.pageviews ?? 0,
      clicks: row?.clicks ?? 0,
      leads: leadsByDate.get(date) ?? 0,
    };
  });

  const pages = (
    db
      .prepare(
        `SELECT
           e.path AS path,
           SUM(CASE WHEN e.type = 'pageview' THEN 1 ELSE 0 END) AS views,
           COUNT(DISTINCT CASE WHEN e.type = 'pageview' THEN e.session_id END) AS sessions,
           AVG(CASE WHEN e.type = 'page_leave' AND e.duration_ms > 0 THEN e.duration_ms END) AS avg_time,
           SUM(CASE WHEN e.type = 'click' THEN 1 ELSE 0 END) AS clicks,
           SUM(CASE WHEN e.type = 'lead' THEN 1 ELSE 0 END) AS leads
         FROM analytics_events e
         WHERE e.created_at >= ?
           AND e.path IS NOT NULL
           AND e.type IN ('pageview', 'page_leave', 'click', 'lead')
         GROUP BY e.path
         HAVING views > 0
         ORDER BY views DESC, clicks DESC
         LIMIT 20`
      )
      .all(sinceMs) as PageRow[]
  ).map<AnalyticsPageRow>((row) => ({
    path: row.path,
    views: row.views,
    sessions: row.sessions,
    avgTimeMs: Math.round(row.avg_time || 0),
    clicks: row.clicks || 0,
    leads: row.leads || 0,
  }));

  const landings = (
    db
      .prepare(
        `SELECT
           entry_path AS path,
           COUNT(*) AS sessions,
           SUM(CASE WHEN ${BOUNCE_CONDITION} THEN 1 ELSE 0 END) AS bounces,
           SUM(CASE WHEN engaged_ms > 0 THEN engaged_ms ELSE MIN(1800000, MAX(0, last_seen_at - started_at)) END) AS total_time,
           SUM(leads) AS leads
         FROM analytics_sessions
         WHERE started_at >= ?
         GROUP BY entry_path
         ORDER BY sessions DESC
         LIMIT 15`
      )
      .all(sinceMs) as LandingRow[]
  ).map<AnalyticsLandingRow>((row) => ({
    path: row.path,
    sessions: row.sessions,
    bounceRate: percent(row.bounces || 0, row.sessions),
    avgSessionMs: row.sessions ? Math.round((row.total_time || 0) / row.sessions) : 0,
    leads: row.leads || 0,
    conversionRate: percent(row.leads || 0, row.sessions),
  }));

  const sources = (
    db
      .prepare(
        `SELECT source, COUNT(*) AS sessions, SUM(leads) AS leads
         FROM analytics_sessions
         WHERE started_at >= ?
         GROUP BY source
         ORDER BY sessions DESC
         LIMIT 12`
      )
      .all(sinceMs) as SourceRow[]
  ).map<AnalyticsSourceRow>((row) => ({
    source: row.source,
    sessions: row.sessions,
    leads: row.leads || 0,
    conversionRate: percent(row.leads || 0, row.sessions),
  }));

  const devices = (
    db
      .prepare(
        `SELECT device AS name, COUNT(*) AS sessions
         FROM analytics_sessions
         WHERE started_at >= ?
         GROUP BY device
         ORDER BY sessions DESC`
      )
      .all(sinceMs) as ShareRow[]
  ).map<AnalyticsShareRow>((row) => ({
    name: row.name || "Другое",
    sessions: row.sessions,
    share: percent(row.sessions, sessions),
  }));

  const browsers = (
    db
      .prepare(
        `SELECT browser AS name, COUNT(*) AS sessions
         FROM analytics_sessions
         WHERE started_at >= ?
         GROUP BY browser
         ORDER BY sessions DESC
         LIMIT 8`
      )
      .all(sinceMs) as ShareRow[]
  ).map<AnalyticsShareRow>((row) => ({
    name: row.name || "Другое",
    sessions: row.sessions,
    share: percent(row.sessions, sessions),
  }));

  const campaigns = (
    db
      .prepare(
        `SELECT
           COALESCE(utm_source, '') AS source,
           COALESCE(utm_medium, '') AS medium,
           COALESCE(utm_campaign, '') AS campaign,
           COUNT(*) AS sessions,
           SUM(leads) AS leads
         FROM analytics_sessions
         WHERE started_at >= ?
           AND (utm_source IS NOT NULL OR utm_medium IS NOT NULL OR utm_campaign IS NOT NULL)
         GROUP BY utm_source, utm_medium, utm_campaign
         ORDER BY sessions DESC
         LIMIT 15`
      )
      .all(sinceMs) as CampaignRow[]
  ).map<AnalyticsCampaignRow>((row) => ({
    source: row.source,
    medium: row.medium,
    campaign: row.campaign,
    sessions: row.sessions,
    leads: row.leads || 0,
    conversionRate: percent(row.leads || 0, row.sessions),
  }));

  const clickRows = db
    .prepare(
      `SELECT
         COALESCE(NULLIF(label, ''), 'Без подписи') AS label,
         COALESCE(href, '') AS href,
         MAX(is_cta) AS is_cta,
         COUNT(*) AS count,
         COUNT(DISTINCT session_id) AS sessions,
         GROUP_CONCAT(DISTINCT path) AS paths
       FROM analytics_events
       WHERE type = 'click' AND created_at >= ?
       GROUP BY label, href
       ORDER BY count DESC
       LIMIT 20`
    )
    .all(sinceMs) as ClickRow[];

  const clicksList: AnalyticsClickRow[] = clickRows.map((row) => ({
    label: row.label,
    href: row.href,
    isCta: Boolean(row.is_cta),
    count: row.count,
    sessions: row.sessions,
    paths: (row.paths || "")
      .split(",")
      .map((path) => path.trim())
      .filter(Boolean)
      .slice(0, 3),
  }));

  const leads = (
    db
      .prepare(
        `SELECT
           l.id AS id,
           l.name AS name,
           l.email AS email,
           l.topic AS topic,
           l.message AS message,
           l.page AS page,
           COALESCE(s.source, 'Без источника') AS source,
           l.created_at AS created_at
         FROM analytics_leads l
         LEFT JOIN analytics_sessions s ON s.id = l.session_id
         WHERE l.created_at >= ?
         ORDER BY l.created_at DESC
         LIMIT 20`
      )
      .all(sinceMs) as LeadRow[]
  ).map<AnalyticsLeadRow>((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    topic: row.topic || "",
    message: row.message || "",
    page: row.page || "/",
    source: row.source,
    createdAt: row.created_at,
  }));

  return {
    range: { days, since: sinceIso, until: untilIso },
    summary,
    daily,
    funnel,
    pages,
    landings,
    sources,
    devices,
    browsers,
    campaigns,
    clicks: clicksList,
    leads,
  };
}
