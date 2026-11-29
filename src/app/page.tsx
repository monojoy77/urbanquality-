'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar, ActiveSection, UqaTheme } from '@/components/navigation/Navbar';
import { OverviewView } from '@/components/views/OverviewView';
import { LandingView } from '@/components/views/LandingView';
import { DailyPlannerView } from '@/components/views/DailyPlannerView';
import { AiAssistantView } from '@/components/views/AiAssistantView';
import { IndoorAirView } from '@/components/views/IndoorAirView';
import { TransparencyView } from '@/components/views/TransparencyView';
import { UnifiedAirQualityReport, AqiScale } from '@/types/air-quality';
import { CityPreset, POPULAR_CITIES } from '@/lib/constants/cities';
import { DEMO_DELHI_REPORT } from '@/lib/constants/demo-data';
import { HomeFooter } from '@/components/home/HomeFooter';
import { Loader2, AlertCircle } from 'lucide-react';

const NAV_SECTIONS: ActiveSection[] = ['landing', 'overview', 'planner', 'assistant', 'indoor', 'transparency'];

export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('landing');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<UqaTheme>('dark');
  const [selectedCity, setSelectedCity] = useState<CityPreset>(POPULAR_CITIES[0]); // New Delhi default
  const [report, setReport] = useState<UnifiedAirQualityReport>(DEMO_DELHI_REPORT);
  const [aqiScale, setAqiScale] = useState<AqiScale>('IN_NAQI');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isGpsLoading, setIsGpsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Keep the single-page view state aligned with deep links and browser history.
  useEffect(() => {
    const syncSectionFromHash = () => {
      const hashSection = window.location.hash.slice(1);
      // The skip link targets main content without changing the active view.
      if (hashSection === 'main-content') return;
      const section = hashSection as ActiveSection;
      if (NAV_SECTIONS.includes(section)) {
        setActiveSection(section);
        return;
      }

      const nextUrl = `${window.location.pathname}${window.location.search}#landing`;
      window.history.replaceState(window.history.state, '', nextUrl);
      setActiveSection('landing');
    };

    syncSectionFromHash();
    window.addEventListener('popstate', syncSectionFromHash);
    window.addEventListener('hashchange', syncSectionFromHash);
    return () => {
      window.removeEventListener('popstate', syncSectionFromHash);
      window.removeEventListener('hashchange', syncSectionFromHash);
    };
  }, []);

  const handleSectionChange = useCallback((section: ActiveSection) => {
    setActiveSection(section);
    const hash = `#${section}`;
    if (window.location.hash !== hash) {
      window.history.pushState({ ...window.history.state, uqaSection: section }, '', hash);
    }
  }, []);

  // Fetch report whenever selected city changes
  useEffect(() => {
    async function fetchReport() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch(
          `/api/air-quality?lat=${selectedCity.latitude}&lon=${selectedCity.longitude}&city=${encodeURIComponent(
            selectedCity.name
          )}`
        );
        if (res.ok) {
          const data = await res.json();
          setReport(data);
        } else {
          setReport(DEMO_DELHI_REPORT);
          setErrorMessage('Live model data is unavailable. The values shown are a synthetic demonstration snapshot, not current readings for the selected city.');
        }
      } catch (err) {
        console.error('Failed to load air quality report:', err);
        setReport(DEMO_DELHI_REPORT);
        setErrorMessage('Network connection offline. The values shown are a synthetic demonstration snapshot, not current readings for the selected city.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchReport();
  }, [selectedCity]);

  // Handle GPS location trigger
  const handleUseGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setSelectedCity({
          name: 'My GPS Location',
          country: 'Local',
          latitude,
          longitude,
        });
        setIsGpsLoading(false);
      },
      (err) => {
        console.warn('Geolocation permission denied:', err);
        alert('Location access was denied. You can select any city from the list.');
        setIsGpsLoading(false);
      },
      { timeout: 10000 }
    );
  };

  const activeAssessment = aqiScale === 'IN_NAQI' ? report.aqiIndian : report.aqiUs;

  return (
    <div className={`uqa-app-shell${isSidebarCollapsed ? ' is-sidebar-collapsed' : ''}`} data-theme={theme}>
      <a className="uqa-skip-link" href="#main-content">Skip to main content</a>
      {/* 1. Persistent 5-Section Navigation Bar */}
      <Navbar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        aqiScale={aqiScale}
        onScaleChange={setAqiScale}
        cityName={selectedCity.name}
        onSelectCity={setSelectedCity}
        onUseGps={handleUseGps}
        isGpsLoading={isGpsLoading}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
        theme={theme}
        onThemeChange={setTheme}
      />

      {/* 2. Main Content Container */}
      <main id="main-content" className={`uqa-main${activeSection === 'landing' ? ' uqa-main-landing' : ''}`} tabIndex={-1}>
        {/* Network / Fallback Alert Notification */}
        {errorMessage && activeSection !== 'landing' && (
          <div className="uqa-alert" role="status">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Global Loading Overlay */}
        {activeSection === 'landing' ? (
          <LandingView
            report={report}
            aqiScale={aqiScale}
            isLoading={isLoading}
            errorMessage={errorMessage}
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            onUseGps={handleUseGps}
            isGpsLoading={isGpsLoading}
            onNavigate={handleSectionChange}
          />
        ) : isLoading ? (
          <div className="uqa-loading" role="status" aria-live="polite">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium">
              Loading air quality and weather for {selectedCity.name}...
            </p>
          </div>
        ) : (
          <div>
            {/* View 1: Overview & Engine */}
            {activeSection === 'overview' && (
              <OverviewView
                report={report}
                activeAssessment={activeAssessment}
                aqiScale={aqiScale}
                selectedCity={selectedCity}
                onSelectCity={setSelectedCity}
                onUseGps={handleUseGps}
                isLoadingGps={isGpsLoading}
                onNavigateToPlanner={() => handleSectionChange('planner')}
                onNavigateToAssistant={() => handleSectionChange('assistant')}
                onNavigateToTransparency={() => handleSectionChange('transparency')}
              />
            )}

            {/* View 2: Daily Planner */}
            {activeSection === 'planner' && <DailyPlannerView report={report} />}

            {/* View 3: AI Assistant */}
            {activeSection === 'assistant' && <AiAssistantView report={report} />}

            {/* View 4: Indoor Air */}
            {activeSection === 'indoor' && <IndoorAirView report={report} />}

            {/* View 5: About & Data Transparency */}
            {activeSection === 'transparency' && <TransparencyView />}
          </div>
        )}
      </main>

      {/* 3. Global Footer */}
      <HomeFooter onNavigate={handleSectionChange} />
    </div>
  );
}
