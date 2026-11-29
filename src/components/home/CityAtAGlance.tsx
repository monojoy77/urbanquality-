'use client';

import React from 'react';
import { AlertCircle, Droplets, Gauge, Loader2, Thermometer, Wind } from 'lucide-react';
import { AqiScale, UnifiedAirQualityReport } from '@/types/air-quality';
import { CityPreset } from '@/lib/constants/cities';
import { LocationSelector } from '@/components/dashboard/LocationSelector';
import {
  HomeStatus,
  describeOrigin,
  formatLocalTimestamp,
  getAssessment,
  scaleLabel,
} from '@/lib/home/homeData';

interface CityAtAGlanceProps {
  report: UnifiedAirQualityReport;
  status: HomeStatus;
  aqiScale: AqiScale;
  selectedCity: CityPreset;
  onSelectCity: (city: CityPreset) => void;
  onUseGps: () => void;
  isGpsLoading: boolean;
  errorMessage: string | null;
}

const show = (value: number | undefined, unit: string) =>
  value === undefined || value === null ? null : (<>{value}<small>{unit}</small></>);

export const CityAtAGlance: React.FC<CityAtAGlanceProps> = ({
  report, status, aqiScale, selectedCity, onSelectCity, onUseGps, isGpsLoading, errorMessage,
}) => {
  const assessment = getAssessment(report, aqiScale);
  const origin = describeOrigin(report);
  // Position on a 0–500 display bar; purely a visual aid, the number is the source of truth.
  const markerLeft = `${Math.min(Math.max(assessment.aqi, 0), 500) / 5}%`;

  return (
    <section id="uqa-home-glance" className="uqa-home-section" aria-labelledby="uqa-glance-title">
      <div className="uqa-section-heading">
        <div>
          <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Selected location</p>
          <h2 id="uqa-glance-title">City at a glance</h2>
          <p>{selectedCity.name}{status === 'ready' ? ` · ${origin.long}` : ''}</p>
        </div>
      </div>

      <LocationSelector
        currentCity={selectedCity.name}
        onSelectCity={onSelectCity}
        onUseGps={onUseGps}
        isLoadingGps={isGpsLoading}
      />

      {status === 'loading' && (
        <div className="uqa-home-status" role="status" aria-live="polite">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <div>
            <strong>Loading model estimates for {selectedCity.name}</strong>
            <p>Values appear once the location data is returned.</p>
          </div>
        </div>
      )}

      {status === 'unavailable' && (
        <div className="uqa-home-status uqa-home-status-warn" role="status" aria-live="polite">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
          <div>
            <strong>Current model estimates are unavailable for {selectedCity.name}</strong>
            <p>{errorMessage ?? 'No current values were returned.'} No readings are shown here, and none are estimated.</p>
          </div>
        </div>
      )}

      {status === 'ready' && (
        <div className="uqa-glance-grid">
          <article className="uqa-glance-hero" aria-label={`${scaleLabel(aqiScale)} for ${report.city}`}>
            <p className="uqa-glance-label">{scaleLabel(aqiScale)}</p>
            <p className="uqa-glance-aqi" style={{ color: assessment.color }}>{assessment.aqi}</p>
            <p className="uqa-glance-category">{assessment.label}</p>
            <div className="uqa-aqi-bar" aria-hidden="true">
              <span style={{ left: markerLeft, background: assessment.color }} />
            </div>
            <div className="uqa-aqi-bar-scale" aria-hidden="true"><span>0</span><span>500</span></div>
            <p className="uqa-glance-note">Primary pollutant: {assessment.primaryPollutant}</p>
          </article>

          <dl className="uqa-glance-metrics">
            <div><dt>PM2.5</dt><dd>{report.pollutants.pm2_5}<small>µg/m³</small></dd></div>
            <div><dt>PM10</dt><dd>{report.pollutants.pm10}<small>µg/m³</small></dd></div>
            <div>
              <dt><Thermometer className="h-3.5 w-3.5" aria-hidden="true" /> Temperature</dt>
              <dd>{show(report.weather.temperature, '°C') ?? <span className="uqa-unavailable">Unavailable</span>}</dd>
            </div>
            <div>
              <dt><Droplets className="h-3.5 w-3.5" aria-hidden="true" /> Humidity</dt>
              <dd>{show(report.weather.relativeHumidity, '%') ?? <span className="uqa-unavailable">Unavailable</span>}</dd>
            </div>
            <div>
              <dt><Wind className="h-3.5 w-3.5" aria-hidden="true" /> Wind speed</dt>
              <dd>{show(report.weather.windSpeed, 'km/h') ?? <span className="uqa-unavailable">Unavailable</span>}</dd>
            </div>
            <div>
              <dt><Gauge className="h-3.5 w-3.5" aria-hidden="true" /> Source</dt>
              <dd className="uqa-glance-text">{origin.short}<small>{report.dataSource.provider}</small></dd>
            </div>
          </dl>

          <p className="uqa-glance-footnote">
            <strong>Last updated:</strong> {formatLocalTimestamp(report.dataSource.lastUpdated)} (location-local time).{' '}
            {origin.isObservation
              ? 'Ground observation.'
              : 'These are atmospheric model estimates, not ground-sensor measurements.'}
            {report.dataSource.stationName && !origin.isObservation
              ? ` A nearby station (${report.dataSource.stationName}) is listed for context only; its readings are not used.`
              : ''}
          </p>
        </div>
      )}
    </section>
  );
};
