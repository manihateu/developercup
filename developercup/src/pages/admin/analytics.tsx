import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  Info,
  MousePointerClick,
  RefreshCw,
  Target,
  Users,
} from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import type {
  AnalyticsClickRow,
  AnalyticsDailyPoint,
  AnalyticsFunnelStep,
  AnalyticsLandingRow,
  AnalyticsLeadRow,
  AnalyticsPageRow,
  AnalyticsRange,
  AnalyticsShareRow,
  AnalyticsSourceRow,
  AnalyticsCampaignRow,
  AnalyticsStats,
} from "@/lib/analytics-types";

const PERIODS = [
  { days: 7, label: "7 дней" },
  { days: 14, label: "14 дней" },
  { days: 30, label: "30 дней" },
  { days: 90, label: "90 дней" },
] as const;

const DEFAULT_PERIOD = 30;

const numberFormatter = new Intl.NumberFormat("ru-RU");
const decimalFormatter = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const percentFormatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });
const reportDateFormatter = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });
const dateTimeFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
const timeFormatter = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" });

const DEVICE_LABELS: Record<string, string> = {
  desktop: "Компьютеры",
  tablet: "Планшеты",
  mobile: "Смартфоны",
};

function formatNumber(value: number): string {
  return numberFormatter.format(Number.isFinite(value) ? value : 0);
}

function formatDecimal(value: number): string {
  return decimalFormatter.format(Number.isFinite(value) ? value : 0);
}

function formatPercent(value: number): string {
  return `${percentFormatter.format(Number.isFinite(value) ? value : 0)}%`;
}

function pluralize(count: number, forms: [string, string, string]): string {
  const value = Math.abs(Math.round(count));
  const mod100 = value % 100;
  const mod10 = value % 10;
  if (mod100 >= 11 && mod100 <= 14) return forms[2];
  if (mod10 === 1) return forms[0];
  if (mod10 >= 2 && mod10 <= 4) return forms[1];
  return forms[2];
}

function formatCount(count: number, forms: [string, string, string]): string {
  return `${formatNumber(count)} ${pluralize(count, forms)}`;
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round((Number.isFinite(ms) ? ms : 0) / 1000));
  if (totalSeconds < 60) return `${totalSeconds} с`;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (totalMinutes < 60) {
    return seconds ? `${totalMinutes} мин ${seconds} с` : `${totalMinutes} мин`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes ? `${hours} ч ${minutes} мин` : `${hours} ч`;
}

function formatReportDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : reportDateFormatter.format(date);
}

function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "—" : dateTimeFormatter.format(date);
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "—" : timeFormatter.format(date);
}

function formatDayShort(date: string): string {
  const parts = date.split("-");
  return parts.length === 3 ? `${parts[2]}.${parts[1]}` : date;
}

function formatDayLong(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return date;
  return reportDateFormatter.format(new Date(year, month - 1, day));
}

function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const exponent = Math.floor(Math.log10(value));
  const magnitude = Math.pow(10, exponent);
  const fraction = value / magnitude;
  let niceFraction = 10;
  if (fraction <= 1) niceFraction = 1;
  else if (fraction <= 1.5) niceFraction = 1.5;
  else if (fraction <= 2) niceFraction = 2;
  else if (fraction <= 3) niceFraction = 3;
  else if (fraction <= 5) niceFraction = 5;
  else if (fraction <= 7.5) niceFraction = 7.5;
  return niceFraction * magnitude;
}

function formatTick(value: number): string {
  return Number.isInteger(value) ? formatNumber(value) : decimalFormatter.format(value);
}

function deviceLabel(value: string): string {
  return DEVICE_LABELS[value] ?? (value || "Другое");
}

function clickContext(click: AnalyticsClickRow): string {
  const pages = click.paths.length ? click.paths.join(", ") : "";
  return [click.href, pages].filter(Boolean).join(" · ") || "—";
}

