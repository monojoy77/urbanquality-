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
  Info,
} from 'lucide-react';

interface DailyPlannerViewProps {
  report: UnifiedAirQualityReport;
}

const PERSONAS: PersonaMetadata[] = [
  {
    id: 'kids_family',
    title: 'Kids & Family',
    subtitle: 'Children & Infants',
    icon: 'Baby',
    description: 'Higher respiratory frequency per kg of body weight; developing alveoli.',
    vulnerabilityFactor: 'Severe',
  },
  {
    id: 'asthmatic',
    title: 'Asthma & Lung',
    subtitle: 'Respiratory Sensitivity',
    icon: 'HeartPulse',
    description: 'Hyper-reactive airways susceptible to fine particle bronchospasm.',
    vulnerabilityFactor: 'Critical',
  },
  {
    id: 'elderly',
    title: 'Senior Citizens',
    subtitle: 'Cardiovascular Risk',
    icon: 'UserCheck',
    description: 'Increased susceptibility to vascular inflammation and systemic stress.',
    vulnerabilityFactor: 'High',
  },
  {
    id: 'athlete',
    title: 'Runners & Athletes',
    subtitle: 'High Minute-Ventilation',
    icon: 'Flame',
    description: 'Oral respiration bypasses nasal cilia, drawing particulates deep into lungs.',
    vulnerabilityFactor: 'High',
  },
  {
    id: 'general',
    title: 'General Adult',
    subtitle: 'Urban Commuter',
    icon: 'Users',
    description: 'Standard baseline tolerance for daily office, transit, and errands.',
    vulnerabilityFactor: 'Standard',
  },
];

export const DailyPlannerView: React.FC<DailyPlannerViewProps> = ({ report }) => {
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
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto">
      {/* 1. Header Banner */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 text-cyan-400 text-xs font-semibold border border-navy-border mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Personalized Daily Action Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
            24-Hour Pollution Action Planner
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl leading-relaxed">
            Translates live atmospheric readings for <strong>{report.city}</strong> into structured schedule guidance tailored to vulnerable family members.
          </p>
        </div>

        {plan && (
          <div className="px-3.5 py-2 rounded-2xl bg-navy-900 border border-navy-border flex items-center gap-2 text-xs text-cyan-300 shrink-0 font-mono">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <span>{plan.date}</span>
          </div>
        )}
      </div>

      {/* 2. Persona Profile Selector */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold uppercase tracking-wider text-text-faint block">
          Select Vulnerability Profile:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {PERSONAS.map((p) => {
            const isSelected = p.id === activePersona;
            return (
              <button
                key={p.id}
                onClick={() => setActivePersona(p.id)}
                className={`p-3.5 rounded-2xl text-left transition-all border flex flex-col justify-between ${
                  isSelected
                    ? 'bg-navy-800 border-cyan-400 shadow-futuristic-glow'
                    : 'bg-navy-850 border-navy-border hover:border-navy-border-light hover:bg-navy-800/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-text-primary">{p.title}</span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                        p.vulnerabilityFactor === 'Critical'
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                          : p.vulnerabilityFactor === 'Severe'
                          ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                          : p.vulnerabilityFactor === 'High'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : 'bg-navy-900 text-text-faint border-navy-border'
                      }`}
                    >
                      {p.vulnerabilityFactor}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-secondary line-clamp-2">{p.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Main Schedule & Timetable Content */}
      {isLoading ? (
        <div className="p-16 rounded-3xl bg-navy-850 border border-navy-border flex flex-col items-center justify-center gap-3 text-text-secondary">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-sm font-medium">Formulating grounded 24-hour action schedule...</p>
        </div>
      ) : plan ? (
        <div className="space-y-6">
          {/* Key Atmospheric Windows */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-navy-850 border border-cyan-500/40 shadow-futuristic-card flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 shrink-0 border border-cyan-500/30">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Lower Relative Pollution Window (Solar Mixing)
                </span>
                <p className="text-base font-bold text-text-primary mt-0.5">{plan.cleanestWindow}</p>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  Solar heating promotes boundary layer growth, lowering ground-level particle concentrations.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-navy-850 border border-rose-500/30 shadow-futuristic-card flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 shrink-0 border border-rose-500/30">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  Stagnant Boundary Layer Window (Inversion Peak)
                </span>
                <p className="text-base font-bold text-text-primary mt-0.5">{plan.peakPollutionWindow}</p>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  Surface radiative cooling traps local traffic and biomass emissions near breathing height.
                </p>
              </div>
            </div>
          </div>

          {/* Vertical Timeline Schedule */}
          <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              Structured Daily Timetable & Evidence
            </h3>

            <div className="space-y-4">
              {plan.hourlySchedule.map((item, index) => {
                const isDanger = item.status === 'danger';
                const isCaution = item.status === 'caution';

                return (
                  <div
                    key={index}
                    className={`p-5 rounded-2xl border transition-all ${
                      isDanger
                        ? 'bg-rose-950/20 border-rose-500/30'
                        : isCaution
                        ? 'bg-amber-950/20 border-amber-500/30'
                        : 'bg-navy-900 border-cyan-500/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold px-3 py-1 rounded-xl bg-navy-950 border border-navy-border text-cyan-300">
                          {item.time}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-text-primary">
                          {item.title}
                        </h4>
                      </div>

                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${
                          isDanger
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                            : isCaution
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                        }`}
                      >
                        {item.recommendation}
                      </span>
                    </div>

                    {/* Scientific Rationale */}
                    <div className="p-3 rounded-xl bg-navy-950/70 border border-navy-border text-xs text-text-secondary leading-relaxed mb-3">
                      <strong className="text-text-primary font-semibold">Supporting Evidence: </strong>
                      {item.rationale}
                    </div>

                    {/* Activities Guidance */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                      {item.allowedActivities && item.allowedActivities.length > 0 && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-text-faint font-medium">Favorable:</span>
                            {item.allowedActivities.map((act, i) => (
                              <span
                                key={i}
                                className="text-[11px] bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded-md border border-cyan-500/20 font-medium"
                              >
                                {act}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {item.restrictedActivities && item.restrictedActivities.length > 0 && (
                        <div className="flex items-start gap-2">
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-text-faint font-medium">Caution / Restrict:</span>
                            {item.restrictedActivities.map((act, i) => (
                              <span
                                key={i}
                                className="text-[11px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md border border-rose-500/20 font-medium"
                              >
                                {act}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Indoor Defense & Commute Suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Shield className="w-4 h-4" /> Home Air Filtration Protocol
              </h4>
              <ul className="space-y-2 text-xs text-text-secondary">
                {plan.indoorActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span className="text-text-primary">{action}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-electric-400 flex items-center gap-1.5">
                <Users className="w-4 h-4" /> Commute & Transit Safeguards
              </h4>
              <p className="text-xs text-text-primary leading-relaxed">
                {plan.commuteAdvice}
              </p>
              <div className="text-[11px] text-text-faint pt-2 border-t border-navy-border flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                <span>Environmental advice does not substitute individual physician guidance.</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
