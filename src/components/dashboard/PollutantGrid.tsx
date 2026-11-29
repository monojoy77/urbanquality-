'use client';

import React from 'react';
import { PollutantValues } from '@/types/air-quality';
import { Wind, Shield, HelpCircle } from 'lucide-react';

interface PollutantGridProps {
  pollutants: PollutantValues;
}

export const PollutantGrid: React.FC<PollutantGridProps> = ({ pollutants }) => {
  const items = [
    {
      name: 'PM2.5 (Fine Particles)',
      key: 'pm2_5',
      value: pollutants.pm2_5,
      unit: 'µg/m³',
      safeThreshold: 15, // WHO 24h guideline
      description: 'Penetrates deep into the alveoli and bloodstream.',
      dangerMultiplier: pollutants.pm2_5 / 15,
    },
    {
      name: 'PM10 (Coarse Dust)',
      key: 'pm10',
      value: pollutants.pm10,
      unit: 'µg/m³',
      safeThreshold: 45, // WHO 24h guideline
      description: 'Settles in the upper respiratory tract and trachea.',
      dangerMultiplier: pollutants.pm10 / 45,
    },
    {
      name: 'NO₂ (Nitrogen Dioxide)',
      key: 'no2',
      value: pollutants.no2,
      unit: 'µg/m³',
      safeThreshold: 25,
      description: 'Combustion byproduct from vehicles and thermal plants.',
      dangerMultiplier: pollutants.no2 == null ? undefined : pollutants.no2 / 25,
    },
    {
      name: 'O₃ (Surface Ozone)',
      key: 'o3',
      value: pollutants.o3,
      unit: 'µg/m³',
      safeThreshold: 100,
      description: 'Photochemical smog gas formed on sunny afternoons.',
      dangerMultiplier: pollutants.o3 == null ? undefined : pollutants.o3 / 100,
    },
    {
      name: 'CO (Carbon Monoxide)',
      key: 'co',
      value: pollutants.co,
      unit: 'mg/m³',
      safeThreshold: 4.0,
      description: 'Incomplete combustion gas reducing oxygen transport.',
      dangerMultiplier: pollutants.co == null ? undefined : pollutants.co / 4.0,
    },
    {
      name: 'SO₂ (Sulfur Dioxide)',
      key: 'so2',
      value: pollutants.so2,
      unit: 'µg/m³',
      safeThreshold: 40,
      description: 'Industrial and refinery emission causing lung spasms.',
      dangerMultiplier: pollutants.so2 == null ? undefined : pollutants.so2 / 40,
    },
  ];

  const getSeverityStyle = (multiplier: number) => {
    if (multiplier <= 1.0) {
      return {
        badge: 'Within WHO Guideline',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        bar: 'bg-emerald-500',
        border: 'border-emerald-500/30',
      };
    } else if (multiplier <= 2.5) {
      return {
        badge: `${multiplier.toFixed(1)}× WHO Limit`,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
        bar: 'bg-amber-500',
        border: 'border-amber-500/30',
      };
    } else if (multiplier <= 5.0) {
      return {
        badge: `${multiplier.toFixed(1)}× WHO Limit`,
        color: 'text-rose-400',
        bg: 'bg-rose-500/10',
        bar: 'bg-rose-500',
        border: 'border-rose-500/30',
      };
    } else {
      return {
        badge: `${multiplier.toFixed(1)}× WHO Limit`,
        color: 'text-fuchsia-400',
        bg: 'bg-fuchsia-500/10',
        bar: 'bg-fuchsia-500',
        border: 'border-fuchsia-500/30',
      };
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Wind className="w-4 h-4 text-cyan-400" />
          Pollutant Breakdown & WHO Thresholds
        </h3>
        <span className="text-xs text-slate-500">WHO 24h Guidelines</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item) => {
          const style = item.dangerMultiplier == null
            ? { badge: 'Unavailable', color: 'text-slate-400', bg: 'bg-slate-800', bar: 'bg-slate-700', border: 'border-slate-700' }
            : getSeverityStyle(item.dangerMultiplier);
          const barWidth = item.dangerMultiplier == null ? 0 : Math.min(100, Math.round((item.dangerMultiplier / 4) * 100));

          return (
            <div
              key={item.key}
              className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-4 transition-all hover:border-slate-700/80 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-medium text-slate-300 truncate">
                    {item.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${style.bg} ${style.color} ${style.border}`}
                  >
                    {style.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-2xl font-extrabold text-white">
                    {item.value == null ? 'Unavailable' : item.value}
                  </span>
                  {item.value != null && <span className="text-xs text-slate-400 font-medium">{item.unit}</span>}
                </div>

                <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">
                  {item.description}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mt-3 pt-2 border-t border-slate-800/60">
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${style.bar}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
