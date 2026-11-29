import { UnifiedAirQualityReport } from '@/types/air-quality';

/**
 * Curated realistic snapshot for New Delhi during winter morning inversion
 * Synthetic demonstration snapshot only. Never represents live measurements.
 */
export const DEMO_DELHI_REPORT: UnifiedAirQualityReport = {
  city: 'New Delhi',
  country: 'India',
  coordinates: {
    latitude: 28.6139,
    longitude: 77.2090,
  },
  timestamp: '2024-01-15T08:00:00',
  aqiIndian: {
    aqi: 382,
    scale: 'IN_NAQI',
    category: 'severe',
    label: 'Very Poor',
    color: '#8b5cf6',
    bgClass: 'bg-purple-950/40',
    borderClass: 'border-purple-600/50',
    textClass: 'text-purple-400',
    primaryPollutant: 'PM2.5',
    summary: 'Severe respiratory risk on prolonged exposure.',
    advisory: 'Avoid morning outdoor walks. Run indoor HEPA filters.',
  },
  aqiUs: {
    aqi: 298,
    scale: 'US_EPA',
    category: 'severe',
    label: 'Very Unhealthy',
    color: '#8b5cf6',
    bgClass: 'bg-purple-950/40',
    borderClass: 'border-purple-600/50',
    textClass: 'text-purple-400',
    primaryPollutant: 'PM2.5',
    summary: 'Health alert: serious risk of respiratory irritation for all residents.',
    advisory: 'Remain indoors, keep windows closed, and limit physical exertion.',
  },
  pollutants: {
    pm2_5: 248.5,
    pm10: 385.0,
    no2: 68.2,
    so2: 18.4,
    co: 2.4,
    o3: 32.1,
  },
  weather: {
    temperature: 16.5,
    relativeHumidity: 74,
    windSpeed: 3.2,
    windDirection: 310, // North-West
    surfacePressure: 1016,
    uvIndex: 2,
    weatherCode: 71, // Fog/Haze
  },
  forecast24h: [
    { time: '00:00', hour: 0, aqi: 360, pm2_5: 230, pm10: 360, temperature: 18, windSpeed: 2.8, isNight: true },
    { time: '03:00', hour: 3, aqi: 385, pm2_5: 250, pm10: 390, temperature: 16, windSpeed: 2.1, isNight: true },
    { time: '06:00', hour: 6, aqi: 410, pm2_5: 275, pm10: 420, temperature: 15, windSpeed: 1.8, isNight: true },
    { time: '09:00', hour: 9, aqi: 380, pm2_5: 245, pm10: 380, temperature: 19, windSpeed: 3.5, isNight: false },
    { time: '12:00', hour: 12, aqi: 280, pm2_5: 160, pm10: 270, temperature: 24, windSpeed: 7.2, isNight: false },
    { time: '15:00', hour: 15, aqi: 220, pm2_5: 125, pm10: 210, temperature: 26, windSpeed: 9.1, isNight: false },
    { time: '18:00', hour: 18, aqi: 290, pm2_5: 175, pm10: 295, temperature: 22, windSpeed: 4.8, isNight: true },
    { time: '21:00', hour: 21, aqi: 350, pm2_5: 220, pm10: 350, temperature: 19, windSpeed: 3.0, isNight: true },
  ],
  inversionRisk: {
    hasInversion: true,
    severity: 'high',
    reason: 'Cold surface temperature (16°C) combined with calm winds (3.2 km/h) creates a strong thermal inversion trapping PM2.5 within 200m of ground level.',
  },
  dataSource: {
    origin: 'demo_snapshot',
    provider: 'Synthetic demonstration data',
    lastUpdated: 'Demonstration snapshot; timestamp is not current',
    isReliable: false,
    notes: 'Illustrative values only. Not a live report, model estimate, or physical sensor measurement.',
  },
};
