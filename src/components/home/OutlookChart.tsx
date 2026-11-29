'use client';

import React, { useMemo, useState } from 'react';
import {
  Area, CartesianGrid, ComposedChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ArrowDown, ArrowUp, Clock3, Loader2 } from 'lucide-react';
import { AqiScale, UnifiedAirQualityReport } from '@/types/air-quality';
import {
  HomeStatus, OutlookMetric, OutlookPoint, buildOutlook, findExtremes, metricValue, scaleLabel,
} from '@/lib/home/homeData';

interface OutlookChartProps {
  report: UnifiedAirQualityReport;
  status: HomeStatus;
  aqiScale: AqiScale;
}

const METRICS: { id: OutlookMetric; label: string }[] = [
  { id: 'aqi', label: 'AQI' },
  { id: 'pm2_5', label: 'PM2.5' },
  { id: 'pm10', label: 'PM10' },
];

export const OutlookChart: React.FC<OutlookChartProps> = ({ report, status, aqiScale }) => {
  const [metric, setMetric] = useState<OutlookMetric>('aqi');
  const data = useMemo(() => buildOutlook(report.forecast24h, aqiScale), [report.forecast24h, aqiScale]);
  const extremes = useMemo(() => findExtremes(data, metric), [data, metric]);
  const unit = metric === 'aqi' ? scaleLabel(aqiScale) : 'µg/m³';
  const metricName = METRICS.find((m) => m.id === metric)!.label;
  const dataKey = metric === 'aqi' ? 'displayedAqi' : metric;

  return (
    <section id="uqa-home-outlook" className="uqa-home-section" aria-labelledby="uqa-outlook-title">
      <div className="uqa-section-heading">
        <div>
          <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Model forecast · local time</p>
          <h2 id="uqa-outlook-title">24-hour pollution outlook</h2>
          <p>Atmospheric model forecast for {report.city}. Not a ground observation.</p>
        </div>
        {status === 'ready' && data.length > 0 && (
          <div className="uqa-segmented" role="group" aria-label="Chart measure">
            {METRICS.map((m) => (
              <button key={m.id} type="button" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}>{m.label}</button>
            ))}
          </div>
        )}
      </div>

      {status === 'loading' && (
        <div className="uqa-home-status" role="status" aria-live="polite">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <div><strong>Loading hourly forecast</strong><p>The chart appears once forecast hours are returned.</p></div>
        </div>
      )}
      {status === 'unavailable' && (
        <p className="uqa-home-empty" role="status">No forecast is shown because current model data could not be loaded for this location.</p>
      )}
      {status === 'ready' && data.length === 0 && (
        <p className="uqa-home-empty" role="status">The model did not return forecast hours for this location.</p>
      )}

      {status === 'ready' && data.length > 0 && (
        <div className="uqa-outlook-card">
          {extremes && (
            <div className="uqa-outlook-extremes">
              <span><ArrowDown className="h-4 w-4" aria-hidden="true" /> Lowest forecast {metricName} <b>{metricValue(extremes.low, metric)}</b> at {extremes.low.time}</span>
              <span><ArrowUp className="h-4 w-4" aria-hidden="true" /> Highest forecast {metricName} <b>{metricValue(extremes.high, metric)}</b> at {extremes.high.time}</span>
            </div>
          )}
          <div className="uqa-outlook-canvas" role="img" aria-label={`Hourly modeled ${metricName} forecast in local time, starting at ${data[0].time}`}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 18, right: 10, bottom: 2, left: -12 }}>
                <defs>
                  <linearGradient id="uqa-home-outlook-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#42d6a0" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#42d6a0" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#263f35" strokeDasharray="3 6" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#a0b3a9', fontSize: 11 }} minTickGap={26} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a0b3a9', fontSize: 10 }} width={42} domain={[0, 'auto']} />
                <Tooltip content={<OutlookTooltip metric={metric} unit={unit} />} cursor={{ stroke: '#9aebcb', strokeDasharray: '4 4' }} />
                {/* The forecast series starts at the current local hour (see aggregator), so the first point is "now". */}
                <ReferenceLine x={data[0].time} stroke="#9aebcb" strokeDasharray="2 4" label={{ value: 'Current hour', position: 'insideTopLeft', fill: '#9aebcb', fontSize: 10 }} />
                <Area type="monotone" dataKey={dataKey} stroke="#42d6a0" strokeWidth={2.5} fill="url(#uqa-home-outlook-fill)" activeDot={{ r: 4, fill: '#9aebcb', stroke: '#081512', strokeWidth: 2 }} />
                {extremes && <ReferenceDot x={extremes.low.time} y={metricValue(extremes.low, metric)} r={5} fill="#42d6a0" stroke="#081512" strokeWidth={2} />}
                {extremes && <ReferenceDot x={extremes.high.time} y={metricValue(extremes.high, metric)} r={5} fill="#f5b85a" stroke="#081512" strokeWidth={2} />}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="sr-only">
            <table>
              <caption>Hourly model forecast in local time</caption>
              <thead><tr><th>Time</th><th>{scaleLabel(aqiScale)}</th><th>PM2.5 µg/m³</th><th>PM10 µg/m³</th></tr></thead>
              <tbody>{data.map((p) => <tr key={p.time}><td>{p.time}</td><td>{p.displayedAqi}</td><td>{p.pm2_5}</td><td>{p.pm10}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="uqa-chart-caption">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> Times follow the location&apos;s local clock. Green marker: lowest, amber marker: highest in this forecast window. Values are model estimates and may differ from conditions at street level.
          </p>
        </div>
      )}
    </section>
  );
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: OutlookPoint }>;
  label?: string;
  metric: OutlookMetric;
  unit: string;
}

const OutlookTooltip: React.FC<TooltipProps> = ({ active, payload, label, metric, unit }) => {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="uqa-chart-tooltip">
      <strong>{label} · forecast</strong>
      <span>{metric === 'aqi' ? 'AQI' : metric === 'pm2_5' ? 'PM2.5' : 'PM10'} <b>{metricValue(point, metric)} {metric === 'aqi' ? '' : unit}</b></span>
      {metric !== 'pm2_5' && <span>PM2.5 <b>{point.pm2_5} µg/m³</b></span>}
      {metric !== 'pm10' && <span>PM10 <b>{point.pm10} µg/m³</b></span>}
      {point.temperature != null && <span>Temperature <b>{point.temperature}°C</b></span>}
      {point.windSpeed != null && <span>Wind <b>{point.windSpeed} km/h</b></span>}
    </div>
  );
};
