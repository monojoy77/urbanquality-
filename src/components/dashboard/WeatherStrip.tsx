'use client';

import React from 'react';
import { WeatherValues } from '@/types/air-quality';
import { Compass, Droplets, Gauge, Thermometer, Wind } from 'lucide-react';

interface WeatherStripProps {
  weather: WeatherValues;
}

function directionLabel(degrees?: number) {
  if (degrees == null) return 'Unavailable';
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((degrees % 360) / 45) % 8];
}

export const WeatherStrip: React.FC<WeatherStripProps> = ({ weather }) => {
  const metrics = [
    { label: 'Temperature', value: weather.temperature == null ? 'Unavailable' : `${weather.temperature}°C`, icon: Thermometer },
    { label: 'Humidity', value: weather.relativeHumidity == null ? 'Unavailable' : `${weather.relativeHumidity}%`, icon: Droplets },
    { label: 'Wind', value: weather.windSpeed == null ? 'Unavailable' : `${weather.windSpeed} km/h`, icon: Wind },
    { label: 'Wind direction', value: weather.windDirection == null ? 'Unavailable' : `${directionLabel(weather.windDirection)} · ${weather.windDirection}°`, icon: Compass },
    { label: 'Pressure', value: weather.surfacePressure == null ? 'Unavailable' : `${Math.round(weather.surfacePressure)} hPa`, icon: Gauge },
  ];

  return (
    <section className="uqa-weather-panel" aria-labelledby="uqa-weather-title">
      <div className="uqa-panel-heading uqa-weather-heading">
        <div><p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Local conditions</p><h2 id="uqa-weather-title">Weather</h2></div>
        <span className="uqa-source-tag">Model data</span>
      </div>
      <dl className="uqa-weather-grid">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="uqa-weather-metric">
            <dt><Icon className="h-4 w-4" aria-hidden="true" /> {label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
