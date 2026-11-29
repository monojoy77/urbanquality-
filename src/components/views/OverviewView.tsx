'use client';

import React, { useState } from 'react';
import { UnifiedAirQualityReport, AqiAssessment, AqiScale } from '@/types/air-quality';
import { CityPreset } from '@/lib/constants/cities';
import { LocationSelector } from '@/components/dashboard/LocationSelector';
import { AqiGaugeCard } from '@/components/dashboard/AqiGaugeCard';
import { WeatherStrip } from '@/components/dashboard/WeatherStrip';
import { HourlyForecastChart } from '@/components/charts/HourlyForecastChart';
import { calculateUsAqi } from '@/lib/aqi/calculators';
import { ArrowRight, ChevronDown, ChevronUp, Clock3, MapPin, Sparkles, Wind } from 'lucide-react';

interface OverviewViewProps {
  report: UnifiedAirQualityReport;
  activeAssessment: AqiAssessment;
  aqiScale: AqiScale;
  selectedCity: CityPreset;
  onSelectCity: (city: CityPreset) => void;
  onUseGps: () => void;
  isLoadingGps: boolean;
  onNavigateToPlanner: () => void;
  onNavigateToAssistant: () => void;
  onNavigateToTransparency: () => void;
}

function formatReportTime(timestamp: string) {
  const match = timestamp.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})([+-]\d{2}:\d{2})?$/);
  if (!match) return timestamp;
  return `${match[1]} · ${match[2]}${match[3] ? ` UTC${match[3]}` : ''}`;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  report,
  activeAssessment,
  aqiScale,
  selectedCity,
  onSelectCity,
  onUseGps,
  isLoadingGps,
  onNavigateToPlanner,
  onNavigateToAssistant,
  onNavigateToTransparency,
}) => {
  const [showDetailedPollutants, setShowDetailedPollutants] = useState(false);
  const forecastPoints = report.forecast24h.map((point) => ({
    ...point,
    displayedAqi: aqiScale === 'US_EPA' ? calculateUsAqi(point.pm2_5).aqi : point.aqi,
  }));
  const lowerForecastPoint = forecastPoints.length
    ? forecastPoints.reduce((lowest, point) => point.displayedAqi < lowest.displayedAqi ? point : lowest)
    : undefined;
  const sourceLabel = report.dataSource.origin === 'demo_snapshot'
    ? 'Synthetic demonstration snapshot'
    : report.dataSource.origin === 'live_sensor'
      ? 'Physical ground sensor observation'
      : report.dataSource.origin === 'forecast'
        ? 'Atmospheric model forecast'
        : 'Atmospheric model estimate';
  const pollutantSourceCaption = report.dataSource.origin === 'demo_snapshot'
    ? 'Synthetic demonstration values; not current readings'
    : report.dataSource.origin === 'live_sensor'
      ? 'Physical sensor observations'
      : `${report.dataSource.provider} estimates`;

  return (
    <div className="uqa-overview">
      <header className="uqa-overview-header">
        <div>
          <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> City conditions</p>
          <h1>{selectedCity.name}</h1>
          <p className="uqa-overview-subtitle">Air quality and weather context for this location</p>
        </div>
        <div className="uqa-overview-actions">
          <button type="button" className="uqa-button-secondary" onClick={onNavigateToPlanner}>
            Daily Planner <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" className="uqa-button-quiet" onClick={onNavigateToAssistant}>
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Ask the Assistant
          </button>
        </div>
      </header>

      <section className="uqa-location-section" aria-label="Choose a city or location">
        <div className="uqa-section-label"><MapPin className="h-4 w-4" aria-hidden="true" /> Location</div>
        <LocationSelector
          currentCity={selectedCity.name}
          onSelectCity={onSelectCity}
          onUseGps={onUseGps}
          isLoadingGps={isLoadingGps}
        />
      </section>

      <div className="uqa-overview-grid">
        <div className="uqa-overview-main-column">
          <AqiGaugeCard assessment={activeAssessment} report={report} />
          <HourlyForecastChart forecast={report.forecast24h} scale={aqiScale} />
        </div>

        <aside className="uqa-overview-side-column" aria-label="Current pollutant and weather details">
          <section className="uqa-particulate-panel" aria-labelledby="uqa-particulate-title">
            <div className="uqa-panel-heading">
              <div><p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Current estimates</p><h2 id="uqa-particulate-title">Particulate matter</h2></div>
              <Wind className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="uqa-particulate-values">
              <div>
                <span className="uqa-particulate-label">PM2.5 <small>Fine particles</small></span>
                <strong>{report.pollutants.pm2_5}<small>µg/m³</small></strong>
              </div>
              <div>
                <span className="uqa-particulate-label">PM10 <small>Coarse particles</small></span>
                <strong>{report.pollutants.pm10}<small>µg/m³</small></strong>
              </div>
            </div>
            <p className="uqa-panel-caption">{pollutantSourceCaption} at the selected location</p>
          </section>

          <WeatherStrip weather={report.weather} />

          <section className="uqa-insight-panel" aria-labelledby="uqa-insight-title">
            <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Model insight</p>
            <h2 id="uqa-insight-title">Hourly outlook</h2>
            {lowerForecastPoint ? (
              <p>The lowest {aqiScale === 'IN_NAQI' ? 'India NAQI' : 'US EPA AQI'} point in the available hourly forecast is <strong>{lowerForecastPoint.time}</strong> (AQI {lowerForecastPoint.displayedAqi}). This is a relative forecast comparison, not a safety guarantee.</p>
            ) : (
              <p>An hourly pollution forecast is not available for this location.</p>
            )}
            {report.inversionRisk.reason && <p className="uqa-insight-detail">{report.inversionRisk.reason}</p>}
          </section>
        </aside>
      </div>

      <details
        className="uqa-advanced-details"
        open={showDetailedPollutants}
        onToggle={(event) => setShowDetailedPollutants(event.currentTarget.open)}
      >
        <summary>
          <span><Wind className="h-4 w-4" aria-hidden="true" /> Advanced pollutant details</span>
          {showDetailedPollutants ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
        </summary>
        <div className="uqa-advanced-grid">
          <AdvancedPollutant label="NO₂" name="Nitrogen dioxide" value={report.pollutants.no2} unit="µg/m³" />
          <AdvancedPollutant label="O₃" name="Ozone" value={report.pollutants.o3} unit="µg/m³" />
          <AdvancedPollutant label="CO" name="Carbon monoxide" value={report.pollutants.co} unit="mg/m³" />
          <AdvancedPollutant label="SO₂" name="Sulfur dioxide" value={report.pollutants.so2} unit="µg/m³" />
        </div>
        <p className="uqa-panel-caption">{pollutantSourceCaption}. Missing fields are shown as unavailable.</p>
      </details>

      <section className="uqa-provenance-row" aria-label="Data source and update time">
        <div className="uqa-provenance-icon"><Clock3 className="h-4 w-4" aria-hidden="true" /></div>
        <div className="uqa-provenance-copy">
          <strong>{sourceLabel}</strong>
          <span>{report.dataSource.provider}{report.dataSource.stationName ? ` · Nearby station metadata: ${report.dataSource.stationName}` : ''}</span>
        </div>
        <div className="uqa-provenance-updated">
          <span>Updated</span><strong>{formatReportTime(report.dataSource.lastUpdated || report.timestamp)}</strong>
        </div>
        <button type="button" className="uqa-text-link" onClick={onNavigateToTransparency}>
          Methodology <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
};

interface AdvancedPollutantProps {
  label: string;
  name: string;
  value?: number;
  unit: string;
}

const AdvancedPollutant: React.FC<AdvancedPollutantProps> = ({ label, name, value, unit }) => (
  <div className="uqa-advanced-item">
    <div><strong>{label}</strong><span>{name}</span></div>
    <p>{value == null ? 'Unavailable' : <>{value} <small>{unit}</small></>}</p>
  </div>
);
