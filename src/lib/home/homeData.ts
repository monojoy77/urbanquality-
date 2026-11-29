import { AqiAssessment, AqiScale, HourlyForecastPoint, UnifiedAirQualityReport } from '@/types/air-quality';
import { calculateUsAqi } from '@/lib/aqi/calculators';

/**
 * Pure helpers for the Home page. Everything here derives from an existing
 * UnifiedAirQualityReport; nothing is estimated, interpolated or invented.
 */

export type HomeStatus = 'loading' | 'ready' | 'unavailable';

export function getHomeStatus(report: UnifiedAirQualityReport, isLoading: boolean): HomeStatus {
  if (isLoading) return 'loading';
  return report.dataSource.origin === 'demo_snapshot' ? 'unavailable' : 'ready';
}

export function getAssessment(report: UnifiedAirQualityReport, scale: AqiScale): AqiAssessment {
  return scale === 'IN_NAQI' ? report.aqiIndian : report.aqiUs;
}

export function scaleLabel(scale: AqiScale): string {
  return scale === 'IN_NAQI' ? 'India NAQI' : 'US EPA AQI';
}

/** Distinguishes ground observations from atmospheric model estimates. */
export function describeOrigin(report: UnifiedAirQualityReport): { short: string; long: string; isObservation: boolean } {
  switch (report.dataSource.origin) {
    case 'live_sensor':
      return { short: 'Ground observation', long: 'Physical ground sensor observation', isObservation: true };
    case 'forecast':
      return { short: 'Model forecast', long: 'Atmospheric model forecast', isObservation: false };
    case 'demo_snapshot':
      return { short: 'Synthetic demo', long: 'Synthetic demonstration data', isObservation: false };
    default:
      return { short: 'Model estimate', long: 'Atmospheric model estimate', isObservation: false };
  }
}

/** "2026-11-27T16:00+05:30" -> { date, time, offset } (location-local clock). */
export function parseLocalTimestamp(timestamp: string): { date: string; time: string; offset?: string } | null {
  const match = timestamp.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})([+-]\d{2}:\d{2})?$/);
  if (!match) return null;
  return { date: match[1], time: match[2], offset: match[3] };
}

export function formatLocalTimestamp(timestamp: string): string {
  const parsed = parseLocalTimestamp(timestamp);
  if (!parsed) return timestamp;
  return `${parsed.date} · ${parsed.time}${parsed.offset ? ` (UTC${parsed.offset})` : ''}`;
}

export interface OutlookPoint extends HourlyForecastPoint {
  displayedAqi: number;
}

export function buildOutlook(forecast: HourlyForecastPoint[], scale: AqiScale): OutlookPoint[] {
  return forecast.map((point) => ({
    ...point,
    displayedAqi: scale === 'US_EPA' ? calculateUsAqi(point.pm2_5).aqi : point.aqi,
  }));
}

export type OutlookMetric = 'aqi' | 'pm2_5' | 'pm10';

export function metricValue(point: OutlookPoint, metric: OutlookMetric): number {
  return metric === 'aqi' ? point.displayedAqi : metric === 'pm2_5' ? point.pm2_5 : point.pm10;
}

/** Lowest/highest only when there are at least two valid points to compare. */
export function findExtremes(points: OutlookPoint[], metric: OutlookMetric) {
  if (points.length < 2) return null;
  let low = points[0];
  let high = points[0];
  for (const p of points) {
    if (metricValue(p, metric) < metricValue(low, metric)) low = p;
    if (metricValue(p, metric) > metricValue(high, metric)) high = p;
  }
  if (metricValue(low, metric) === metricValue(high, metric)) return null;
  return { low, high };
}

export type PeriodId = 'morning' | 'afternoon' | 'evening';
export type PeriodTone = 'lower' | 'elevated' | 'high';

export interface PeriodDefinition {
  id: PeriodId;
  label: string;
  startHour: number; // inclusive
  endHour: number;   // inclusive
  rangeLabel: string;
}

export const PLANNER_PERIODS: PeriodDefinition[] = [
  { id: 'morning', label: 'Morning', startHour: 5, endHour: 11, rangeLabel: '05:00–11:59' },
  { id: 'afternoon', label: 'Afternoon', startHour: 12, endHour: 16, rangeLabel: '12:00–16:59' },
  { id: 'evening', label: 'Evening', startHour: 17, endHour: 21, rangeLabel: '17:00–21:59' },
];

export interface PeriodSummary extends PeriodDefinition {
  hoursCovered: number;
  hoursInPeriod: number;
  minAqi?: number;
  maxAqi?: number;
  avgPm25?: number;
  lowestAt?: string;
  tone?: PeriodTone;
}

/**
 * Same thresholds as the rule-based planner in lib/gemini/assistant.ts
 * (NAQI > 150 "danger", > 100 "caution"), applied to the forecast NAQI value.
 * Wording is deliberately relative; it is not a safety statement.
 */
function toneFor(maxNaqi: number): PeriodTone {
  if (maxNaqi > 150) return 'high';
  if (maxNaqi > 100) return 'elevated';
  return 'lower';
}

export function buildPeriodSummaries(forecast: HourlyForecastPoint[], scale: AqiScale): PeriodSummary[] {
  const outlook = buildOutlook(forecast, scale);
  return PLANNER_PERIODS.map((period) => {
    const inPeriod = outlook.filter((p) => p.hour >= period.startHour && p.hour <= period.endHour);
    const base: PeriodSummary = {
      ...period,
      hoursCovered: inPeriod.length,
      hoursInPeriod: period.endHour - period.startHour + 1,
    };
    if (!inPeriod.length) return base;
    const shown = inPeriod.map((p) => p.displayedAqi);
    const lowest = inPeriod.reduce((a, b) => (b.displayedAqi < a.displayedAqi ? b : a));
    return {
      ...base,
      minAqi: Math.min(...shown),
      maxAqi: Math.max(...shown),
      avgPm25: Math.round(inPeriod.reduce((sum, p) => sum + p.pm2_5, 0) / inPeriod.length),
      lowestAt: lowest.time,
      tone: toneFor(Math.max(...inPeriod.map((p) => p.aqi))),
    };
  });
}

export const TONE_LABEL: Record<PeriodTone, string> = {
  lower: 'Lower relative levels',
  elevated: 'Elevated levels',
  high: 'High levels',
};
