'use client';

import React from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { HourlyForecastPoint, AqiScale } from '@/types/air-quality';
import { calculateUsAqi } from '@/lib/aqi/calculators';
import { Clock3 } from 'lucide-react';

interface HourlyForecastChartProps {
  forecast: HourlyForecastPoint[];
  scale: AqiScale;
}

interface ChartPoint extends HourlyForecastPoint {
  displayedAqi: number;
}

export const HourlyForecastChart: React.FC<HourlyForecastChartProps> = ({ forecast, scale }) => {
  if (!forecast.length) {
    return (
      <section className="uqa-chart-panel" aria-labelledby="uqa-chart-title">
        <div className="uqa-chart-heading"><div><p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Local-time outlook</p><h2 id="uqa-chart-title">Next 24 hours</h2></div></div>
        <p className="uqa-chart-empty">No hourly forecast is available for this location.</p>
      </section>
    );
  }

  const data: ChartPoint[] = forecast.map((point) => ({
    ...point,
    displayedAqi: scale === 'US_EPA' ? calculateUsAqi(point.pm2_5).aqi : point.aqi,
  }));

  return (
    <section className="uqa-chart-panel" aria-labelledby="uqa-chart-title">
      <div className="uqa-chart-heading">
        <div>
          <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Local-time outlook</p>
          <h2 id="uqa-chart-title">Next 24 hours</h2>
          <p>Model forecast · {scale === 'IN_NAQI' ? 'India NAQI' : 'US EPA AQI'} and PM2.5</p>
        </div>
        <div className="uqa-chart-legend" aria-label="Chart series">
          <span><i className="uqa-legend-aqi" />AQI</span>
          <span><i className="uqa-legend-pm" />PM2.5</span>
        </div>
      </div>
      <div className="uqa-chart-canvas" role="img" aria-label={`Hourly modeled ${scale === 'IN_NAQI' ? 'India NAQI' : 'US EPA AQI'} and PM2.5 forecast in local time`}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 14, right: 6, bottom: 2, left: -14 }}>
            <defs>
              <linearGradient id="uqa-aqi-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#42d6a0" stopOpacity={0.26} />
                <stop offset="100%" stopColor="#42d6a0" stopOpacity={0.015} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#263f35" strokeDasharray="3 6" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#a0b3a9', fontSize: 11 }} minTickGap={28} />
            <YAxis yAxisId="aqi" axisLine={false} tickLine={false} tick={{ fill: '#a0b3a9', fontSize: 10 }} width={40} domain={[0, 'auto']} />
            <YAxis yAxisId="pm" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#789a8a', fontSize: 10 }} width={46} />
            <Tooltip content={<ForecastTooltip />} cursor={{ stroke: '#9aebcb', strokeDasharray: '4 4' }} />
            <Area yAxisId="aqi" type="monotone" dataKey="displayedAqi" name="AQI" stroke="#42d6a0" strokeWidth={2.5} fill="url(#uqa-aqi-fill)" activeDot={{ r: 4, fill: '#9aebcb', stroke: '#081512', strokeWidth: 2 }} />
            <Line yAxisId="pm" type="monotone" dataKey="pm2_5" name="PM2.5" stroke="#9aebcb" strokeWidth={1.8} strokeDasharray="5 5" dot={false} activeDot={{ r: 3, fill: '#9aebcb', stroke: '#081512', strokeWidth: 1.5 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="sr-only">
        <table>
          <caption>Hourly forecast values in local time</caption>
          <thead><tr><th>Time</th><th>{scale === 'IN_NAQI' ? 'India NAQI' : 'US EPA AQI'}</th><th>PM2.5 µg/m³</th><th>PM10 µg/m³</th></tr></thead>
          <tbody>{data.map((point) => <tr key={point.time}><td>{point.time}</td><td>{point.displayedAqi}</td><td>{point.pm2_5}</td><td>{point.pm10}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="uqa-chart-caption"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> Times follow the selected location&apos;s local clock. Forecast coverage depends on available model data.</p>
    </section>
  );
};

interface ForecastTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ChartPoint; dataKey?: string; value?: number }>;
  label?: string;
}

const ForecastTooltip: React.FC<ForecastTooltipProps> = ({ active, payload, label }) => {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="uqa-chart-tooltip">
      <strong>{label}</strong>
      <span>AQI <b>{point.displayedAqi}</b></span>
      <span>PM2.5 <b>{point.pm2_5} µg/m³</b></span>
      <span>PM10 <b>{point.pm10} µg/m³</b></span>
      {point.temperature != null && <span>Temperature <b>{point.temperature}°C</b></span>}
      {point.windSpeed != null && <span>Wind <b>{point.windSpeed} km/h</b></span>}
    </div>
  );
};
