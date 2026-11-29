'use client';

import React, { useState } from 'react';
import { UnifiedAirQualityReport } from '@/types/air-quality';
import { UserPersona } from '@/types/user';
import {
  Bot,
  Send,
  Sparkles,
  User,
  ShieldCheck,
  Activity,
  Layers,
  Wind,
  CloudFog,
} from 'lucide-react';

interface AiAssistantViewProps {
  report: UnifiedAirQualityReport;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  citations?: { metric: string; value: string | number }[];
}

const TOPIC_QUESTIONS = [
  {
    category: 'Diurnal Smog',
    question: 'Why is air pollution worse early in the morning compared to afternoon?',
  },
  {
    category: 'Children & Family',
    question: 'Is it favorable for young children to play outdoor sports today?',
  },
  {
    category: 'Indoor Defense',
    question: 'Can I open my balcony windows right now for cross-ventilation?',
  },
  {
    category: 'Air Purifier Sizing',
    question: 'What Clean Air Delivery Rate (CADR) do I need for my bedroom?',
  },
  {
    category: 'Commute Safety',
    question: 'What is the recommended transit protocol during high PM2.5 hours?',
  },
];

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({ report }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Welcome to the **Urban Environmental Intelligence Workspace** for **${report.city}**.

I am grounded in live atmospheric telemetry:
• **PM2.5 Concentration:** ${report.pollutants.pm2_5} µg/m³
• **Indian NAQI:** ${report.aqiIndian.aqi} (${report.aqiIndian.label})
• **US EPA AQI:** ${report.aqiUs.aqi} (${report.aqiUs.label})
• **Wind Speed & Vector:** ${report.weather.windSpeed} km/h (${report.weather.windDirection}°)
• **Thermal Inversion:** ${report.inversionRisk.hasInversion ? 'Active (' + report.inversionRisk.reason + ')' : 'Normal dispersion'}

How can I help you plan outdoor transit, assess respiratory risks, or evaluate indoor filtration?`,
      citations: [
        { metric: 'PM2.5', value: `${report.pollutants.pm2_5} µg/m³` },
        { metric: 'Indian NAQI', value: report.aqiIndian.aqi },
        { metric: 'Wind Speed', value: `${report.weather.windSpeed} km/h` },
      ],
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<UserPersona>('kids_family');

  const handleSend = async (questionText: string) => {
    if (!questionText.trim()) return;

    const userMessage: Message = { role: 'user', text: questionText.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsSending(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask',
          report,
          persona: selectedPersona,
          question: questionText.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.answer,
            citations: data.citations,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: 'I could not retrieve an answer at this time. Please try again shortly.',
          },
        ]);
      }
    } catch (err) {
      console.error('Chat request failed:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Network issue contacting the reasoning engine.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto">
      {/* 1. Header & Live Grounded Telemetry Bar */}
      <div className="p-6 rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 text-cyan-400 text-xs font-semibold border border-navy-border mb-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Grounded Environmental AI Engine</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              AI Environmental Assistant Workspace
            </h2>
          </div>

          {/* Active Context Chips */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-text-secondary">Target Persona:</span>
            <select
              value={selectedPersona}
              onChange={(e) => setSelectedPersona(e.target.value as UserPersona)}
              className="bg-navy-900 text-text-primary border border-navy-border rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-cyan-400"
            >
              <option value="kids_family">Kids & Family</option>
              <option value="asthmatic">Asthma & Lung</option>
              <option value="elderly">Senior Citizens</option>
              <option value="athlete">Runners & Athletes</option>
              <option value="general">General Adult</option>
            </select>
          </div>
        </div>

        {/* Telemetry Strip Locked to Ground Truth */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-navy-border">
          <div className="p-2.5 rounded-xl bg-navy-900 border border-navy-border flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-[10px] text-text-faint block leading-none">PM2.5 Live</span>
              <span className="text-xs font-bold text-text-primary font-mono mt-0.5 block">
                {report.pollutants.pm2_5} µg/m³
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-navy-900 border border-navy-border flex items-center gap-2">
            <Layers className="w-4 h-4 text-electric-400 shrink-0" />
            <div>
              <span className="text-[10px] text-text-faint block leading-none">India NAQI</span>
              <span className="text-xs font-bold text-text-primary font-mono mt-0.5 block">
                {report.aqiIndian.aqi} ({report.aqiIndian.label})
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-navy-900 border border-navy-border flex items-center gap-2">
            <Wind className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-[10px] text-text-faint block leading-none">Wind Speed</span>
              <span className="text-xs font-bold text-text-primary font-mono mt-0.5 block">
                {report.weather.windSpeed ?? 'Unavailable'}{report.weather.windSpeed != null ? ' km/h' : ''}
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-navy-900 border border-navy-border flex items-center gap-2">
            <CloudFog className="w-4 h-4 text-purple-400 shrink-0" />
            <div>
              <span className="text-[10px] text-text-faint block leading-none">Boundary Layer</span>
              <span className="text-xs font-bold text-text-primary font-mono mt-0.5 block">
                {report.inversionRisk.hasInversion ? 'Inversion Active' : 'Normal Mixing'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Suggested Prompt Bubbles */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-text-faint block">
          Suggested Inquiries:
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {TOPIC_QUESTIONS.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(item.question)}
              className="text-xs whitespace-nowrap px-3.5 py-2 rounded-xl bg-navy-850 border border-navy-border text-text-secondary hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-navy-800 transition-all flex items-center gap-2"
            >
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-navy-900 text-cyan-300 font-semibold">
                {item.category}
              </span>
              <span>{item.question}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Dedicated Full-Width Conversation Container */}
      <div className="rounded-3xl bg-navy-850 border border-navy-border shadow-futuristic-card p-5 sm:p-7 flex flex-col h-[580px]">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
          {messages.map((msg, i) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={i}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser
                      ? 'bg-electric-600 text-white'
                      : 'bg-navy-900 text-cyan-400 border border-cyan-400/30'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed max-w-[85%] ${
                    isUser
                      ? 'bg-electric-600 text-white font-medium rounded-tr-none'
                      : 'bg-navy-900 border border-navy-border text-text-primary rounded-tl-none space-y-3'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.text}</div>

                  {/* Grounded Citation Chips */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-2 border-t border-navy-border flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] text-text-faint font-semibold uppercase tracking-wider">
                        Telemetry Cited:
                      </span>
                      {msg.citations.map((c, ci) => (
                        <span
                          key={ci}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-navy-950 text-cyan-300 border border-navy-border"
                        >
                          {c.metric}: <strong>{c.value}</strong>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-text-secondary italic py-2">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
              <span>Analyzing local atmospheric vectors with Gemini...</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputQuery);
          }}
          className="pt-4 border-t border-navy-border flex items-center gap-2.5"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask anything about air quality, outdoor play, or purifiers..."
            className="flex-1 bg-navy-950 text-xs sm:text-sm text-text-primary placeholder-text-faint rounded-xl px-4 py-3 border border-navy-border focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 transition-all"
          />
          <button
            type="submit"
            disabled={isSending || !inputQuery.trim()}
            className="px-5 py-3 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-bold text-xs transition-all disabled:opacity-40 shadow-blue-glow flex items-center gap-1.5 shrink-0"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
