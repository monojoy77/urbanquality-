'use client';

import React from 'react';
import {
  ShieldCheck,
  Database,
  FileText,
  Lock,
  Layers,
  AlertTriangle,
  Clock,
} from 'lucide-react';

export const TransparencyView: React.FC = () => {
  return (
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto">
      {/* 1. Header Banner */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 text-cyan-400 text-xs font-semibold border border-navy-border">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>Scientific Transparency & Provenance</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
          About & Environmental Data Transparency
        </h2>
        <p className="text-xs sm:text-sm text-text-secondary max-w-3xl leading-relaxed">
          Transparent atmospheric model estimates, AQI calculations, and clear limits on what this app can infer.
        </p>
      </div>

      {/* 2. Data Sources & Measurement Timestamps */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
          <Database className="w-4 h-4" />
          Data Sources & Timestamps
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-navy-900 border border-navy-border space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">Open-Meteo Air Quality & Weather</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-950 text-cyan-300 border border-navy-border">
                Model & Forecast
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              The dashboard's displayed pollutant values come from Open-Meteo atmospheric model data. They are estimates for a grid location, not physical ground sensor measurements. Available weather and forecast fields are also model outputs.
            </p>
            <div className="text-[11px] text-cyan-300 flex items-center gap-1.5 pt-1">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span>Times use the selected location's local timezone. Only returned forecast hours are shown.</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-navy-900 border border-navy-border space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">Nearby OpenAQ station metadata</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-950 text-status-good border border-navy-border">
                Context only
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              OpenAQ may identify a nearby station and its metadata. This application does not currently ingest that station's pollutant measurements; those values do not supply the dashboard readings.
            </p>
            <div className="text-[11px] text-text-secondary flex items-center gap-1.5 pt-1">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>Station presence does not mean a sensor reading is displayed.</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Physical Ground Observations vs Atmospheric Models */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-electric-400 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          What the dashboard's data represents
        </h3>

        <div className="p-4 rounded-2xl bg-navy-900 border border-navy-border text-xs text-text-secondary space-y-2.5 leading-relaxed">
          <p>
            This dashboard currently displays model estimates. OpenAQ station metadata, when available, is contextual only.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-navy-950 border border-navy-border">
              <strong className="text-text-primary block mb-1">Physical Ground Stations</strong>
              Ground monitor measurements are not currently used as the dashboard's pollutant values.
            </div>
            <div className="p-3 rounded-xl bg-navy-950 border border-navy-border">
              <strong className="text-text-primary block mb-1">Open-Meteo atmospheric model estimates</strong>
              These provide modeled concentrations at the selected coordinates. They can differ from nearby monitors and do not represent a direct measurement at street level.
            </div>
          </div>
        </div>
      </div>

      {/* 4. Indian NAQI vs US EPA Breakpoint Standards */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          AQI Calculation Standards: India NAQI vs US EPA
        </h3>

        <p className="text-xs text-text-secondary leading-relaxed">
          Both indices use a 0–500 score, but their mathematical sub-index piecewise linear functions use different pollutant breakpoint thresholds:
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-navy-border rounded-2xl overflow-hidden">
            <thead className="bg-navy-950 text-text-faint uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">PM2.5 Range (µg/m³)</th>
                <th className="p-3">India NAQI (CPCB) Category</th>
                <th className="p-3">US EPA AQI Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-border bg-navy-900 text-text-primary">
              <tr>
                <td className="p-3 font-mono">0 – 30</td>
                <td className="p-3 text-status-good">Good (0 – 50)</td>
                <td className="p-3 text-status-good">Good 0–50 at 0.0–9.0; Moderate 51–100 at 9.1–35.4</td>
              </tr>
              <tr>
                <td className="p-3 font-mono">31 – 60</td>
                <td className="p-3 text-cyan-300">Satisfactory (51 – 100)</td>
                <td className="p-3 text-amber-400">Moderate to Unhealthy for Sensitive (101–150)</td>
              </tr>
              <tr>
                <td className="p-3 font-mono">61 – 90</td>
                <td className="p-3 text-amber-400">Moderate (101 – 200)</td>
                <td className="p-3 text-orange-400">Unhealthy for Sensitive Groups</td>
              </tr>
              <tr>
                <td className="p-3 font-mono">91 – 120</td>
                <td className="p-3 text-orange-400">Poor (201 – 300)</td>
                <td className="p-3 text-rose-400">Unhealthy (151 – 200)</td>
              </tr>
              <tr>
                <td className="p-3 font-mono">121 – 250</td>
                <td className="p-3 text-purple-400">Very Poor (301 – 400)</td>
                <td className="p-3 text-purple-400">Very Unhealthy (201 – 300)</td>
              </tr>
              <tr>
                <td className="p-3 font-mono">250+</td>
                <td className="p-3 text-fuchsia-400">Severe (401 – 500)</td>
                <td className="p-3 text-fuchsia-400">Hazardous (301 – 500)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-text-secondary">EPA updated the PM2.5 Good/Moderate breakpoint in 2024: Good is 0.0–9.0 µg/m³ and Moderate is 9.1–35.4 µg/m³. The remaining PM2.5 breakpoints remain unchanged.</p>
      </div>

      {/* 5. Privacy & Zero Cloud Storage */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Zero-Knowledge Privacy Architecture
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-navy-900 border border-navy-border space-y-1">
            <strong className="text-text-primary block">Local-First Health Data</strong>
            <p className="text-text-secondary">
              Vulnerability tags (e.g. asthma, infant, senior) remain strictly inside your browser <code className="text-cyan-400 font-mono">localStorage</code>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-900 border border-navy-border space-y-1">
            <strong className="text-text-primary block">Coordinate Truncation</strong>
            <p className="text-text-secondary">
              GPS coordinates are rounded to 2 decimals (~1.1 km area) before querying meteorological APIs to prevent pinpointing your exact address.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-900 border border-navy-border space-y-1">
            <strong className="text-text-primary block">Grounded AI Isolation</strong>
            <p className="text-text-secondary">
              The Gemini assistant receives only the numeric environmental context and anonymous persona tag without any personal identifiers.
            </p>
          </div>
        </div>
      </div>

      {/* 6. Medical Disclaimer */}
      <div className="p-4 rounded-2xl bg-navy-950 border border-navy-border flex items-start gap-3 text-xs text-text-secondary">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-text-primary">Disclaimer: </strong>
          Urban Quality Assistant provides environmental risk information based on mathematical calculations and meteorological models. It does not provide medical diagnoses or clinical prescriptions. Individuals with acute respiratory or cardiac symptoms should consult a licensed healthcare practitioner.
        </p>
      </div>
    </div>
  );
};
