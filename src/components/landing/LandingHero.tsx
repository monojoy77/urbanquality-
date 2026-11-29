'use client';

import React from 'react';
import { ArrowDownRight, ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { AqiScale, UnifiedAirQualityReport } from '@/types/air-quality';
import { HomeStatus, describeOrigin, formatLocalTimestamp, getAssessment, scaleLabel } from '@/lib/home/homeData';

interface LandingHeroProps {
  report: UnifiedAirQualityReport;
  status: HomeStatus;
  aqiScale: AqiScale;
  locationName: string;
  onExploreDashboard: () => void;
  onOpenPlanner: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ report, status, aqiScale, locationName, onExploreDashboard, onOpenPlanner }) => {
  const assessment = getAssessment(report, aqiScale);
  const origin = describeOrigin(report);
  return (
  <section className="uqa-hero" aria-labelledby="uqa-hero-title">
    <div className="uqa-hero-copy">
      <p className="uqa-eyebrow"><span aria-hidden="true" /> Environmental intelligence for city life</p>
      <h1 id="uqa-hero-title">Understand the air around your city.</h1>
      <p className="uqa-hero-description">
        Explore air-quality indices, atmospheric model estimates, and how local conditions change through the day.
      </p>
      <div className="uqa-hero-actions">
        <button type="button" className="uqa-button-primary" onClick={onExploreDashboard}>
          Explore Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" className="uqa-button-secondary" onClick={onOpenPlanner}>
          <CalendarDays className="h-4 w-4" aria-hidden="true" /> Daily Planner
        </button>
      </div>
      <button className="uqa-hero-scroll" type="button" onClick={() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.getElementById('uqa-home-glance')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }}>
        See city at a glance <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <div className="uqa-city-art" role="img" aria-label="Abstract city skyline illustration with layered green atmospheric haze">
      <div className="uqa-city-art-glow" />
      <div className="uqa-city-orbit uqa-city-orbit-one" />
      <div className="uqa-city-orbit uqa-city-orbit-two" />
      <svg className="uqa-city-svg" viewBox="0 0 720 500" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="city-skyline-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9aebcb" stopOpacity=".5" />
            <stop offset="1" stopColor="#42d6a0" stopOpacity=".08" />
          </linearGradient>
          <linearGradient id="city-skyline-front" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#15332a" />
            <stop offset="1" stopColor="#0b1c18" />
          </linearGradient>
          <linearGradient id="city-haze" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#9aebcb" stopOpacity="0" />
            <stop offset=".5" stopColor="#9aebcb" stopOpacity=".34" />
            <stop offset="1" stopColor="#9aebcb" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="515" cy="145" r="85" fill="#42d6a0" opacity=".09" />
        <path d="M0 365 70 315 127 340 198 265 245 307 309 236 361 282 420 208 475 264 530 224 595 279 656 239 720 291V500H0Z" fill="url(#city-skyline-back)" opacity=".55" />
        <path d="M0 382h55v-79h58v45h54V250h72v95h37V292h68v102h42V238h77v108h44V278h66v95h47v-62h68v71h32v138H0Z" fill="url(#city-skyline-front)" stroke="#42d6a0" strokeOpacity=".23" strokeWidth="2" />
        <path d="M271 347v-74h68v74m78-4V238h77v108m110 27v-95h66v95" fill="none" stroke="#9aebcb" strokeOpacity=".46" strokeWidth="2" />
        <path d="M-10 346c100-34 207-29 305 2 117 37 245 39 435-4M-10 386c136-28 251-25 350 8 111 37 240 37 390-1" fill="none" stroke="url(#city-haze)" strokeWidth="16" />
        <path d="M33 415h651" stroke="#42d6a0" strokeOpacity=".45" strokeWidth="2" />
        <path d="M0 433c112-26 228-25 346 1 126 28 247 26 374-2v68H0Z" fill="#42d6a0" opacity=".07" />
        <g fill="#9aebcb" opacity=".56">
          <rect x="72" y="328" width="8" height="14" rx="2" /><rect x="94" y="328" width="8" height="14" rx="2" />
          <rect x="185" y="276" width="9" height="14" rx="2" /><rect x="207" y="276" width="9" height="14" rx="2" />
          <rect x="294" y="309" width="9" height="14" rx="2" /><rect x="317" y="309" width="9" height="14" rx="2" />
          <rect x="443" y="255" width="9" height="14" rx="2" /><rect x="466" y="255" width="9" height="14" rx="2" />
          <rect x="555" y="294" width="9" height="14" rx="2" /><rect x="578" y="294" width="9" height="14" rx="2" />
        </g>
      </svg>
      <div className="uqa-hero-preview" aria-live="polite">
        <p className="uqa-hero-preview-location"><MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {locationName}</p>
        {status === 'ready' ? (
          <>
            <div className="uqa-hero-preview-row">
              <span className="uqa-hero-preview-aqi" style={{ color: assessment.color }}>{assessment.aqi}</span>
              <span><strong>{assessment.label}</strong><small>{scaleLabel(aqiScale)}</small></span>
              <span><strong>{report.pollutants.pm2_5}</strong><small>PM2.5 µg/m³</small></span>
              {report.weather.temperature !== undefined && <span><strong>{report.weather.temperature}°C</strong><small>Temperature</small></span>}
            </div>
            <p className="uqa-hero-preview-source">{origin.long} · {report.dataSource.provider} · {formatLocalTimestamp(report.dataSource.lastUpdated)}</p>
          </>
        ) : (
          <p className="uqa-hero-preview-source">{status === 'loading' ? 'Loading model estimates for this location…' : 'Current model estimates are unavailable. No readings are shown.'}</p>
        )}
      </div>
      <span className="uqa-city-art-caption">Atmospheric city illustration · not a live scene</span>
    </div>
  </section>
  );
};
