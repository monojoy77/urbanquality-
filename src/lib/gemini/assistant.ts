import { GoogleGenerativeAI } from '@google/generative-ai';
import { UnifiedAirQualityReport } from '@/types/air-quality';
import { DailyActionPlan, UserPersona, ActionPlanItem } from '@/types/user';

const apiKey = process.env.GEMINI_API_KEY || '';

export async function generateDailyActionPlan(
  report: UnifiedAirQualityReport,
  persona: UserPersona
): Promise<DailyActionPlan> {
  const personaLabels: Record<UserPersona, string> = {
    general: 'General Public (Adult)',
    kids_family: 'Parents with Young Children & Infants',
    asthmatic: 'Individuals with Asthma or Chronic Lung Conditions',
    elderly: 'Senior Citizens & Cardiovascular Patients',
    athlete: 'Athletes, Outdoor Runners & Cyclists',
  };

  const personaContext = personaLabels[persona] || personaLabels.general;

  // If no Gemini API key is configured, generate a deterministic, medically-grounded plan
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return generateRuleBasedActionPlan(report, persona, personaContext);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.8-flash' });

    const prompt = `
You are the Urban Quality Assistant AI, a specialized urban environmental health reasoning engine.
You are given the following atmospheric model estimates for ${report.city}:
- Indian NAQI: ${report.aqiIndian.aqi} (${report.aqiIndian.label})
- US EPA AQI: ${report.aqiUs.aqi} (${report.aqiUs.label})
- PM2.5: ${report.pollutants.pm2_5} µg/m³
- PM10: ${report.pollutants.pm10} µg/m³
- Temperature: ${report.weather.temperature}°C
- Wind Speed: ${report.weather.windSpeed} km/h
- Thermal Inversion Present: ${report.inversionRisk.hasInversion ? 'Yes - ' + report.inversionRisk.reason : 'No'}
- Available local-time hourly model forecast (time, Indian AQI, PM2.5, PM10): ${JSON.stringify(report.forecast24h.map((point) => ({ time: point.time, aqi: point.aqi, pm2_5: point.pm2_5, pm10: point.pm10 })))}
- User Persona: ${personaContext}

Provide a personalized, grounded 24-hour daily action plan.
Critical rule: Do NOT use absolute health guarantees like "safe for all sports" or "safest window". Use qualified language such as "lower relative pollution window" or "period of improved atmospheric dispersion".
Base all times and pollution windows only on the supplied hourly forecast. If it is empty, state that no hourly forecast is available. Do not invent concentrations, periods, or health outcomes.

Return ONLY valid JSON in this exact structure:
{
  "headline": "Short 1-sentence pragmatic recommendation for this persona",
  "overallVerdict": "favorable" | "moderate_risk" | "high_risk" | "severe_emergency",
  "cleanestWindow": "e.g. 1:00 PM - 4:00 PM (Lower relative pollution period)",
  "peakPollutionWindow": "e.g. 6:00 AM - 9:00 AM (Morning stagnation peak)",
  "commuteAdvice": "Specific transit guidance (e.g. vehicle with recirculating AC, wear N95)",
  "indoorActions": ["Action 1", "Action 2", "Action 3"],
  "hourlyHighlights": [
    {
      "time": "06:00 - 09:00",
      "hour": 7,
      "predictedAqi": 350,
      "status": "danger" | "caution" | "safe",
      "title": "Morning Commute Period",
      "recommendation": "Limit outdoor exposure; delay unnecessary outdoor walking",
      "rationale": "Elevated PM2.5 trapped by morning boundary layer and low wind",
      "allowedActivities": ["Indoor stretching", "Enclosed vehicle transit"],
      "restrictedActivities": ["Outdoor endurance jogging", "Stroller walks with infants"]
    },
    {
      "time": "12:00 - 15:00",
      "hour": 13,
      "predictedAqi": 210,
      "status": "caution",
      "title": "Midday Dispersion Window",
      "recommendation": "Favorable relative window for essential outdoor transit",
      "rationale": "Solar warming has elevated boundary layer, dispersing peak particulates",
      "allowedActivities": ["Brief outdoor transit", "Short outdoor errands"],
      "restrictedActivities": ["Heavy aerobic training"]
    },
    {
      "time": "18:00 - 21:00",
      "hour": 19,
      "predictedAqi": 320,
      "status": "danger",
      "title": "Evening Smog Accumulation",
      "recommendation": "Close external windows; operate indoor air purifiers",
      "rationale": "Cooling surface temperatures and vehicular emissions concentrate particulates",
      "allowedActivities": ["Indoor dinner", "Quiet indoor routines"],
      "restrictedActivities": ["Outdoor recreation", "Open-air dining"]
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Clean JSON markdown fences if present
    const cleanedJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedJson);

    return {
      persona,
      city: report.city,
      date: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
      headline: parsed.headline || `Environmental advisory for ${personaContext}`,
      overallVerdict: parsed.overallVerdict || 'high_risk',
      cleanestWindow: parsed.cleanestWindow || 'No forecast window available',
      peakPollutionWindow: parsed.peakPollutionWindow || 'No forecast window available',
      hourlySchedule: parsed.hourlyHighlights || [],
      indoorActions: parsed.indoorActions || ['Run HEPA purifier', 'Seal drafty windows'],
      commuteAdvice: parsed.commuteAdvice || 'Keep vehicle windows closed with recirculating AC.',
    disclaimer: 'Urban Quality Assistant provides general information based on atmospheric model estimates. It is not medical advice.',
    };
  } catch (error) {
    console.error('Gemini API call failed, using rule-based plan:', error);
    return generateRuleBasedActionPlan(report, persona, personaContext);
  }
}

/**
 * Deterministic fallback action plan when Gemini API key is missing or offline
 */
function generateRuleBasedActionPlan(
  report: UnifiedAirQualityReport,
  persona: UserPersona,
  personaContext: string
): DailyActionPlan {
  const isSevere = report.aqiIndian.aqi > 300 || report.pollutants.pm2_5 > 150;
  const isModerate = report.aqiIndian.aqi > 100;
  const orderedForecast = [...report.forecast24h].sort((a, b) => a.aqi - b.aqi);
  const lowerPoint = orderedForecast[0];
  const peakPoint = orderedForecast[orderedForecast.length - 1];
  const schedule: ActionPlanItem[] = report.forecast24h.map((point) => ({
    time: point.time,
    hour: point.hour,
    predictedAqi: point.aqi,
    status: point.aqi > 150 ? 'danger' : point.aqi > 100 ? 'caution' : 'safe',
    title: `Model forecast at ${point.time}`,
    recommendation: 'Use this as a relative planning signal; conditions and individual responses vary.',
    rationale: `Open-Meteo model forecast for PM2.5 ${point.pm2_5} µg/m³ and PM10 ${point.pm10} µg/m³.`,
    allowedActivities: [],
    restrictedActivities: [],
  }));

  return {
    persona,
    city: report.city,
    date: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
    headline: isSevere
      ? `Elevated particulate model estimate for ${personaContext}; consider reducing strenuous outdoor exposure.`
      : `Current air quality assessment for ${personaContext}; use the hourly model outlook to compare periods.`,
    overallVerdict: isSevere ? 'high_risk' : isModerate ? 'moderate_risk' : 'favorable',
    cleanestWindow: lowerPoint ? `${lowerPoint.time} (lowest AQI point in the available model forecast; not a safety guarantee)` : 'No hourly forecast available',
    peakPollutionWindow: peakPoint ? `${peakPoint.time} (highest AQI point in the available model forecast)` : 'No hourly forecast available',
    hourlySchedule: schedule,
    indoorActions: [
      'Operate bedroom air purifier at least 1 hour before sleeping.',
      'Avoid indoor burning of incense, mosquito coils, or unvented frying.',
      'Wipe surfaces with a damp cloth instead of dry sweeping to trap settled dust.',
    ],
    commuteAdvice: 'Set automobile air conditioning to internal recirculation mode.',
    disclaimer: 'Urban Quality Assistant provides general information based on atmospheric model estimates. It is not medical advice.',
  };
}

export async function askGeminiAssistant(
  question: string,
  report: UnifiedAirQualityReport,
  persona: UserPersona
): Promise<{ answer: string; citations: { metric: string; value: string | number }[] }> {
  const citations = [
    { metric: 'PM2.5', value: `${report.pollutants.pm2_5} µg/m³` },
    { metric: 'Indian NAQI', value: `${report.aqiIndian.aqi} (${report.aqiIndian.label})` },
    { metric: 'Wind Speed', value: `${report.weather.windSpeed} km/h` },
    { metric: 'Inversion', value: report.inversionRisk.hasInversion ? 'Active' : 'Inactive' },
  ];

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return {
      answer: `Based on atmospheric model estimates for **${report.city}**, current PM2.5 is **${report.pollutants.pm2_5} µg/m³** with an Indian NAQI of **${report.aqiIndian.aqi}** (${report.aqiIndian.label}). 

Because wind speeds are currently low (**${report.weather.windSpeed} km/h**), atmospheric dispersion is sluggish. ${
        report.inversionRisk.hasInversion
          ? 'A morning thermal inversion is active, concentrating fine particulates near breathing height.'
          : 'Air is slowly circulating, but caution is still recommended.'
      }

**Recommendation for ${persona.replace('_', ' ')}:**
- Keep windows closed during early morning and late evening.
- If outdoor travel is unavoidable, wear a snug-fitting N95/FFP2 respirator.
- Run an indoor HEPA purifier to reduce indoor fine particulate infiltration.

*(Note: Urban Quality Assistant provides environmental intelligence and does not substitute medical diagnosis.)*`,
      citations,
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are the Urban Quality Assistant AI.
Answer the citizen's question strictly grounded in these verified environmental measurements for ${report.city}:
- Indian NAQI: ${report.aqiIndian.aqi} (${report.aqiIndian.label})
- US EPA AQI: ${report.aqiUs.aqi} (${report.aqiUs.label})
- PM2.5: ${report.pollutants.pm2_5} µg/m³
- PM10: ${report.pollutants.pm10} µg/m³
- Temperature: ${report.weather.temperature}°C, Humidity: ${report.weather.relativeHumidity}%
- Wind: ${report.weather.windSpeed} km/h, Direction: ${report.weather.windDirection}°
- Inversion: ${report.inversionRisk.hasInversion ? 'Yes - ' + report.inversionRisk.reason : 'No'}
- User Persona: ${persona}

User's Question: "${question}"

Instructions:
1. Speak in friendly, clear, empowering language suitable for families and citizens.
2. Explicitly cite the actual numbers (e.g. "Because current PM2.5 is 142 µg/m³...").
3. Do not invent unmeasured chemical toxins or alternate AQI figures.
4. Conclude with practical, actionable indoor/outdoor advice.
5. End with a 1-line health disclaimer.
`;

    const res = await model.generateContent(prompt);
    return {
      answer: res.response.text(),
      citations,
    };
  } catch (err) {
    console.error('Gemini assistant query failed:', err);
    return {
      answer: `Current PM2.5 in **${report.city}** is **${report.pollutants.pm2_5} µg/m³** (AQI: ${report.aqiIndian.aqi}). It is advisable to minimize outdoor exertion and protect sensitive family members with indoor air filtration.`,
      citations,
    };
  }
}
