
'use client';

import React, { useMemo } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Loader2,
  Sunrise,
  Sun,
  Sunset,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';
import { AqiScale, UnifiedAirQualityReport } from '@/types/air-quality';
import {
  HomeStatus,
  PeriodId,
  TONE_LABEL,
  buildPeriodSummaries,
  scaleLabel,
} from '@/lib/home/homeData';

interface PlannerPreviewProps {
  report: UnifiedAirQualityReport;
  status: HomeStatus;
  aqiScale: AqiScale;
  onOpenPlanner: () => void;
}

const ICONS: Record<PeriodId, LucideIcon> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Sunset,
};

export const PlannerPreview: React.FC<PlannerPreviewProps> = ({
  report,
  status,
  aqiScale,
  onOpenPlanner,
}) => {
  const periods = useMemo(
    () => buildPeriodSummaries(report.forecast24h, aqiScale),
    [report.forecast24h, aqiScale]
  );

  const hasAny = periods.some((p) => p.hoursCovered > 0);

  const lowestMin = Math.min(
    ...periods
      .filter((p) => p.minAqi !== undefined)
      .map((p) => p.minAqi as number)
  );

  return (
    <section
      id="uqa-home-planner"
      className="uqa-home-section"
      aria-labelledby="uqa-planner-title"
    >
      <div className="uqa-section-heading">
        <div>
          <p className="uqa-eyebrow uqa-eyebrow-quiet">
            <span aria-hidden="true" /> From the hourly model forecast
          </p>
          <h2 id="uqa-planner-title">Daily planner preview</h2>
          <p>
            Relative comparison of the day&apos;s periods in {scaleLabel(aqiScale)}.
          </p>
        </div>

        <button
          type="button"
          className="uqa-button-secondary"
          onClick={onOpenPlanner}
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          Open full planner
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {status === 'loading' && (
        <div className="uqa-home-status" role="status" aria-live="polite">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <div>
            <strong>Preparing period summaries</strong>
            <p>They are built from the forecast once it loads.</p>
          </div>
        </div>
      )}

      {status === 'unavailable' && (
        <p className="uqa-home-empty" role="status">
          Period summaries need a loaded model forecast, which is unavailable
          for this location.
        </p>
      )}

      {status === 'ready' && !hasAny && (
        <p className="uqa-home-empty" role="status">
          The forecast does not cover any planner period. Open the full planner
          for details.
        </p>
      )}

      {status === 'ready' && hasAny && (
        <>
          <ul className="uqa-period-grid">
            {periods.map((p) => {
              const Icon = ICONS[p.id];
              const covered = p.hoursCovered > 0;

              return (
                <li
                  key={p.id}
                  className={`uqa-period-card${covered ? ` tone-${p.tone}` : ''}`}
                >
                  <div className="uqa-period-head">
                    <span className="uqa-period-icon">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <div>
                      <h3>{p.label}</h3>
                      <p>{p.rangeLabel}</p>
                    </div>
                  </div>

                  {covered ? (
                    <>
                      <p className="uqa-period-value">
                        {p.minAqi === p.maxAqi
                          ? p.minAqi
                          : `${p.minAqi}–${p.maxAqi}`}
                        <small>AQI</small>
                      </p>

                      <p className="uqa-period-tone">
                        {TONE_LABEL[p.tone!]}
                        {p.minAqi === lowestMin
                          ? ' · lowest of the day'
                          : ''}
                      </p>

                      <p className="uqa-period-meta">
                        Average PM2.5 {p.avgPm25} µg/m³ · lowest AQI at{' '}
                        {p.lowestAt}
                      </p>

                      {p.hoursCovered < p.hoursInPeriod && (
                        <p className="uqa-period-meta">
                          Forecast covers {p.hoursCovered} of {p.hoursInPeriod}{' '}
                          hours.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="uqa-period-meta">
                      No forecast hours cover this period.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          <p className="uqa-chart-caption">
            Summaries use the same thresholds as the planner&apos;s rule-based
            logic and are a relative planning signal from model estimates, not
            a safety guarantee or medical advice.
          </p>
        </>
      )}
    </section>
  );
};
