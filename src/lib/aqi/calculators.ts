import { AqiAssessment, AqiCategory, AqiScale } from '@/types/air-quality';

/**
 * Indian National Air Quality Index (NAQI - CPCB) Breakpoint Standards
 * Ranges:
 * 0 - 50: Good
 * 51 - 100: Satisfactory
 * 101 - 200: Moderate
 * 201 - 300: Poor
 * 301 - 400: Very Poor
 * 401 - 500: Severe
 */
export function calculateIndianNaqi(pm25: number, pm10: number): AqiAssessment {
  // Breakpoint formula: I = [ (I_hi - I_lo)/(B_hi - B_lo) ] * (C - B_lo) + I_lo
  const getPm25SubIndex = (c: number): number => {
    if (c <= 30) return (50 / 30) * c;
    if (c <= 60) return 50 + ((100 - 50) / (60 - 30)) * (c - 30);
    if (c <= 90) return 100 + ((200 - 100) / (90 - 60)) * (c - 60);
    if (c <= 120) return 200 + ((300 - 200) / (120 - 90)) * (c - 90);
    if (c <= 250) return 300 + ((400 - 300) / (250 - 120)) * (c - 120);
    if (c <= 380) return 400 + ((500 - 400) / (380 - 250)) * (c - 250);
    return 500;
  };

  const getPm10SubIndex = (c: number): number => {
    if (c <= 50) return c;
    if (c <= 100) return c;
    if (c <= 250) return 100 + ((200 - 100) / (250 - 100)) * (c - 100);
    if (c <= 350) return 200 + ((300 - 200) / (350 - 250)) * (c - 250);
    if (c <= 430) return 300 + ((400 - 300) / (430 - 350)) * (c - 350);
    if (c <= 500) return 400 + ((500 - 400) / (500 - 430)) * (c - 430);
    return 500;
  };

  const iPm25 = Math.round(getPm25SubIndex(Math.max(0, pm25)));
  const iPm10 = Math.round(getPm10SubIndex(Math.max(0, pm10)));
  
  const aqi = Math.max(iPm25, iPm10);
  const primaryPollutant = iPm25 >= iPm10 ? 'PM2.5' : 'PM10';

  let category: AqiCategory = 'good';
  let label = 'Good';
  let color = '#37D6A0';
  let bgClass = 'bg-[#37D6A0]/10';
  let borderClass = 'border-[#37D6A0]/30';
  let textClass = 'text-[#37D6A0]';
  let summary = 'Air quality poses minimal environmental risk.';
  let advisory = 'Air quality is favorable for outdoor activities relative to higher pollution periods.';

  if (aqi > 400) {
    category = 'hazardous';
    label = 'Severe';
    color = '#d946ef';
    bgClass = 'bg-fuchsia-950/40';
    borderClass = 'border-fuchsia-600/50';
    textClass = 'text-fuchsia-400';
    summary = 'Critical pollution levels affecting healthy individuals.';
    advisory = 'Avoid outdoor exposure. Run HEPA indoor filtration and seal room perimeters.';
  } else if (aqi > 300) {
    category = 'severe';
    label = 'Very Poor';
    color = '#a855f7';
    bgClass = 'bg-purple-950/40';
    borderClass = 'border-purple-600/50';
    textClass = 'text-purple-400';
    summary = 'Respiratory illness risk on prolonged outdoor exposure.';
    advisory = 'Avoid morning walks and prolonged outdoor physical exertion.';
  } else if (aqi > 200) {
    category = 'unhealthy';
    label = 'Poor';
    color = '#f87171';
    bgClass = 'bg-rose-950/40';
    borderClass = 'border-rose-600/50';
    textClass = 'text-rose-400';
    summary = 'Breathing discomfort likely for sensitive groups on prolonged exposure.';
    advisory = 'Sensitive individuals should limit strenuous outdoor exposure and wear N95 masks.';
  } else if (aqi > 100) {
    category = 'poor';
    label = 'Moderate';
    color = '#fb923c';
    bgClass = 'bg-amber-950/40';
    borderClass = 'border-amber-600/40';
    textClass = 'text-amber-400';
    summary = 'Breathing discomfort possible for individuals with lung disease or asthma.';
    advisory = 'Children and elderly should moderate prolonged vigorous outdoor activities.';
  } else if (aqi > 50) {
    category = 'moderate';
    label = 'Satisfactory';
    color = '#83E8C3';
    bgClass = 'bg-[#83E8C3]/10';
    borderClass = 'border-[#83E8C3]/30';
    textClass = 'text-[#83E8C3]';
    summary = 'Minor discomfort potential for highly sensitive individuals.';
    advisory = 'Unusually sensitive individuals should monitor personal comfort during heavy exertion.';
  }

  return {
    aqi,
    scale: 'IN_NAQI',
    category,
    label,
    color,
    bgClass,
    borderClass,
    textClass,
    primaryPollutant,
    summary,
    advisory,
  };
}

