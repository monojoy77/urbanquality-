'use client';

import React, { useState, useEffect } from 'react';
import { UserPersona, DailyActionPlan, PersonaMetadata } from '@/types/user';
import { UnifiedAirQualityReport } from '@/types/air-quality';
import {
  Calendar,
  Sparkles,
  Users,
  Baby,
  HeartPulse,
  UserCheck,
  Flame,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Shield,
  Loader2,
} from 'lucide-react';

interface ActionPlannerViewProps {
  report: UnifiedAirQualityReport;
}

const PERSONAS: PersonaMetadata[] = [
  {
    id: 'kids_family',
    title: 'Kids & Family',
    subtitle: 'Children & Infants',
    icon: 'Baby',
    description: 'Developing lung tissue; higher respiratory rates per kg of body mass.',
    vulnerabilityFactor: 'Severe',
  },
  {
    id: 'asthmatic',
    title: 'Asthma & Lung',
    subtitle: 'Respiratory Sensitivity',
    icon: 'HeartPulse',
    description: 'Hyper-reactive airways susceptible to bronchospasm from PM2.5 and ozone.',
    vulnerabilityFactor: 'Critical',
  },
  {
    id: 'elderly',
    title: 'Senior Citizens',
    subtitle: 'Cardiovascular Risk',
    icon: 'UserCheck',
    description: 'Heightened vulnerability to cardiovascular strain and stroke.',
    vulnerabilityFactor: 'High',
  },
  {
    id: 'athlete',
    title: 'Runners & Athletes',
    subtitle: 'Outdoor Exertion',
    icon: 'Flame',
    description: 'Heavy mouth-breathing bypasses nasal filtering, inhaling 10× particulate volume.',
    vulnerabilityFactor: 'High',
  },
  {
    id: 'general',
    title: 'General Adult',
    subtitle: 'Standard Commuter',
    icon: 'Users',
    description: 'Standard baseline tolerance for daily office and outdoor commuting.',
    vulnerabilityFactor: 'Standard',
  },
];

export const ActionPlannerView: React.FC<ActionPlannerViewProps> = ({ report }) => {
  const [activePersona, setActivePersona] = useState<UserPersona>('kids_family');
  const [plan, setPlan] = useState<DailyActionPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function loadPlan() {
      setIsLoading(true);
      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'plan',
            report,
            persona: activePersona,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setPlan(data);
        }
      } catch (err) {
        console.error('Failed to load action plan:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadPlan();
  }, [activePersona, report]);

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800/80 p-5 sm:p-7 shadow-glass space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Personalized 24-Hour Pollution Action Planner
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Grounded AI timetable tailored to vulnerable family members and daily schedules
          </p>
        </div>

        {plan && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>{plan.date}</span>
          </div>
        )}
      </div>

      {/* Persona Selector Tabs */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
          Select Citizen / Family Profile:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {PERSONAS.map((p) => {
            const isSelected = p.id === activePersona;
            return (
              <button
                key={p.id}
                onClick={() => setActivePersona(p.id)}
                className={`p-3 rounded-2xl text-left transition-all border flex flex-col justify-between ${
                  isSelected
                    ? 'bg-cyan-500/15 border-cyan-500/50 shadow-glow-cyan'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{p.title}</span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                        p.vulnerabilityFactor === 'Critical'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          : p.vulnerabilityFactor === 'Severe'
                          ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                          : p.vulnerabilityFactor === 'High'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {p.vulnerabilityFactor}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{p.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-xs">Generating grounded 24-hour action schedule with Gemini...</p>
        </div>
      ) : plan ? (
        <div className="space-y-6">
          {/* Key Windows Highlight Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Cleanest Daily Window (Solar Mixing)
                </span>
                <p className="text-sm font-bold text-white mt-0.5">{plan.cleanestWindow}</p>
                <p className="text-xs text-slate-300 mt-1">
                  Optimal timeframe for outdoor transit, errands, or cross-ventilation.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  Peak Pollution Window (Inversion Risk)
                </span>
                <p className="text-sm font-bold text-white mt-0.5">{plan.peakPollutionWindow}</p>
                <p className="text-xs text-slate-300 mt-1">
                  Strictly avoid outdoor exercise; seal windows and run indoor air purifiers.
                </p>
              </div>
            </div>
          </div>

          {/* Hourly Action Timetable */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Hour-by-Hour Activity Recommendations:
            </h4>

            <div className="space-y-3">
              {plan.hourlySchedule.map((item, index) => {
                const isDanger = item.status === 'danger';
                const isCaution = item.status === 'caution';

                return (
                  <div
                    key={index}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDanger
                        ? 'bg-rose-950/20 border-rose-500/30'
                        : isCaution
                        ? 'bg-amber-950/20 border-amber-500/30'
                        : 'bg-emerald-950/20 border-emerald-500/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-white font-mono">
                          {item.time}
                        </span>
                        <h5 className="text-sm font-bold text-white">{item.title}</h5>
                      </div>

                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          isDanger
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            : isCaution
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        {item.recommendation}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      {item.rationale}
                    </p>

                    {/* Allowed vs Restricted Pills */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800/60">
                      {item.allowedActivities && item.allowedActivities.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="text-slate-400">Safe:</span>
                          {item.allowedActivities.map((act, i) => (
                            <span
                              key={i}
                              className="text-[11px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-500/20"
                            >
                              {act}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.restrictedActivities && item.restrictedActivities.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span className="text-slate-400">Restrict:</span>
                          {item.restrictedActivities.map((act, i) => (
                            <span
                              key={i}
                              className="text-[11px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md border border-rose-500/20"
                            >
                              {act}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Indoor & Commute Guidance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
              <h5 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-2.5">
                <Shield className="w-3.5 h-3.5" /> Home & Indoor Defense Protocol
              </h5>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {plan.indoorActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-cyan-400">•</span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
              <h5 className="text-xs font-bold uppercase tracking-wider text-electric-400 flex items-center gap-1.5 mb-2.5">
                <Users className="w-3.5 h-3.5" /> Commute & Transit Safeguards
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                {plan.commuteAdvice}
              </p>
              <div className="mt-3 text-[10px] text-slate-500 border-t border-slate-800/80 pt-2 italic">
                {plan.disclaimer}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
