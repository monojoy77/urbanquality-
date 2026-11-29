'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Loader2, Plus } from 'lucide-react';
import { AqiScale, UnifiedAirQualityReport } from '@/types/air-quality';
import { CityPreset, POPULAR_CITIES } from '@/lib/constants/cities';
import { HomeStatus, describeOrigin, getAssessment, scaleLabel } from '@/lib/home/homeData';

interface CityComparisonProps {
  baseCity: CityPreset;
  baseReport: UnifiedAirQualityReport;
  baseStatus: HomeStatus;
  aqiScale: AqiScale;
}

type Entry =
  | { state: 'loading' }
  | { state: 'error' }
  | { state: 'ok'; report: UnifiedAirQualityReport };

const MAX_EXTRA = 2; // selected location + 2 = up to three locations

export const CityComparison: React.FC<CityComparisonProps> = ({ baseCity, baseReport, baseStatus, aqiScale }) => {
  const [picked, setPicked] = useState<string[]>([]);
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const requested = useRef<Set<string>>(new Set());

  // A location can't be compared with itself.
  const extras = useMemo(() => picked.filter((name) => name !== baseCity.name), [picked, baseCity.name]);
  const candidates = POPULAR_CITIES.filter((c) => c.name !== baseCity.name);

  useEffect(() => {
    const controllers: AbortController[] = [];
    extras.forEach((name) => {
      const city = POPULAR_CITIES.find((c) => c.name === name);
      if (!city || requested.current.has(name)) return;
      requested.current.add(name);
      setEntries((prev) => ({ ...prev, [name]: { state: 'loading' } }));
      const controller = new AbortController();
      controllers.push(controller);
      // Existing endpoint; same validation and model-only data as the rest of the app.
      fetch(`/api/air-quality?lat=${city.latitude}&lon=${city.longitude}&city=${encodeURIComponent(city.name)}`, { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
        .then((report: UnifiedAirQualityReport) => setEntries((prev) => ({ ...prev, [name]: { state: 'ok', report } })))
        .catch((err) => {
          if (err?.name === 'AbortError') { requested.current.delete(name); return; }
          setEntries((prev) => ({ ...prev, [name]: { state: 'error' } }));
        });
    });
    return () => controllers.forEach((c) => c.abort());
  }, [extras]);

  const toggle = (name: string) => {
    setPicked((prev) => {
      if (prev.includes(name)) {
        // Allow a retry for a failed location when it is chosen again.
        requested.current.delete(name);
        return prev.filter((n) => n !== name);
      }
      return prev.filter((n) => n !== baseCity.name).length >= MAX_EXTRA ? prev : [...prev, name];
    });
  };

  const columns: { name: string; entry: Entry }[] = [
    {
      name: baseCity.name,
      entry: baseStatus === 'ready' ? { state: 'ok', report: baseReport } : baseStatus === 'loading' ? { state: 'loading' } : { state: 'error' },
    },
    ...extras.map((name) => ({ name, entry: entries[name] ?? ({ state: 'loading' } as Entry) })),
  ];

  const aqiValues = columns.flatMap((c) => (c.entry.state === 'ok' ? [getAssessment(c.entry.report, aqiScale).aqi] : []));
  const lowestAqi = aqiValues.length > 1 ? Math.min(...aqiValues) : null;

  const rows: { label: string; read: (r: UnifiedAirQualityReport) => React.ReactNode }[] = [
    { label: scaleLabel(aqiScale), read: (r) => { const a = getAssessment(r, aqiScale); return <><b style={{ color: a.color }}>{a.aqi}</b><small>{a.label}</small></>; } },
    { label: 'PM2.5 (µg/m³)', read: (r) => r.pollutants.pm2_5 },
    { label: 'PM10 (µg/m³)', read: (r) => r.pollutants.pm10 },
    { label: 'Temperature (°C)', read: (r) => r.weather.temperature ?? <span className="uqa-unavailable">Unavailable</span> },
    { label: 'Humidity (%)', read: (r) => r.weather.relativeHumidity ?? <span className="uqa-unavailable">Unavailable</span> },
    { label: 'Wind (km/h)', read: (r) => r.weather.windSpeed ?? <span className="uqa-unavailable">Unavailable</span> },
    { label: 'Data type', read: (r) => describeOrigin(r).short },
  ];

  return (
    <section id="uqa-home-compare" className="uqa-home-section" aria-labelledby="uqa-compare-title">
      <div className="uqa-section-heading">
        <div>
          <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Up to three locations</p>
          <h2 id="uqa-compare-title">City comparison</h2>
          <p>Your selected location plus up to two listed cities, each from the same atmospheric model.</p>
        </div>
      </div>

      <div className="uqa-compare-picker" role="group" aria-label="Choose up to two cities to compare with your selected location">
        {candidates.map((city) => {
          const on = extras.includes(city.name);
          const full = !on && extras.length >= MAX_EXTRA;
          return (
            <button key={city.name} type="button" className={`uqa-city-chip${on ? ' is-selected' : ''}`} aria-pressed={on} disabled={full} onClick={() => toggle(city.name)}>
              {on ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}{city.name}
            </button>
          );
        })}
      </div>
      <p className="uqa-compare-hint" role="status" aria-live="polite">
        {extras.length === 0 ? 'Choose a city to add it beside your selected location.' : `${extras.length + 1} of 3 locations shown.`}
      </p>

      {extras.length > 0 && (
        <div className="uqa-compare-scroll">
          <table className="uqa-compare-table">
            <caption className="sr-only">Comparison of model estimates across selected locations</caption>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Measure</span></th>
                {columns.map((c) => <th scope="col" key={c.name}>{c.name}{c.name === baseCity.name && <small>Selected</small>}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {columns.map((c) => {
                    if (c.entry.state === 'loading') return <td key={c.name}>{i === 0 ? <span className="uqa-compare-loading"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading</span> : '—'}</td>;
                    if (c.entry.state === 'error') return <td key={c.name}>{i === 0 ? <span className="uqa-unavailable"><AlertCircle className="inline h-4 w-4" aria-hidden="true" /> Unavailable</span> : '—'}</td>;
                    const isLowest = i === 0 && lowestAqi !== null && getAssessment(c.entry.report, aqiScale).aqi === lowestAqi;
                    return <td key={c.name} className={isLowest ? 'is-lowest' : undefined}>{row.read(c.entry.report)}{isLowest && <em>Lowest here</em>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="uqa-chart-caption">All values are Open-Meteo atmospheric model estimates for city-centre coordinates. They are not ground observations, and a location with no data is shown as unavailable rather than estimated.</p>
    </section>
  );
};
