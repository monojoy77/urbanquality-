import React from 'react';
import { Database, Lightbulb, Waves } from 'lucide-react';

const STAGES = [
  { icon: Database, title: 'Environmental data collection', text: 'For the chosen coordinates, the app requests particulate, pollutant and weather values from the Open-Meteo atmospheric models. Nearby OpenAQ stations may be named for context, but their readings are not used.' },
  { icon: Waves, title: 'Atmospheric analysis', text: 'PM2.5 and PM10 are converted into India NAQI and US EPA AQI, the hourly outlook is prepared, and a stagnation indicator is flagged when calm winds coincide with elevated PM2.5.' },
  { icon: Lightbulb, title: 'Actionable environmental intelligence', text: 'The planner and the Gemini-based assistant turn those values into general guidance. It is informational, based on model estimates, and not medical advice.' },
];

export const HowItWorks: React.FC = () => (
  <section id="uqa-home-how" className="uqa-home-section" aria-labelledby="uqa-how-title">
    <div className="uqa-section-heading">
      <div>
        <p className="uqa-eyebrow uqa-eyebrow-quiet"><span aria-hidden="true" /> Method in brief</p>
        <h2 id="uqa-how-title">How it works</h2>
      </div>
    </div>
    <ol className="uqa-how-steps">
      {STAGES.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="uqa-how-step">
          <span className="uqa-how-number" aria-hidden="true">{i + 1}</span>
          <span className="uqa-feature-icon"><Icon className="h-5 w-5" aria-hidden="true" /></span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  </section>
);