function AnalyticsSkeleton() {
  return (
    <div className="analytics-loading" role="status" aria-live="polite">
      <span className="analytics-sr-only">Загрузка аналитики…</span>
      <div className="analytics-kpis">
        {[0, 1, 2, 3].map((item) => (
          <div className="analytics-kpi analytics-kpi--skeleton" key={item} aria-hidden="true">
            <span className="skeleton" style={{ width: 30, height: 30, borderRadius: 8 }} />
            <span className="skeleton" style={{ width: "48%", height: 13 }} />
            <span className="skeleton" style={{ width: "62%", height: 28 }} />
            <span className="skeleton" style={{ width: "85%", height: 11 }} />
          </div>
        ))}
      </div>
      <div className="admin-card analytics-skeleton-card" aria-hidden="true">
        <span className="skeleton" style={{ width: 150, height: 18 }} />
        <span className="skeleton analytics-skeleton-chart" />
      </div>
    </div>
  );
}

function AnalyticsEmpty() {
  return (
    <div className="admin-card analytics-empty">
      <span className="analytics-empty__icon">
        <BarChart3 size={22} aria-hidden="true" />
      </span>
      <h2>Данных пока нет</h2>
      <p>
        За выбранный период ещё не было визитов. Откройте сайт и подождите несколько секунд — первые
        события появятся здесь. Если в браузере включён Do Not Track, сбор отключён.
      </p>
      <Link href="/" target="_blank" rel="noreferrer" className="btn btn--primary btn--small">
        Открыть сайт
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

function DailyChart({ points }: { points: AnalyticsDailyPoint[] }) {
  const width = 640;
  const height = 240;
  const margin = { top: 14, right: 38, bottom: 30, left: 44 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const count = Math.max(points.length, 1);
  const band = innerWidth / count;
  const barWidth = Math.max(2, Math.min(22, band * 0.5));

  const maxSessions = points.reduce((max, point) => Math.max(max, point.sessions), 0);
  const sessionMax = niceMax(maxSessions);
  const maxLeads = points.reduce((max, point) => Math.max(max, point.leads), 0);
  const leadMax = niceMax(maxLeads);
  const totalLeads = points.reduce((sum, point) => sum + point.leads, 0);

  const labelStep = Math.max(1, Math.ceil(points.length / 8));
  const labelIndexes = new Set<number>();
  for (let index = 0; index < points.length; index += labelStep) labelIndexes.add(index);
  if (points.length > 0) {
    const lastIndex = points.length - 1;
    const previous = Array.from(labelIndexes).filter((index) => index < lastIndex).pop() ?? -Infinity;
    if (lastIndex - previous >= Math.max(1, labelStep / 2)) labelIndexes.add(lastIndex);
  }

  const linePoints = points.map((point, index) => ({
    x: margin.left + band * (index + 0.5),
    y: margin.top + innerHeight - (point.leads / leadMax) * innerHeight,
  }));
  const polyline = linePoints
    .map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const showLabelTick = (fraction: number) => fraction === 0 || fraction === 0.5 || fraction === 1;

  return (
    <div className="analytics-chart-wrap">
      <svg
        className="analytics-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`График по дням: максимум сессий — ${formatNumber(maxSessions)}, всего заявок — ${formatNumber(totalLeads)}.`}
      >
        {ticks.map((fraction) => {
          const y = margin.top + innerHeight * fraction;
          const sessionValue = sessionMax * (1 - fraction);
          const leadValue = leadMax * (1 - fraction);
          return (
            <g key={fraction}>
              <line
                x1={margin.left}
                x2={margin.left + innerWidth}
                y1={y}
                y2={y}
                stroke="var(--line)"
                strokeDasharray={fraction === 1 ? undefined : "3 5"}
              />
              {showLabelTick(fraction) && (
                <>
                  <text
                    x={margin.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--muted-2)"
                  >
                    {formatTick(sessionValue)}
                  </text>
                  <text
                    x={margin.left + innerWidth + 8}
                    y={y + 4}
                    textAnchor="start"
                    fill="var(--muted-2)"
                  >
                    {formatTick(leadValue)}
                  </text>
                </>
              )}
            </g>
          );
        })}

        {points.map((point, index) => {
          const barHeight = (point.sessions / sessionMax) * innerHeight;
          const x = margin.left + band * index + (band - barWidth) / 2;
          const y = margin.top + innerHeight - barHeight;
          return (
            <rect
              key={`bar-${point.date}`}
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(0, barHeight)}
              rx={Math.min(3, barWidth / 2)}
              fill="var(--accent)"
              opacity={0.9}
            >
              <title>{`${formatDayLong(point.date)} · сессии: ${formatNumber(point.sessions)}`}</title>
            </rect>
          );
        })}

        {points.length > 0 && (
          <polyline
            points={polyline}
            fill="none"
            stroke="var(--ok)"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((point, index) => {
          if (points.length > 31 && point.leads <= 0) return null;
          const linePoint = linePoints[index];
          return (
            <circle
              key={`dot-${point.date}`}
              cx={linePoint.x}
              cy={linePoint.y}
              r={points.length > 31 ? 2 : 3.2}
              fill="var(--surface)"
              stroke="var(--ok)"
              strokeWidth={2}
            >
              <title>{`${formatDayLong(point.date)} · заявки: ${formatNumber(point.leads)}`}</title>
            </circle>
          );
        })}

        {points.map((point, index) => {
          if (!labelIndexes.has(index)) return null;
          return (
            <text
              key={`label-${point.date}`}
              x={margin.left + band * (index + 0.5)}
              y={height - 9}
              textAnchor="middle"
              fill="var(--muted-2)"
            >
              {formatDayShort(point.date)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function Funnel({ steps }: { steps: AnalyticsFunnelStep[] }) {
  const totalSessions = steps.find((step) => step.key === "sessions")?.value ?? 0;
  const maxValue = Math.max(1, ...steps.map((step) => step.value));

  return (
    <>
      <ol className="analytics-funnel">
        {steps.map((step) => {
          const share = totalSessions ? (step.value / totalSessions) * 100 : 0;
          const width = step.value > 0 ? Math.max(4, (step.value / maxValue) * 100) : 0;
          return (
            <li
              className={`analytics-funnel__row${step.key === "leads" ? " is-leads" : ""}`}
              key={step.key}
            >
              <div className="analytics-funnel__head">
                <span>{step.label}</span>
                <b>{formatNumber(step.value)}</b>
              </div>
              <div className="analytics-funnel__track" aria-hidden="true">
                <span className="analytics-funnel__bar" style={{ width: `${width}%` }} />
              </div>
              <span className="analytics-funnel__meta">
                {step.key === "sessions" ? "100% сессий" : `${formatPercent(share)} от сессий`}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="analytics-funnel__note">
        Вовлечённая сессия — 15+ секунд активности, клик, скролл 50%+, начало формы или заявка.
      </p>
    </>
  );
}

function ShareList({
  title,
  rows,
  labelFor,
}: {
  title: string;
  rows: AnalyticsShareRow[];
  labelFor?: (name: string) => string;
}) {
  return (
    <div className="analytics-share">
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="analytics-empty-line">Нет данных</p>
      ) : (
        <ul className="analytics-share__list">
          {rows.map((row, index) => (
            <li className="analytics-share__row" key={`${row.name}-${index}`}>
              <div className="analytics-share__head">
                <span>{labelFor ? labelFor(row.name) : row.name || "Другое"}</span>
                <span className="analytics-share__value">
                  {formatNumber(row.sessions)} · {formatPercent(row.share)}
                </span>
              </div>
              <div className="analytics-share__track" aria-hidden="true">
                <span
                  className="analytics-share__bar"
                  style={{ width: `${Math.min(100, Math.max(0, row.share))}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyTable() {
  return <p className="analytics-empty-line">Нет данных за период</p>;
}

function AnalyticsDashboard({ stats, updatedAt }: { stats: AnalyticsStats; updatedAt: number | null }) {
  const { summary } = stats;
  const range: AnalyticsRange = stats.range;

  const kpiCards = [
    {
      label: "Заявки",
      value: formatNumber(summary.leads),
      hint: `Конверсия сессий ${formatPercent(summary.conversionRate)} · посетителей ${formatPercent(
        summary.visitorConversionRate
      )}`,
      icon: Target,
      accent: true,
    },
    {
      label: "Сессии",
      value: formatNumber(summary.sessions),
      hint: `${formatCount(summary.visitors, [
        "посетитель",
        "посетителя",
        "посетителей",
      ])} · ${formatDecimal(summary.pagesPerSession)} стр./сессия`,
      icon: Users,
      accent: false,
    },
    {
      label: "Среднее удержание",
      value: formatDuration(summary.avgSessionMs),
      hint: `На странице ${formatDuration(summary.avgPageMs)} · скролл ${formatPercent(
        summary.avgScrollDepth
      )}`,
      icon: Clock,
      accent: false,
    },
    {
      label: "Клики",
      value: formatNumber(summary.clicks),
      hint: `CTA-клики ${formatNumber(summary.ctaClicks)} · ${formatDecimal(
        summary.clicksPerSession
      )} на сессию`,
      icon: MousePointerClick,
      accent: false,
    },
  ];

  const behavior = [
    {
      label: "Отказы",
      value: formatPercent(summary.bounceRate),
      hint: `${formatNumber(summary.bounceSessions)} из ${formatCount(summary.sessions, [
        "сессии",
        "сессий",
        "сессий",
      ])}`,
    },
    {
      label: "Страниц за сессию",
      value: formatDecimal(summary.pagesPerSession),
      hint: formatCount(summary.pageviews, ["просмотр", "просмотра", "просмотров"]),
    },
    {
      label: "Средний скролл",
      value: formatPercent(summary.avgScrollDepth),
      hint: `${formatCount(summary.scroll50Sessions, [
        "сессия",
        "сессии",
        "сессий",
      ])} до 50%`,
    },
    {
      label: "Начали форму",
      value: formatNumber(summary.formStarts),
      hint: `${formatCount(summary.formAttempts, [
        "попытка",
        "попытки",
        "попыток",
      ])} отправки`,
    },
    {
      label: "Ошибки отправки",
      value: formatNumber(summary.formErrors),
      hint: `из ${formatCount(summary.formAttempts, [
        "попытки",
        "попыток",
        "попыток",
      ])}`,
    },
    {
      label: "Вовлечённые сессии",
      value: formatNumber(summary.engagedSessions),
      hint: `${formatPercent(
        summary.sessions ? (summary.engagedSessions / summary.sessions) * 100 : 0
      )} сессий`,
    },
  ];

  const leadsSubtitle =
    summary.leads > stats.leads.length
      ? `Последние ${stats.leads.length} из ${formatCount(summary.leads, [
          "заявки",
          "заявок",
          "заявок",
        ])} за период.`
      : "Все заявки за период.";

  return (
    <>
      <div className="analytics-range-line">
        <span>
          Период: {formatReportDate(range.since)} — {formatReportDate(range.until)}
        </span>
        {updatedAt && <span>Обновлено: {formatTime(updatedAt)}</span>}
      </div>

      <div className="analytics-kpis">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              className={`analytics-kpi${card.accent ? " analytics-kpi--accent" : ""}`}
              key={card.label}
            >
              <div className="analytics-kpi__top">
                <span className="analytics-kpi__icon">
                  <Icon aria-hidden="true" />
                </span>
                <span className="analytics-kpi__label">{card.label}</span>
              </div>
              <b className="analytics-kpi__value">{card.value}</b>
              <span className="analytics-kpi__hint">{card.hint}</span>
            </div>
          );
        })}
      </div>

      <section className="admin-card analytics-behavior">
        <div className="admin-card__head">
          <div>
            <h2>Поведение</h2>
            <p>Как посетители взаимодействуют с сайтом.</p>
          </div>
        </div>
        <div className="analytics-metrics">
          {behavior.map((metric) => (
            <div className="analytics-metric" key={metric.label}>
              <span className="analytics-metric__label">{metric.label}</span>
              <b className="analytics-metric__value">{metric.value}</b>
              <span className="analytics-metric__hint">{metric.hint}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="analytics-grid analytics-grid--main">
        <section className="admin-card analytics-chart-card">
          <div className="admin-card__head">
            <div>
              <h2>Динамика</h2>
              <p>Сессии и заявки по дням, в вашем часовом поясе.</p>
            </div>
            <div className="analytics-legend" aria-hidden="true">
              <span>
                <i className="analytics-legend__bar" />
                Сессии
              </span>
              <span>
                <i className="analytics-legend__line" />
                Заявки
              </span>
            </div>
          </div>
          <DailyChart points={stats.daily} />
        </section>

        <section className="admin-card analytics-funnel-card">
          <div className="admin-card__head">
            <div>
              <h2>Воронка</h2>
              <p>От визита до заявки за период.</p>
            </div>
          </div>
          <Funnel steps={stats.funnel} />
        </section>
      </div>

      <div className="analytics-grid analytics-grid--split">
        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Источники</h2>
              <p>Откуда пришли сессии и заявки.</p>
            </div>
          </div>
          {stats.sources.length === 0 ? (
            <EmptyTable />
          ) : (
            <div className="analytics-table-wrap">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th scope="col">Источник</th>
                    <th scope="col" className="analytics-table__num">Сессии</th>
                    <th scope="col" className="analytics-table__num">Заявки</th>
                    <th scope="col" className="analytics-table__num">Конверсия</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.sources.map((row: AnalyticsSourceRow, index) => (
                    <tr key={`${row.source}-${index}`}>
                      <td>
                        <span className="analytics-table__label analytics-table__strong">
                          {row.source || "Не определено"}
                        </span>
                      </td>
                      <td className="analytics-table__num">{formatNumber(row.sessions)}</td>
                      <td className="analytics-table__num">{formatNumber(row.leads)}</td>
                      <td className="analytics-table__num">{formatPercent(row.conversionRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Аудитория</h2>
              <p>Устройства и браузеры посетителей.</p>
            </div>
          </div>
          <div className="analytics-shares">
            <ShareList title="Устройства" rows={stats.devices} labelFor={deviceLabel} />
            <ShareList title="Браузеры" rows={stats.browsers} />
          </div>
        </section>
      </div>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Страницы</h2>
            <p>Просмотры, время, клики и заявки по страницам.</p>
          </div>
        </div>
        {stats.pages.length === 0 ? (
          <EmptyTable />
        ) : (
          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th scope="col">Страница</th>
                  <th scope="col" className="analytics-table__num">Просмотры</th>
                  <th scope="col" className="analytics-table__num analytics-table__optional">Ср. время</th>
                  <th scope="col" className="analytics-table__num analytics-table__optional">Клики</th>
                  <th scope="col" className="analytics-table__num">Заявки</th>
                </tr>
              </thead>
              <tbody>
                {stats.pages.map((row: AnalyticsPageRow, index) => (
                  <tr key={`${row.path}-${index}`}>
                    <td>
                      <span className="analytics-path" title={row.path}>{row.path}</span>
                      <span className="analytics-table__sub">
                        {formatCount(row.sessions, ["сессия", "сессии", "сессий"])}
                      </span>
                    </td>
                    <td className="analytics-table__num">{formatNumber(row.views)}</td>
                    <td className="analytics-table__num analytics-table__optional">
                      {formatDuration(row.avgTimeMs)}
                    </td>
                    <td className="analytics-table__num analytics-table__optional">
                      {formatNumber(row.clicks)}
                    </td>
                    <td className="analytics-table__num">
                      <b className="analytics-table__strong">{formatNumber(row.leads)}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="analytics-grid analytics-grid--split">
        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Страницы входа</h2>
              <p>Первая страница сессии, отказы и конверсия.</p>
            </div>
          </div>
          {stats.landings.length === 0 ? (
            <EmptyTable />
          ) : (
            <div className="analytics-table-wrap">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th scope="col">Страница</th>
                    <th scope="col" className="analytics-table__num">Сессии</th>
                    <th scope="col" className="analytics-table__num analytics-table__optional">Отказы</th>
                    <th scope="col" className="analytics-table__num analytics-table__optional">Ср. время</th>
                    <th scope="col" className="analytics-table__num">Заявки</th>
                    <th scope="col" className="analytics-table__num">Конверсия</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.landings.map((row: AnalyticsLandingRow, index) => (
                    <tr key={`${row.path}-${index}`}>
                      <td>
                        <span className="analytics-path" title={row.path}>{row.path}</span>
                      </td>
                      <td className="analytics-table__num">{formatNumber(row.sessions)}</td>
                      <td className="analytics-table__num analytics-table__optional">
                        {formatPercent(row.bounceRate)}
                      </td>
                      <td className="analytics-table__num analytics-table__optional">
                        {formatDuration(row.avgSessionMs)}
                      </td>
                      <td className="analytics-table__num">{formatNumber(row.leads)}</td>
                      <td className="analytics-table__num">{formatPercent(row.conversionRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>UTM-кампании</h2>
              <p>Сессии и заявки по меткам.</p>
            </div>
          </div>
          {stats.campaigns.length === 0 ? (
            <EmptyTable />
          ) : (
            <div className="analytics-table-wrap">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th scope="col">Кампания</th>
                    <th scope="col" className="analytics-table__num">Сессии</th>
                    <th scope="col" className="analytics-table__num">Заявки</th>
                    <th scope="col" className="analytics-table__num">Конверсия</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.campaigns.map((row: AnalyticsCampaignRow, index) => (
                    <tr key={`${row.source}-${row.medium}-${row.campaign}-${index}`}>
                      <td>
                        <span className="analytics-table__label analytics-table__strong">
                          {row.campaign || "Без названия"}
                        </span>
                        <span className="analytics-table__sub">
                          {[row.source, row.medium].filter(Boolean).join(" / ") || "—"}
                        </span>
                      </td>
                      <td className="analytics-table__num">{formatNumber(row.sessions)}</td>
                      <td className="analytics-table__num">{formatNumber(row.leads)}</td>
                      <td className="analytics-table__num">{formatPercent(row.conversionRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Клики по элементам</h2>
            <p>Что нажимают посетители. CTA — основные кнопки и ссылки.</p>
          </div>
        </div>
        {stats.clicks.length === 0 ? (
          <EmptyTable />
        ) : (
          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th scope="col">Элемент</th>
                  <th scope="col">Тип</th>
                  <th scope="col" className="analytics-table__num">Кликов</th>
                  <th scope="col" className="analytics-table__num analytics-table__optional">Сессий</th>
                </tr>
              </thead>
              <tbody>
                {stats.clicks.map((click, index) => (
                  <tr key={`${click.label}-${click.href}-${index}`}>
                    <td>
                      <span className="analytics-table__label analytics-table__strong">
                        {click.label || "Без подписи"}
                      </span>
                      <span className="analytics-table__sub" title={clickContext(click)}>
                        {clickContext(click)}
                      </span>
                    </td>
                    <td>
                      <span className={`chip${click.isCta ? " chip--accent" : ""}`}>
                        {click.isCta ? "CTA" : "Клик"}
                      </span>
                    </td>
                    <td className="analytics-table__num">{formatNumber(click.count)}</td>
                    <td className="analytics-table__num analytics-table__optional">
                      {formatNumber(click.sessions)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Последние заявки</h2>
            <p>{leadsSubtitle}</p>
          </div>
        </div>
        {stats.leads.length === 0 ? (
          <EmptyTable />
        ) : (
          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th scope="col">Контакт</th>
                  <th scope="col">Запрос</th>
                  <th scope="col" className="analytics-table__optional">Источник</th>
                  <th scope="col">Когда</th>
                </tr>
              </thead>
              <tbody>
                {stats.leads.map((lead: AnalyticsLeadRow) => (
                  <tr key={lead.id}>
                    <td>
                      <span className="analytics-table__label analytics-table__strong">
                        {lead.name || "Без имени"}
                      </span>
                      <span className="analytics-table__sub" title={lead.email}>{lead.email || "—"}</span>
                    </td>
                    <td>
                      <span className="analytics-table__label analytics-table__strong">
                        {lead.topic || "Без темы"}
                      </span>
                      <span className="analytics-lead__message" title={lead.message}>
                        {lead.message || "—"}
                      </span>
                    </td>
                    <td className="analytics-table__optional">
                      <span className="analytics-table__label">{lead.source || "Не определено"}</span>
                      <span className="analytics-table__sub" title={lead.page}>{lead.page || "/"}</span>
                    </td>
                    <td>
                      <span className="analytics-table__sub analytics-table__date">
                        {formatDateTime(lead.createdAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <details className="analytics-help">
        <summary>Как считаются метрики</summary>
        <dl className="analytics-help__grid">
          <div className="analytics-help__row">
            <dt>Сессия</dt>
            <dd>Визит посетителя. После 30 минут без активности начинается новая сессия.</dd>
          </div>
          <div className="analytics-help__row">
            <dt>Удержание</dt>
            <dd>
              Активное время на сайте. После 5 минут без действий таймер останавливается, время в
              неактивной вкладке не учитывается.
            </dd>
          </div>
          <div className="analytics-help__row">
            <dt>Вовлечённая сессия</dt>
            <dd>15+ секунд активности, клик, скролл 50%+, начало формы или заявка.</dd>
          </div>
          <div className="analytics-help__row">
            <dt>Отказ</dt>
            <dd>Сессия с одним просмотром страницы без вовлечения.</dd>
          </div>
          <div className="analytics-help__row">
            <dt>Конверсия</dt>
            <dd>
              Заявки / сессии за период. Конверсия посетителей — заявки / уникальные посетители.
            </dd>
          </div>
          <div className="analytics-help__row">
            <dt>CTA-клик</dt>
            <dd>Клик по основной кнопке или ссылке с разметкой data-cta.</dd>
          </div>
          <div className="analytics-help__row">
            <dt>Заявка</dt>
            <dd>Успешная отправка контактной формы.</dd>
          </div>
        </dl>
      </details>
    </>
  );
}

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState<number>(DEFAULT_PERIOD);
  const [data, setData] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setData((current) => (current && current.range.days === days ? current : null));

    const tzOffset = new Date().getTimezoneOffset();
    const query = new URLSearchParams({ days: String(days), tzOffset: String(tzOffset) });

    fetch(`/api/analytics/stats?${query.toString()}`, {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          if (response.status === 401) throw new Error("unauthorized");
          throw new Error("request-failed");
        }
        return response.json();
      })
      .then((payload) => {
        if (!payload || typeof payload !== "object" || !payload.summary || !Array.isArray(payload.daily)) {
          throw new Error("bad-payload");
        }
        setData(payload as AnalyticsStats);
        setUpdatedAt(Date.now());
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        if (err instanceof Error && err.message === "unauthorized") {
          setError("Сессия администратора истекла. Обновите страницу и войдите снова.");
          return;
        }
        setError("Не удалось загрузить аналитику. Проверьте соединение и попробуйте ещё раз.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [days, reload]);

  const isEmpty = Boolean(
    data &&
      data.summary.sessions === 0 &&
      data.summary.pageviews === 0 &&
      data.summary.clicks === 0 &&
      data.summary.leads === 0 &&
      data.summary.formAttempts === 0 &&
      data.summary.formErrors === 0
  );

  const errorBanner = error ? (
    <div className="admin-error analytics-error" role="alert">
      <span>{error}</span>
      <button
        type="button"
        className="analytics-retry"
        onClick={() => setReload((value) => value + 1)}
      >
        Повторить
      </button>
    </div>
  ) : null;

  return (
    <AdminGuard>
      <AdminLayout
        title="Аналитика"
        description="Поведение посетителей, конверсия и заявки за выбранный период."
        active="analytics"
        actions={
          <>
            <div className="analytics-range" role="group" aria-label="Период отчёта">
              {PERIODS.map((period) => (
                <button
                  key={period.days}
                  type="button"
                  className={`analytics-range__btn${days === period.days ? " is-active" : ""}`}
                  aria-pressed={days === period.days}
                  onClick={() => setDays(period.days)}
                >
                  {period.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn--primary btn--small analytics-refresh"
              onClick={() => setReload((value) => value + 1)}
              disabled={loading}
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={`analytics-refresh__icon${loading ? " is-spinning" : ""}`}
              />
              {loading ? "Загружаем…" : "Обновить"}
            </button>
          </>
        }
      >
        <div className="analytics-page" aria-busy={loading}>
          <div className="analytics-note">
            <Info aria-hidden="true" />
            <p>
              <b>Анонимная статистика.</b> Учитываются визиты без администраторов, ботов и Do Not
              Track. Удержание — активное время; после 30 минут без активности начинается новая
              сессия.
            </p>
          </div>

          {errorBanner}

          {!data && error ? (
            <div className="admin-card analytics-error-card">
              <p>Не удалось загрузить аналитику.</p>
              <button
                type="button"
                className="btn btn--primary btn--small"
                onClick={() => setReload((value) => value + 1)}
              >
                Повторить
              </button>
            </div>
          ) : !data ? (
            <AnalyticsSkeleton />
          ) : isEmpty ? (
            <AnalyticsEmpty />
          ) : (
            <AnalyticsDashboard stats={data} updatedAt={updatedAt} />
          )}
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}
