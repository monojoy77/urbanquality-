'use client';

import React from 'react';
import { DataSourceInfo } from '@/types/air-quality';
import { Database, CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface ProvenanceBadgeProps {
  dataSource: DataSourceInfo;
  onOpenTransparency: () => void;
}

export const ProvenanceBadge: React.FC<ProvenanceBadgeProps> = ({
  dataSource,
  onOpenTransparency,
}) => {
  const isGround = dataSource.origin === 'live_sensor';
  const isDemo = dataSource.origin === 'demo_snapshot';

  return (
    <div
      onClick={onOpenTransparency}
      className="cursor-pointer group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all text-xs"
    >
      <div className="flex items-center gap-2">
        <div
          className={`w-2.5 h-2.5 rounded-full animate-pulse ${
            isGround ? 'bg-emerald-400' : isDemo ? 'bg-amber-400' : 'bg-cyan-400'
          }`}
        />
        <span className="font-semibold text-slate-200">
          {isGround ? 'Physical Ground Station' : isDemo ? 'Synthetic Demo Snapshot' : 'Atmospheric Model Estimate'}
        </span>
        <span className="text-slate-500">|</span>
        <span className="text-slate-400 truncate max-w-xs sm:max-w-md">
          {dataSource.stationName || dataSource.provider}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-cyan-400 group-hover:text-cyan-300 font-medium">
        <span>Verify Provenance</span>
        <Info className="w-3.5 h-3.5" />
      </div>
    </div>
  );
};
