export interface OpenMeteoAqResponse {
  timezone?: string;
  utc_offset_seconds?: number;
  current?: {
    time: string;
    pm10?: number;
    pm2_5?: number;
    carbon_monoxide?: number;
    nitrogen_dioxide?: number;
    sulphur_dioxide?: number;
    ozone?: number;
    us_aqi?: number;
    european_aqi?: number;
  };
  hourly?: {
    time: string[];
    pm10?: number[];
    pm2_5?: number[];
    us_aqi?: number[];
  };
}

export interface OpenMeteoWeatherResponse {
  timezone?: string;
  utc_offset_seconds?: number;
  current?: {
    time: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    precipitation?: number;
    surface_pressure?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    weather_code?: number;
  };
  hourly?: {
    time: string[];
    temperature_2m?: number[];
    relative_humidity_2m?: number[];
    wind_speed_10m?: number[];
  };
}

export async function fetchOpenMeteoAirQuality(lat: number, lon: number): Promise<OpenMeteoAqResponse | null> {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,european_aqi&hourly=pm10,pm2_5,us_aqi&timezone=auto`;
  
  try {
    const res = await fetch(url, { next: { revalidate: 600 } }); // Cache 10 min
    if (!res.ok) {
      console.warn(`Open-Meteo AQ failed with status ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error('Error fetching Open-Meteo Air Quality:', error);
    return null;
  }
}

export async function fetchOpenMeteoWeather(lat: number, lon: number): Promise<OpenMeteoWeatherResponse | null> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`;
  
  try {
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) {
      console.warn(`Open-Meteo Weather failed with status ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error('Error fetching Open-Meteo Weather:', error);
    return null;
  }
}
