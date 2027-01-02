export type AnalyticsRange = {
  days: number;
  since: string;
  until: string;
};

export type AnalyticsSummary = {
  visitors: number;
  sessions: number;
  pageviews: number;
  clicks: number;
  ctaClicks: number;
  leads: number;
  formStarts: number;
  formAttempts: number;
  formErrors: number;
  engagedSessions: number;
  bounceSessions: number;
  avgSessionMs: number;
  avgPageMs: number;
  avgScrollDepth: number;
  scroll50Sessions: number;
  pagesPerSession: number;
  clicksPerSession: number;
  bounceRate: number;
  conversionRate: number;
  visitorConversionRate: number;
};

export type AnalyticsDailyPoint = {
  date: string;
  sessions: number;
  visitors: number;
  pageviews: number;
  clicks: number;
  leads: number;
};

export type AnalyticsFunnelStep = {
  key: "sessions" | "engaged" | "form_started" | "form_attempts" | "leads";
  label: string;
  value: number;
};

export type AnalyticsPageRow = {
  path: string;
  views: number;
  sessions: number;
  avgTimeMs: number;
  clicks: number;
  leads: number;
};

export type AnalyticsLandingRow = {
  path: string;
  sessions: number;
  bounceRate: number;
  avgSessionMs: number;
  leads: number;
  conversionRate: number;
};

export type AnalyticsSourceRow = {
  source: string;
  sessions: number;
  leads: number;
  conversionRate: number;
};

export type AnalyticsShareRow = {
  name: string;
  sessions: number;
  share: number;
};

export type AnalyticsCampaignRow = {
  source: string;
  medium: string;
  campaign: string;
  sessions: number;
  leads: number;
  conversionRate: number;
};

export type AnalyticsClickRow = {
  label: string;
  href: string;
  isCta: boolean;
  count: number;
  sessions: number;
  paths: string[];
};

export type AnalyticsLeadRow = {
  id: number;
  name: string;
  email: string;
  topic: string;
  message: string;
  page: string;
  source: string;
  createdAt: number;
};

export type AnalyticsStats = {
  range: AnalyticsRange;
  summary: AnalyticsSummary;
  daily: AnalyticsDailyPoint[];
  funnel: AnalyticsFunnelStep[];
  pages: AnalyticsPageRow[];
  landings: AnalyticsLandingRow[];
  sources: AnalyticsSourceRow[];
  devices: AnalyticsShareRow[];
  browsers: AnalyticsShareRow[];
  campaigns: AnalyticsCampaignRow[];
  clicks: AnalyticsClickRow[];
  leads: AnalyticsLeadRow[];
};
