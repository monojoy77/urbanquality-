'use client';

import React from 'react';
import { Activity, CloudFog } from 'lucide-react';
import { AqiAssessment, UnifiedAirQualityReport } from '@/types/air-quality';

interface AqiGaugeCardProps {
  assessment: AqiAssessment;
  report: UnifiedAirQualityReport;
}

export const AqiGaugeCard: React.FC<AqiGaugeCardProps> = ({ assessment, report }) => {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, assessment.aqi / 500));

  return (
    <section className="uqa-aqi-panel" aria-labelledby="uqa-current-aqi-title">
      <div className="uqa-aqi-panel-top">
        <div>
          <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Current air quality</p>
          <h2 id="uqa-current-aqi-title">{assessment.scale === 'IN_NAQI' ? 'India National AQI' : 'US EPA AQI'}</h2>
        </div>
        <span className="uqa-aqi-range-note">Scale 0–500</span>
      </div>

      <div className="uqa-aqi-content">
        <div className="uqa-aqi-ring" role="img" aria-label={`${assessment.scale === 'IN_NAQI' ? 'India NAQI' : 'US EPA AQI'} ${assessment.aqi}, category ${assessment.label}`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="uqa-aqi-track" cx="60" cy="60" r={radius} />
            <circle
              className="uqa-aqi-progress"
              cx="60"
              cy="60"
              r={radius}
              stroke={assessment.color}
              strokeDasharray={`${circumference}`}
              strokeDashoffset={`${circumference * (1 - progress)}`}
            />
          </svg>
          <div className="uqa-aqi-ring-center">
            <span className="uqa-aqi-label">AQI</span>
            <strong style={{ color: assessment.color }}>{assessment.aqi}</strong>
            <span className="uqa-aqi-category" style={{ color: assessment.color }}>{assessment.label}</span>
          </div>
        </div>

        <div className="uqa-aqi-context">
          <div className="uqa-aqi-status-row">
            <Activity className="h-4 w-4" aria-hidden="true" />
            <span>{assessment.primaryPollutant} is the leading pollutant in this index</span>
          </div>
          <p className="uqa-aqi-summary">{assessment.summary}</p>
          <p className="uqa-aqi-advisory">{assessment.advisory}</p>
          {report.inversionRisk.hasInversion && (
            <div className="uqa-model-insight">
              <CloudFog className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{report.inversionRisk.reason}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
