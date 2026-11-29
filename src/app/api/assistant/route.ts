import { NextRequest, NextResponse } from 'next/server';
import { generateDailyActionPlan, askGeminiAssistant } from '@/lib/gemini/assistant';
import { UserPersona } from '@/types/user';
import { UnifiedAirQualityReport } from '@/types/air-quality';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, report, persona, question } = body as {
      action: 'plan' | 'ask';
      report: UnifiedAirQualityReport;
      persona: UserPersona;
      question?: string;
    };

    if (!report || !persona) {
      return NextResponse.json(
        { error: 'Missing report data or user persona' },
        { status: 400 }
      );
    }

    if (action === 'ask') {
      if (!question) {
        return NextResponse.json({ error: 'Missing question string' }, { status: 400 });
      }
      const response = await askGeminiAssistant(question, report, persona);
      return NextResponse.json(response);
    }

    // Default action: generate daily action plan
    const plan = await generateDailyActionPlan(report, persona);
    return NextResponse.json(plan);
  } catch (error) {
    console.error('API route error in /api/assistant:', error);
    return NextResponse.json(
      { error: 'Internal AI generation failure' },
      { status: 500 }
    );
  }
}
