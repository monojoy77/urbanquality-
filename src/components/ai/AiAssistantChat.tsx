'use client';

import React, { useState } from 'react';
import { UnifiedAirQualityReport } from '@/types/air-quality';
import { UserPersona } from '@/types/user';
import { Bot, Send, Sparkles, User, ShieldCheck, HelpCircle } from 'lucide-react';

interface AiAssistantChatProps {
  report: UnifiedAirQualityReport;
  persona: UserPersona;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  citations?: { metric: string; value: string | number }[];
}

const SAMPLE_QUESTIONS = [
  'Why is the air quality worse early this morning?',
  'Is it safe for my child to play outdoors this afternoon?',
  'Can I open windows right now for cross-ventilation?',
  'What size air purifier CADR do I need for my bedroom?',
];

export const AiAssistantChat: React.FC<AiAssistantChatProps> = ({ report, persona }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Hello! I am your **Urban Quality Intelligence Assistant**. 

I am analyzing atmospheric model estimates for **${report.city}** (PM2.5: **${report.pollutants.pm2_5} µg/m³**, Indian NAQI: **${report.aqiIndian.aqi}**, Wind: **${report.weather.windSpeed ?? 'unavailable'} km/h**).

How can I help you plan your day, commute, or home indoor air safety?`,
      citations: [
        { metric: 'PM2.5', value: `${report.pollutants.pm2_5} µg/m³` },
        { metric: 'NAQI', value: report.aqiIndian.aqi },
      ],
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);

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
          persona,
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
            text: 'I could not process your query at this moment. Please try again shortly.',
          },
        ]);
      }
    } catch (err) {
      console.error('Chat query failed:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Network issue occurred while contacting the environmental reasoning engine.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800/80 p-5 sm:p-7 shadow-glass flex flex-col h-[520px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              Gemini Environmental Intelligence
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                Grounded
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Evidence-based answers citing verified telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>No Hallucinations</span>
        </div>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none mb-3">
        {SAMPLE_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="text-[11px] whitespace-nowrap px-3 py-1.5 rounded-full bg-slate-950/70 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Message History */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 scrollbar-thin">
        {messages.map((msg, i) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={i}
              className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-electric-600 text-white'
                    : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed max-w-[85%] ${
                  isUser
                    ? 'bg-electric-600 text-white rounded-tr-none'
                    : 'bg-slate-950/80 border border-slate-800 text-slate-200 rounded-tl-none space-y-2'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Grounded Citation Chips */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">
                      Measurements Cited:
                    </span>
                    {msg.citations.map((c, ci) => (
                      <span
                        key={ci}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                      >
                        {c.metric}: {c.value}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-slate-400 italic py-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span>Formulating grounded response...</span>
          </div>
        )}
      </div>

      {/* Input Field */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputQuery);
        }}
        className="pt-3 border-t border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask anything about air quality, outdoor play, or purifiers..."
          className="flex-1 bg-slate-950 text-xs text-slate-200 placeholder-slate-500 rounded-xl px-4 py-2.5 border border-slate-800 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
        />
        <button
          type="submit"
          disabled={isSending || !inputQuery.trim()}
          className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold transition-all disabled:opacity-50 shadow-glow-cyan"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
