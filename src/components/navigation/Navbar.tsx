
'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Home,
  Menu,
  ShieldCheck,
  Sparkles,
  Sun,
  Wind,
  X,
  Moon,
  MapPin,
  Navigation,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';
import { AqiScale } from '@/types/air-quality';
import { CityPreset, POPULAR_CITIES } from '@/lib/constants/cities';

export type ActiveSection =
  | 'landing'
  | 'overview'
  | 'planner'
  | 'assistant'
  | 'indoor'
  | 'transparency';

export type UqaTheme = 'dark' | 'light';

interface NavbarProps {
  activeSection: ActiveSection;
  onSectionChange: (section: ActiveSection) => void;
  aqiScale: AqiScale;
  onScaleChange: (scale: AqiScale) => void;
  cityName: string;
  onSelectCity?: (city: CityPreset) => void;
  onUseGps?: () => void;
  isGpsLoading?: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  theme: UqaTheme;
  onThemeChange: (theme: UqaTheme) => void;
}

const NAV_ITEMS: {
  id: ActiveSection;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: 'landing', label: 'Home', icon: Home },
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'planner', label: 'Daily Planner', icon: CalendarDays },
  { id: 'assistant', label: 'AI Assistant', icon: Sparkles },
  { id: 'indoor', label: 'Indoor Air', icon: Wind },
  { id: 'transparency', label: 'Methodology & Privacy', icon: ShieldCheck },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSectionChange,
  aqiScale,
  onScaleChange,
  cityName,
  onSelectCity,
  onUseGps,
  isGpsLoading = false,
  isCollapsed,
  onToggleCollapse,
  theme,
  onThemeChange,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileMenuOpen]);

  const selectSection = (section: ActiveSection) => {
    onSectionChange(section);
    setMobileMenuOpen(false);

    if (window.matchMedia('(max-width: 900px)').matches) {
      menuButtonRef.current?.focus();
    }
  };

  return (
    <aside
      className={`uqa-sidebar${isCollapsed ? ' is-collapsed' : ''}`}
      aria-label="Application navigation"
    >
      <div className="uqa-sidebar-head">
        <button
          type="button"
          className="uqa-brand"
          onClick={() => selectSection('landing')}
          aria-label="Urban Quality Assistant — Home"
        >
          <span className="uqa-brand-mark" aria-hidden="true">
            <Wind className="h-5 w-5" />
          </span>

          <span className="uqa-brand-copy">
            <span className="uqa-brand-name">
              Urban Quality <span>Assistant</span>
            </span>

            <span className="uqa-brand-location">
              <Activity
                className="mr-1 inline h-3 w-3 text-emerald-300"
                aria-hidden="true"
              />
              Environmental intelligence
            </span>
          </span>
        </button>

        <button
          type="button"
          className="uqa-collapse-toggle"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleCollapse}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          ref={menuButtonRef}
          type="button"
          className="uqa-menu-toggle"
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="uqa-sidebar-panel"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id="uqa-sidebar-panel"
        className={`uqa-sidebar-panel${mobileMenuOpen ? ' is-open' : ''}`}
      >
        {onSelectCity && (
          <div className="uqa-sidebar-location">
            <label className="uqa-sidebar-label" htmlFor="uqa-nav-location">
              <MapPin className="inline h-3 w-3" aria-hidden="true" />
              Location
            </label>

            <select
              id="uqa-nav-location"
              className="uqa-nav-select"
              value={
                POPULAR_CITIES.some((c) => c.name === cityName)
                  ? cityName
                  : '__custom'
              }
              onChange={(event) => {
                const city = POPULAR_CITIES.find(
                  (c) => c.name === event.target.value
                );

                if (city) {
                  onSelectCity(city);
                  setMobileMenuOpen(false);
                }
              }}
            >
              {!POPULAR_CITIES.some((c) => c.name === cityName) && (
                <option value="__custom" disabled>
                  {cityName}
                </option>
              )}

              {POPULAR_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}, {c.country}
                </option>
              ))}
            </select>

            {onUseGps && (
              <button
                type="button"
                className="uqa-nav-gps"
                onClick={onUseGps}
                disabled={isGpsLoading}
                aria-label="Use my current location"
                title="Use my current location"
              >
                <Navigation
                  className={`h-4 w-4${isGpsLoading ? ' animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="uqa-nav-gps-label">
                  {isGpsLoading ? 'Locating' : 'Use my location'}
                </span>
              </button>
            )}
          </div>
        )}

        <nav className="uqa-sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className="uqa-sidebar-link"
              aria-current={activeSection === id ? 'page' : undefined}
              aria-label={label}
              data-tooltip={isCollapsed ? label : undefined}
              title={isCollapsed ? label : undefined}
              onClick={() => selectSection(id)}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="uqa-sidebar-link-label">{label}</span>
            </button>
          ))}
        </nav>

        <div className="uqa-sidebar-bottom">
          <p className="uqa-sidebar-label">AQI scale</p>

          <div
            className="uqa-scale-switch"
            role="group"
            aria-label="Air quality index standard"
          >
            <button
              type="button"
              aria-label="India NAQI"
              aria-pressed={aqiScale === 'IN_NAQI'}
              onClick={() => onScaleChange('IN_NAQI')}
            >
              <span className="uqa-scale-full-label">India NAQI</span>
              <span className="uqa-scale-short-label" aria-hidden="true">
                IN
              </span>
            </button>

            <button
              type="button"
              aria-label="US EPA AQI"
              aria-pressed={aqiScale === 'US_EPA'}
              onClick={() => onScaleChange('US_EPA')}
            >
              <span className="uqa-scale-full-label">US EPA</span>
              <span className="uqa-scale-short-label" aria-hidden="true">
                US
              </span>
            </button>
          </div>

          <button
            type="button"
            className="uqa-theme-toggle"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={() =>
              onThemeChange(theme === 'dark' ? 'light' : 'dark')
            }
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}

            <span className="uqa-theme-label">
              {theme === 'dark' ? 'Light appearance' : 'Dark appearance'}
            </span>
          </button>

          <p className="uqa-sidebar-note">Atmospheric model estimates</p>
        </div>
      </div>
    </aside>
  );
};