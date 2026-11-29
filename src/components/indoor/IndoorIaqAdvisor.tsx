'use client';

import React, { useState } from 'react';
import { Home, Wind, ShieldCheck, Calculator, Flame, AlertCircle, Clock } from 'lucide-react';
import { UnifiedAirQualityReport } from '@/types/air-quality';

interface IndoorIaqAdvisorProps {
  report: UnifiedAirQualityReport;
}

export const IndoorIaqAdvisor: React.FC<IndoorIaqAdvisorProps> = ({ report }) => {
  // Purifier sizing state
  const [roomAreaSqFt, setRoomAreaSqFt] = useState<number>(200);
  const [ceilingHeightFt, setCeilingHeightFt] = useState<number>(9);
  const [targetAch, setTargetAch] = useState<number>(4); // 4-5 ACH recommended for high pollution

  // Calculations:
  // Volume in cubic feet = area * height
  // Required CFM = (Volume * ACH) / 60
  // Required m³/h (CADR) = CFM * 1.699
  const roomVolumeCuFt = roomAreaSqFt * ceilingHeightFt;
  const requiredCfm = Math.round((roomVolumeCuFt * targetAch) / 60);
  const requiredCadrM3h = Math.round(requiredCfm * 1.699);

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800/80 p-5 sm:p-7 shadow-glass space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Home className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Indoor Air Defense & Ventilation Wizard
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Mitigate particulate infiltration and optimize room air purifier sizing
          </p>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
          WHO & EPA Certified Guidelines
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Interactive CADR Sizing Calculator */}
        <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" /> Room Air Purifier CADR Calculator
            </h4>
            <span className="text-[10px] text-slate-500">AHAM AC-1 Standard</span>
          </div>

          <div className="space-y-3.5">
            {/* Room Area Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                <span>Room Floor Area:</span>
                <span className="font-bold text-white font-mono">{roomAreaSqFt} sq ft</span>
              </div>
              <input
                type="range"
                min="80"
                max="800"
                step="10"
                value={roomAreaSqFt}
                onChange={(e) => setRoomAreaSqFt(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
                <span>Small Bedroom (100)</span>
                <span>Living Room (400)</span>
                <span>Large Hall (800)</span>
              </div>
            </div>

            {/* Target Air Changes Per Hour (ACH) */}
            <div>
              <label className="text-xs text-slate-300 block mb-1.5">
                Clean Air Exchange Rate (ACH):
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { ach: 2, label: '2 ACH (Low Risk)' },
                  { ach: 4, label: '4 ACH (Smog Defense)' },
                  { ach: 5, label: '5 ACH (Asthma/Infant)' },
                ].map((item) => (
                  <button
                    key={item.ach}
                    onClick={() => setTargetAch(item.ach)}
                    className={`p-2 rounded-xl border text-[11px] font-medium transition-all ${
                      targetAch === item.ach
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Calculated Output Result */}
            <div className="mt-4 p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Minimum Recommended CADR Rating
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl font-extrabold text-white font-mono">
                    {requiredCadrM3h}
                  </span>
                  <span className="text-xs text-cyan-300 font-semibold">m³/hour</span>
                  <span className="text-xs text-slate-400">({requiredCfm} CFM)</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  HEPA H13 Filter
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Ventilation & Source Control */}
        <div className="space-y-4 flex flex-col justify-between">
          {/* Ventilation Window */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> Smart Window Ventilation Window
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Compare current outdoor conditions and the model forecast for <strong>{report.city}</strong> before airing rooms. This app does not identify a guaranteed safe ventilation window.
            </p>
            <div className="text-[11px] text-rose-300/90 bg-rose-950/30 p-2.5 rounded-xl border border-rose-500/30 mt-2">
              Avoid relying on fixed clock windows: outdoor pollution and ventilation needs vary by location, day, and building.
            </div>
          </div>

          {/* Indoor Combustion Mitigation */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4" /> Indoor Source Control Checklist
            </h4>
            <ul className="text-xs text-slate-300 space-y-1.5">
              <li className="flex items-start gap-1.5">
                <span className="text-amber-400">✕</span>
                <span>Avoid lighting incense sticks, dhoop, or mosquito coils (adds up to 300 µg/m³ indoor PM2.5).</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400">✓</span>
                <span>Always run kitchen chimney or exhaust during frying and deep cooking.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400">✓</span>
                <span>Wet-mop floors with damp microfiber instead of broom sweeping to trap settled fine dust.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
