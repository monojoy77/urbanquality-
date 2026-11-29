'use client';

import React, { useState } from 'react';
import { UnifiedAirQualityReport } from '@/types/air-quality';
import {
  Home,
  Calculator,
  Clock,
  Flame,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
  Wind,
} from 'lucide-react';

interface IndoorAirViewProps {
  report: UnifiedAirQualityReport;
}

export const IndoorAirView: React.FC<IndoorAirViewProps> = ({ report }) => {
  // Sizing Calculator State
  const [roomAreaSqFt, setRoomAreaSqFt] = useState<number>(200);
  const [ceilingHeightFt, setCeilingHeightFt] = useState<number>(9);
  const [targetAch, setTargetAch] = useState<number>(4);

  // Expandable sections state
  const [expandedSection, setExpandedSection] = useState<string | null>('cadr_explainer');

  const toggleSection = (id: string) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  // AHAM AC-1 Calculation:
  // Volume = Area * Height
  // CFM = (Volume * ACH) / 60
  // CADR m³/h = CFM * 1.699
  const roomVolumeCuFt = roomAreaSqFt * ceilingHeightFt;
  const requiredCfm = Math.round((roomVolumeCuFt * targetAch) / 60);
  const requiredCadrM3h = Math.round(requiredCfm * 1.699);

  return (
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto">
      {/* 1. Header Banner */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 text-cyan-400 text-xs font-semibold border border-navy-border">
          <Home className="w-3.5 h-3.5 text-cyan-400" />
          <span>Indoor Environmental Defense</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
          Indoor Air Quality & Filtration Optimizer
        </h2>
        <p className="text-xs sm:text-sm text-text-secondary max-w-3xl leading-relaxed">
          Outdoor fine particulates (PM2.5) infiltrate indoor living spaces through natural building envelope leakage. Use scientific sizing to maintain safe breathing air indoors.
        </p>
      </div>

      {/* 2. Room CADR Sizing Calculator Card */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-navy-border pb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Air Purifier CADR Sizing Calculator
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Calibrated to AHAM AC-1 Clean Air Delivery Rate standards
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-navy-900 text-cyan-300 border border-navy-border">
            Ceiling Height: {ceilingHeightFt} ft
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Room Area Slider */}
            <div>
              <div className="flex justify-between items-center text-xs text-text-secondary mb-2">
                <span>Room Floor Area:</span>
                <span className="text-base font-bold text-text-primary font-mono">
                  {roomAreaSqFt} sq ft ({Math.round(roomAreaSqFt * 0.0929)} m²)
                </span>
              </div>
              <input
                type="range"
                min="80"
                max="800"
                step="10"
                value={roomAreaSqFt}
                onChange={(e) => setRoomAreaSqFt(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-navy-950 h-2 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex items-center gap-2 mt-2">
                {[
                  { label: 'Small Bedroom (120)', area: 120 },
                  { label: 'Master Bedroom (220)', area: 220 },
                  { label: 'Living Room (400)', area: 400 },
                  { label: 'Large Hall (650)', area: 650 },
                ].map((preset) => (
                  <button
                    key={preset.area}
                    onClick={() => setRoomAreaSqFt(preset.area)}
                    className="text-[10px] px-2 py-1 rounded-lg bg-navy-900 text-text-secondary hover:text-cyan-400 border border-navy-border transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Air Changes Per Hour (ACH) */}
            <div>
              <label className="text-xs font-semibold text-text-secondary block mb-2">
                Air Changes Per Hour (ACH Target):
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { ach: 2, label: '2 ACH', desc: 'Mild / Maintenance' },
                  { ach: 4, label: '4 ACH', desc: 'Smog Season Standard' },
                  { ach: 5, label: '5 ACH', desc: 'Asthma & Infant Care' },
                ].map((item) => (
                  <button
                    key={item.ach}
                    onClick={() => setTargetAch(item.ach)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      targetAch === item.ach
                        ? 'bg-navy-800 border-cyan-400 shadow-futuristic-glow'
                        : 'bg-navy-900 border-navy-border text-text-secondary hover:border-navy-border-light'
                    }`}
                  >
                    <span className="text-xs font-bold text-text-primary block">{item.label}</span>
                    <span className="text-[10px] text-text-faint block mt-0.5">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Result Output Card (5 cols) */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-navy-900 border border-cyan-500/40 shadow-futuristic-card flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                Minimum Recommended Clean Air Delivery Rate
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-extrabold text-text-primary font-mono">
                  {requiredCadrM3h}
                </span>
                <span className="text-sm font-bold text-cyan-300">m³/hour</span>
                <span className="text-xs text-text-secondary">({requiredCfm} CFM)</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-3 border-t border-navy-border text-xs text-text-secondary">
              <div className="flex items-center gap-1.5 text-text-primary">
                <CheckCircle2 className="w-4 h-4 text-status-good" />
                <span className="font-semibold">True HEPA (H13) Filter Required</span>
              </div>
              <p className="text-[11px] text-text-secondary">
                Captures 99.97% of particulates down to 0.3 µm, including PM2.5, smoke, and fine pollen.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Ventilation & Infiltration Timing */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Smart Window Airing Window
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-navy-900 border border-cyan-500/30 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Lower Relative Pollution Period
            </span>
            <p className="text-sm font-bold text-text-primary">
              A location-specific lower relative pollution period, if one appears in the hourly model forecast
            </p>
            <p className="text-xs text-text-secondary leading-relaxed">
              When outdoor PM2.5 drops below your indoor baseline, brief 15-minute cross-ventilation flushes out indoor CO₂ and volatile compounds.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-navy-900 border border-rose-500/30 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Inversion Stagnation Window (Keep Sealed)
            </span>
            <p className="text-sm font-bold text-text-primary">
              No fixed hours: check local outdoor conditions and the forecast
            </p>
            <p className="text-xs text-text-secondary leading-relaxed">
              Cool surface air traps vehicular exhausts and smoke at ground level. Opening windows during these hours causes rapid indoor PM2.5 spikes.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Expandable Indoor Source Mitigation Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-cyan-400" />
          Indoor Hazard Prevention & Scientific Explanations
        </h3>

        {/* Card 1: Cooking & Combustion */}
        <div className="rounded-2xl bg-navy-850 border border-navy-border overflow-hidden">
          <button
            onClick={() => toggleSection('cooking')}
            className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-text-primary hover:bg-navy-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              Kitchen Exhaust & Deep Frying Particles
            </span>
            {expandedSection === 'cooking' ? (
              <ChevronUp className="w-4 h-4 text-cyan-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-text-faint" />
            )}
          </button>
          {expandedSection === 'cooking' && (
            <div className="p-4 pt-0 text-xs text-text-secondary leading-relaxed border-t border-navy-border/60 space-y-2 animate-fadeIn">
              <p>
                Unvented frying, tadka, and oil smoking generate concentrations of ultrafine particles exceeding 400 µg/m³ indoors.
              </p>
              <ul className="list-disc pl-4 space-y-1 text-text-primary">
                <li>Always switch on the kitchen chimney or exhaust fan 1 minute before lighting the stove.</li>
                <li>Keep the kitchen door closed to prevent smoke dispersion into living rooms and bedrooms.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Card 2: Incense, Dhoop & Mosquito Coils */}
        <div className="rounded-2xl bg-navy-850 border border-navy-border overflow-hidden">
          <button
            onClick={() => toggleSection('incense')}
            className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-text-primary hover:bg-navy-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Wind className="w-4 h-4 text-electric-400" />
              Incense Sticks, Scented Candles & Mosquito Repellents
            </span>
            {expandedSection === 'incense' ? (
              <ChevronUp className="w-4 h-4 text-cyan-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-text-faint" />
            )}
          </button>
          {expandedSection === 'incense' && (
            <div className="p-4 pt-0 text-xs text-text-secondary leading-relaxed border-t border-navy-border/60 space-y-2 animate-fadeIn">
              <p>
                A single burning incense stick or mosquito coil emits particulate matter equivalent to smoking multiple cigarettes in a sealed room.
              </p>
              <ul className="list-disc pl-4 space-y-1 text-text-primary">
                <li>Substitute burning coils with electric vaporizers or window mesh netting.</li>
                <li>If using incense for prayer rituals, ensure direct window ventilation in that specific room.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Card 3: CADR Explainer & AC Filters */}
        <div className="rounded-2xl bg-navy-850 border border-navy-border overflow-hidden">
          <button
            onClick={() => toggleSection('cadr_explainer')}
            className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-text-primary hover:bg-navy-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              Understanding CADR & Standard Split AC Limitations
            </span>
            {expandedSection === 'cadr_explainer' ? (
              <ChevronUp className="w-4 h-4 text-cyan-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-text-faint" />
            )}
          </button>
          {expandedSection === 'cadr_explainer' && (
            <div className="p-4 pt-0 text-xs text-text-secondary leading-relaxed border-t border-navy-border/60 space-y-2 animate-fadeIn">
              <p>
                <strong>What is CADR?</strong> Clean Air Delivery Rate measures the volume of filtered air a purifier produces per minute. A purifier rated at 300 m³/h can exchange the air of a 200 sq ft bedroom approximately 4 times every hour.
              </p>
              <p>
                <strong>Does my AC filter PM2.5?</strong> Most residential split air conditioners only recirculate indoor air across a coarse nylon mesh designed to stop hair and lint. Unless your AC explicitly features an active PM2.5 or electrostatic filtration module, it does not remove fine smog particles. A dedicated HEPA unit is necessary.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
