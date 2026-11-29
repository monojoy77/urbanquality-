
'use client';

import React from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Compass,
  Sparkles,
  Wind,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';
import type { ActiveSection } from '@/components/navigation/Navbar';

interface FeatureShowcaseProps {
  onNavigate: (section: ActiveSection) => void;
}

interface Feature {
  section: ActiveSection;
  title: string;
  description: string;
  icon: LucideIcon;
}

const FEATURES: Feature[] = [
  {
    section: 'overview',
    title: 'Air Quality Explorer',
    description:
      'Inspect AQI, particulates, weather and data provenance for a location.',
    icon: Compass,
  },
  {
    section: 'assistant',
    title: 'AI Environmental Assistant',
    description:
      'Ask questions grounded in the values currently loaded for your location.',
    icon: Sparkles,
  },
  {
    section: 'planner',
    title: 'Daily Action Planner',
    description:
      'Turn the hourly model forecast into a day plan for different needs.',
    icon: CalendarDays,
  },
  {
    section: 'indoor',
    title: 'Indoor Air Optimizer',
    description:
      'Compare outdoor conditions with ventilation and purifier decisions.',
    icon: Wind,
  },
];

export const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({
  onNavigate,
}) => (
  <section
    id="uqa-home-features"
    className="uqa-home-section"
    aria-labelledby="uqa-features-title"
  >
    <div className="uqa-section-heading">
      <div>
        <p className="uqa-eyebrow uqa-eyebrow-quiet">
          <span aria-hidden="true" /> Explore
        </p>
        <h2 id="uqa-features-title">Where to go next</h2>
      </div>
    </div>

    <ul className="uqa-showcase-grid">
      {FEATURES.map(({ section, title, description, icon: Icon }) => (
        <li key={section}>
          <button
            type="button"
            className="uqa-showcase-card"
            onClick={() => onNavigate(section)}
            aria-label={`${title}: ${description}`}
          >
            <span className="uqa-feature-icon">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>

            <span className="uqa-showcase-copy">
              <strong>{title}</strong>
              <span>{description}</span>
            </span>

            <ArrowUpRight
              className="uqa-showcase-arrow h-4 w-4"
              aria-hidden="true"
            />
          </button>
        </li>
      ))}
    </ul>
  </section>
);
