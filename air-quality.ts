export type AqiScale = 'IN_NAQI' | 'US_EPA';

export type AqiCategory =
  | 'good'
  | 'moderate'
  | 'poor'
  | 'unhealthy'
  | 'severe'
  | 'hazardous';

export type DataOrigin =
  | 'live_sensor'
  | 'model_reanalysis'
  | 'forecast'
  | 'demo_snapshot';

export interface PollutantValues {
  pm2_5: number;       // µg/m³
  pm10: number;        // µg/m³
  no2?: number;        // µg/m³
  so2?: number;        // µg/m³
  co?: number;         // mg/m³ or µg/m³
  o3?: number;         // µg/m³
}

export interface WeatherValues {
  temperature?: number;      // °C
  relativeHumidity?: number; // %
  windSpeed?: number;        // km/h
  windDirection?: number;    // degrees (0-360)
  surfacePressure?: number; // hPa
  uvIndex?: number;         // 0-11+
  weatherCode?: number;     // WMO code
}

export interface AqiAssessment {
  aqi: number;
  scale: AqiScale;
  category: AqiCategory;
  label: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  primaryPollutant: string;
  summary: string;
  advisory: string;
}

export interface HourlyForecastPoint {
  time: string;           // ISO string or formatted HH:mm
  hour: number;           // 0-23
  aqi: number;
  pm2_5: number;
  pm10: number;
  temperature?: number;
  windSpeed?: number;
  isNight?: boolean;
}

export interface DataSourceInfo {
  origin: DataOrigin;
  provider: string;       // e.g. "CPCB via OpenAQ", "Open-Meteo CAMS Model"
  stationName?: string;   // e.g. "Anand Vihar, Delhi"
  distanceKm?: number;
  lastUpdated: string;
  isReliable: boolean;
  notes?: string;
}

export interface UnifiedAirQualityReport {
  city: string;
  country: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timestamp: string;
  aqiIndian: AqiAssessment;
  aqiUs: AqiAssessment;
  pollutants: PollutantValues;
  weather: WeatherValues;
  forecast24h: HourlyForecastPoint[];
  inversionRisk: {
    hasInversion: boolean;
    severity: 'none' | 'low' | 'moderate' | 'high';
    reason: string;
  };
  dataSource: DataSourceInfo;
}
