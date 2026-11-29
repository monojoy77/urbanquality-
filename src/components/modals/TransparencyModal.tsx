'use client';

import React from 'react';
import { X, ShieldCheck, Database, FileText, CheckCircle2 } from 'lucide-react';

interface TransparencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TransparencyModal: React.FC<TransparencyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh] space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Data Transparency & Methodology
            </h3>
            <p className="text-xs text-slate-400">
              Verified Environmental Data Sources, Calculations & Zero-Knowledge Privacy
            </p>
          </div>
        </div>

        {/* Section 1: Data Sources */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Database className="w-4 h-4" /> Multi-Source Data Architecture
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
              <strong className="text-white block mb-1">Open-Meteo Air Quality & Weather</strong>
              <p className="text-slate-400 leading-relaxed">
                Global atmospheric modeling and reanalysis derived from ECMWF (European Centre for Medium-Range Weather Forecasts) and CAMS (Copernicus Atmosphere Monitoring Service) at ~11 km spatial resolution.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
              <strong className="text-white block mb-1">Nearby OpenAQ station metadata</strong>
              <p className="text-slate-400 leading-relaxed">
                Nearby station metadata may be shown as context. The dashboard's pollutant values are Open-Meteo model estimates; OpenAQ measurements are not currently used.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: AQI Formula Difference */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
            <FileText className="w-4 h-4" /> India NAQI vs US EPA AQI Standards
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            The Indian NAQI scale (0–500) and US EPA AQI (0–500) use different concentration breakpoints for PM2.5:
          </p>
          <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
            <div>• PM2.5 of 60 µg/m³ = India NAQI ~100 (Satisfactory) vs US AQI ~153 (Unhealthy)</div>
            <div>• PM2.5 of 120 µg/m³ = India NAQI ~300 (Poor) vs US AQI ~184 (Unhealthy)</div>
            <div>• PM2.5 of 250 µg/m³ = India NAQI ~400 (Severe) vs US AQI ~300 (Very Unhealthy)</div>
          </div>
          <p className="text-[11px] text-slate-500 italic">
            You can toggle freely between both standards in the top navigation bar.
          </p>
        </div>

        {/* Section 3: Privacy & Zero Tracking */}
        <div className="space-y-2 border-t border-slate-800 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Privacy-First Architecture
          </h4>
          <ul className="text-xs text-slate-300 space-y-1.5">
            <li>• <strong>No Cloud Health Database:</strong> Vulnerabilities (asthma, infants) are kept strictly in your device&apos;s browser <code className="text-cyan-400">localStorage</code>.</li>
            <li>• <strong>No User GPS Tracking:</strong> Geolocation coordinates are truncated to 2 decimals (~1.1 km) before querying weather models to prevent pinpointing your exact address.</li>
            <li>• <strong>Grounded AI:</strong> Gemini responses strictly consume measured data to avoid hallucinating imaginary chemical risks.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
