'use client';

import React from 'react';
import { Wind, ShieldCheck, Info } from 'lucide-react';
import { AqiScale } from '@/types/air-quality';

interface HeaderProps {
  aqiScale: AqiScale;
  onScaleChange: (scale: AqiScale) => void;
  onOpenTransparency: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  aqiScale,
  onScaleChange,
  onOpenTransparency,
}) => {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-navy-950/80 border-b border-slate-800/80 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-electric-600 flex items-center justify-center shadow-glow-cyan">
            <Wind className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                Urban Quality <span className="text-cyan-400">Assistant</span>
              </h1>
              <span className="hidden sm:inline-block text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                MVP v1.0
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden md:block">
              AI-Powered Urban Environmental Intelligence for Families & Citizens
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* AQI Scale Toggle */}
          <div className="flex items-center bg-slate-900/90 rounded-lg p-1 border border-slate-800">
            <button
              onClick={() => onScaleChange('IN_NAQI')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                aqiScale === 'IN_NAQI'
                  ? 'bg-cyan-500 text-navy-950 shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Indian National Air Quality Index (CPCB)"
            >
              India NAQI
            </button>
            <button
              onClick={() => onScaleChange('US_EPA')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                aqiScale === 'US_EPA'
                  ? 'bg-cyan-500 text-navy-950 shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="US EPA Air Quality Index"
            >
              US EPA
            </button>
          </div>

          {/* Transparency & Info Modal Button */}
          <button
            onClick={onOpenTransparency}
            className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-cyan-400 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-500/30 transition-all"
            title="Data Sources, Formulas & Privacy Policy"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Data Transparency</span>
          </button>
        </div>
      </div>
    </header>
  );
};
