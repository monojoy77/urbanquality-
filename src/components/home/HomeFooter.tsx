'use client';

import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { ActiveSection } from '@/components/navigation/Navbar';

interface HomeFooterProps {
  onNavigate: (section: ActiveSection) => void;
}

export const HomeFooter: React.FC<HomeFooterProps> = ({ onNavigate }) => (
  <footer className="uqa-footer">
    <div className="uqa-footer-grid">
      <div>
        <div className="uqa-footer-brand">Urban Quality Assistant</div>
        <p className="uqa-footer-copy">Environmental information for everyday decisions. General information only, not medical advice.</p>
      </div>
      <nav aria-label="Project information">
        <h2 className="uqa-footer-heading">Project</h2>
        <ul>
          <li><button type="button" className="uqa-footer-link" onClick={() => onNavigate('transparency')}><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Data methodology</button></li>
          <li><button type="button" className="uqa-footer-link" onClick={() => onNavigate('transparency')}>Privacy</button></li>
          <li><button type="button" className="uqa-footer-link" onClick={() => onNavigate('transparency')}>About the project</button></li>
        </ul>
      </nav>
      <div>
        <h2 className="uqa-footer-heading">Environmental sources</h2>
        <ul>
          <li><a className="uqa-footer-link" href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noopener noreferrer">Open-Meteo air quality model <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a></li>
          <li><a className="uqa-footer-link" href="https://openaq.org" target="_blank" rel="noopener noreferrer">OpenAQ station metadata <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a></li>
        </ul>
      </div>
    </div>
  </footer>
);