/**
 * US EPA AQI Standard calculation based on PM2.5
 */
export function calculateUsAqi(pm25: number): AqiAssessment {
  // EPA's 2024 PM2.5 AQI revision changed Good to 0.0–9.0 µg/m³.
  // Concentrations are truncated to one decimal place before applying breakpoints.
  const c = Math.floor(Math.max(0, pm25) * 10) / 10;
  let aqi = 0;
  let category: AqiCategory = 'good';
  let label = 'Good';
  let color = '#37D6A0';
  let bgClass = 'bg-[#37D6A0]/10';
  let borderClass = 'border-[#37D6A0]/30';
  let textClass = 'text-[#37D6A0]';
  let summary = 'Air quality is satisfactory and poses low relative risk.';
  let advisory = 'Air quality is generally acceptable for outdoor recreation.';

  if (c <= 9.0) {
    aqi = Math.round((50 / 9.0) * c);
  } else if (c <= 35.4) {
    aqi = Math.round(51 + ((100 - 51) / (35.4 - 9.1)) * (c - 9.1));
    category = 'moderate';
    label = 'Moderate';
    color = '#83E8C3';
    bgClass = 'bg-[#83E8C3]/10';
    borderClass = 'border-[#83E8C3]/30';
    textClass = 'text-[#83E8C3]';
    summary = 'Acceptable air quality; minor concern for unusually sensitive individuals.';
    advisory = 'Unusually sensitive people should consider reducing heavy outdoor exertion.';
  } else if (c <= 55.4) {
    aqi = Math.round(101 + ((150 - 101) / (55.4 - 35.5)) * (c - 35.5));
    category = 'poor';
    label = 'Unhealthy for Sensitive Groups';
    color = '#fb923c';
    bgClass = 'bg-orange-950/40';
    borderClass = 'border-orange-600/40';
    textClass = 'text-orange-400';
    summary = 'Members of sensitive groups may experience respiratory symptoms.';
    advisory = 'People with respiratory or cardiac conditions should reduce prolonged exertion.';
  } else if (c <= 150.4) {
    aqi = Math.round(151 + ((200 - 151) / (150.4 - 55.5)) * (c - 55.5));
    category = 'unhealthy';
    label = 'Unhealthy';
    color = '#f87171';
    bgClass = 'bg-rose-950/40';
    borderClass = 'border-rose-600/50';
    textClass = 'text-rose-400';
    summary = 'Broader public may begin to experience environmental irritation.';
    advisory = 'Everyone should reduce prolonged or strenuous outdoor activities.';
  } else if (c <= 250.4) {
    aqi = Math.round(201 + ((300 - 201) / (250.4 - 150.5)) * (c - 150.5));
    category = 'severe';
    label = 'Very Unhealthy';
    color = '#a855f7';
    bgClass = 'bg-purple-950/40';
    borderClass = 'border-purple-600/50';
    textClass = 'text-purple-400';
    summary = 'Health alert: serious risk for general population.';
    advisory = 'Avoid strenuous outdoor activities. Stay indoors with active air filtration.';
  } else {
    aqi = Math.round(301 + ((500 - 301) / (500.4 - 250.5)) * (Math.min(c, 500.4) - 250.5));
    category = 'hazardous';
    label = 'Hazardous';
    color = '#d946ef';
    bgClass = 'bg-fuchsia-950/50';
    borderClass = 'border-fuchsia-600/60';
    textClass = 'text-fuchsia-400';
    summary = 'Health emergency warning: severe atmospheric particulate levels.';
    advisory = 'Remain indoors. Keep windows and external doors closed. Run HEPA air purifiers.';
  }

  return {
    aqi: Math.min(500, aqi),
    scale: 'US_EPA',
    category,
    label,
    color,
    bgClass,
    borderClass,
    textClass,
    primaryPollutant: 'PM2.5',
    summary,
    advisory,
  };
}
