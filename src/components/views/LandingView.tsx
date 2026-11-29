'use client';

import React from 'react';
import { AqiScale, UnifiedAirQualityReport } from '@/types/air-quality';
import { CityPreset } from '@/lib/constants/cities';
import type { ActiveSection } from '@/components/navigation/Navbar';
import { LandingHero } from '@/components/landing/LandingHero';
import { CityAtAGlance } from '@/components/home/CityAtAGlance';
import { OutlookChart } from '@/components/home/OutlookChart';
import { PlannerPreview } from '@/components/home/PlannerPreview';
import { FeatureShowcase } from '@/components/home/FeatureShowcase';
import { CityComparison } from '@/components/home/CityComparison';
import { HowItWorks } from '@/components/home/HowItWorks';
import { getHomeStatus } from '@/lib/home/homeData';

interface LandingViewProps {
  report: UnifiedAirQualityReport;
  aqiScale: AqiScale;
  isLoading: boolean;
  errorMessage: string | null;
  selectedCity: CityPreset;
  onSelectCity: (city: CityPreset) => void;
  onUseGps: () => void;
  isGpsLoading: boolean;
  onNavigate: (section: ActiveSection) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  report, aqiScale, isLoading, errorMessage, selectedCity, onSelectCity, onUseGps, isGpsLoading, onNavigate,
}) => {
  // 'unavailable' covers both API failure and the synthetic demo snapshot: neither is shown as a reading.
  const status = getHomeStatus(report, isLoading);

  return (
    <div className="uqa-landing-page">
      <LandingHero
        report={report}
        status={status}
        aqiScale={aqiScale}
        locationName={selectedCity.name}
        onExploreDashboard={() => onNavigate('overview')}
        onOpenPlanner={() => onNavigate('planner')}
      />
      <CityAtAGlance
        report={report}
        status={status}
        aqiScale={aqiScale}
        selectedCity={selectedCity}
        onSelectCity={onSelectCity}
        onUseGps={onUseGps}
        isGpsLoading={isGpsLoading}
        errorMessage={errorMessage}
      />
      <OutlookChart report={report} status={status} aqiScale={aqiScale} />
      <PlannerPreview report={report} status={status} aqiScale={aqiScale} onOpenPlanner={() => onNavigate('planner')} />
      <FeatureShowcase onNavigate={onNavigate} />
      <CityComparison baseCity={selectedCity} baseReport={report} baseStatus={status} aqiScale={aqiScale} />
      <HowItWorks />
    </div>
  );
};
