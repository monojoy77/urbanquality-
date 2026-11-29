import { UnifiedAirQualityReport, HourlyForecastPoint, DataSourceInfo } from '@/types/air-quality';
import { fetchOpenMeteoAirQuality, fetchOpenMeteoWeather } from './open-meteo';
import { fetchNearbyGroundSensor } from './openaq';
import { calculateIndianNaqi, calculateUsAqi } from '@/lib/aqi/calculators';

export async function getUnifiedAirQuality(
  lat: number,
  lon: number,
  cityName: string = 'Current Location'
): Promise<UnifiedAirQualityReport> {
  try {
    // Fetch external live data concurrently
    const [aqData, weatherData, groundSensor] = await Promise.all([
      fetchOpenMeteoAirQuality(lat, lon),
      fetchOpenMeteoWeather(lat, lon),
      fetchNearbyGroundSensor(lat, lon),
    ]);

    if (!aqData?.current || !weatherData?.current) {
      throw new Error('Current model data is unavailable for this location.');
    }

    if (aqData.current.pm2_5 == null || aqData.current.pm10 == null) {
      throw new Error('Required PM2.5 or PM10 model estimate is unavailable.');
    }
    const pm2_5 = Math.round(aqData.current.pm2_5 * 10) / 10;
    const pm10 = Math.round(aqData.current.pm10 * 10) / 10;
    const no2 = aqData.current.nitrogen_dioxide == null ? undefined : Math.round(aqData.current.nitrogen_dioxide * 10) / 10;
    const so2 = aqData.current.sulphur_dioxide == null ? undefined : Math.round(aqData.current.sulphur_dioxide * 10) / 10;
    const co = aqData.current.carbon_monoxide == null ? undefined : Math.round((aqData.current.carbon_monoxide / 1000) * 10) / 10;
    const o3 = aqData.current.ozone == null ? undefined : Math.round(aqData.current.ozone * 10) / 10;

    const windSpeed = weatherData.current.wind_speed_10m == null ? undefined : Math.round(weatherData.current.wind_speed_10m * 10) / 10;
    const temp = weatherData.current.temperature_2m == null ? undefined : Math.round(weatherData.current.temperature_2m * 10) / 10;
    const humidity = weatherData.current.relative_humidity_2m == null ? undefined : Math.round(weatherData.current.relative_humidity_2m);
    const windDirection = weatherData.current.wind_direction_10m == null ? undefined : Math.round(weatherData.current.wind_direction_10m);
    const pressure = weatherData.current.surface_pressure;
    const weatherCode = weatherData.current.weather_code;
    const offsetSeconds = aqData.utc_offset_seconds ?? 0;
    const offsetSign = offsetSeconds < 0 ? '-' : '+';
    const offsetMinutes = Math.abs(offsetSeconds) / 60;
    const localTimestamp = `${aqData.current.time}${offsetSign}${String(Math.floor(offsetMinutes / 60)).padStart(2, '0')}:${String(offsetMinutes % 60).padStart(2, '0')}`;

    // Dual standard calculations
    const aqiIndian = calculateIndianNaqi(pm2_5, pm10);
    const aqiUs = calculateUsAqi(pm2_5);

    // Diurnal & Thermal Inversion Detection
    const currentHour = Number(aqData.current.time.slice(11, 13));
    const isNightOrMorning = currentHour < 10 || currentHour > 20;
    const hasCalmWinds = windSpeed !== undefined && windSpeed < 6.0;
    const isElevatedPm = pm2_5 > 75;

    let hasInversion = false;
    let inversionSeverity: 'none' | 'low' | 'moderate' | 'high' = 'none';
    let inversionReason = 'Normal atmospheric boundary layer dispersion.';

    if (isNightOrMorning && hasCalmWinds && isElevatedPm) {
      hasInversion = true;
      inversionSeverity = pm2_5 > 180 ? 'high' : 'moderate';
        inversionReason = `Modelled calm winds (${windSpeed} km/h) coincide with elevated PM2.5; this is an indicator only, not a confirmed inversion measurement.`;
    }

    // 24-hour forecast curve
    const forecast24h: HourlyForecastPoint[] = [];
    if (aqData.hourly?.time && aqData.hourly.pm2_5 && aqData.hourly.pm10) {
      const currentTime = aqData.current.time.slice(0, 13);
      const foundStartIndex = aqData.hourly.time.findIndex((time) => time.slice(0, 13) >= currentTime);
      const startIndex = foundStartIndex < 0 ? aqData.hourly.time.length : foundStartIndex;
      const times = aqData.hourly.time.slice(startIndex, startIndex + 24);
      for (let offset = 0; offset < times.length; offset++) {
        const i = startIndex + offset;
        const pointPm25 = aqData.hourly.pm2_5[i];
        const pointPm10 = aqData.hourly.pm10[i];
        if (pointPm25 == null || pointPm10 == null) continue;
        const pointTemp = weatherData.hourly?.temperature_2m?.[i];
        const pointWind = weatherData.hourly?.wind_speed_10m?.[i];
        const h = Number(times[offset].slice(11, 13));

        forecast24h.push({
          time: times[offset].slice(11, 16),
          hour: h,
          aqi: calculateIndianNaqi(pointPm25, pointPm10).aqi,
          pm2_5: Math.round(pointPm25),
          pm10: Math.round(pointPm10),
          temperature: pointTemp == null ? undefined : Math.round(pointTemp),
          windSpeed: pointWind == null ? undefined : Math.round(pointWind * 10) / 10,
          isNight: h < 6 || h > 19,
        });
      }
    }

    // Data Provenance
    const dataSource: DataSourceInfo = {
      origin: 'model_reanalysis',
      provider: 'Open-Meteo Air Quality model',
      stationName: groundSensor.hasStation ? groundSensor.stationName : undefined,
      distanceKm: groundSensor.distanceKm,
      lastUpdated: localTimestamp,
      isReliable: true,
      notes: groundSensor.hasStation
        ? `Model estimates; a nearby OpenAQ station (${groundSensor.stationName || 'unnamed'}) is listed as contextual metadata only. Its measurements are not used here.`
        : 'Model estimates from Open-Meteo; no physical ground sensor measurement is displayed.',
    };

    return {
      city: cityName,
      country: 'Global / Regional',
      coordinates: { latitude: lat, longitude: lon },
      timestamp: localTimestamp,
      aqiIndian,
      aqiUs,
      pollutants: { pm2_5, pm10, no2, so2, co, o3 },
      weather: {
        temperature: temp,
        relativeHumidity: humidity,
        windSpeed,
        windDirection,
        surfacePressure: pressure,
        weatherCode,
      },
      forecast24h,
      inversionRisk: {
        hasInversion,
        severity: inversionSeverity,
        reason: windSpeed === undefined && isNightOrMorning && isElevatedPm
          ? 'Potential stagnation indicator based on modelled PM2.5; wind data is unavailable, so inversion conditions cannot be assessed.'
          : inversionReason,
      },
      dataSource,
    };
  } catch (error) {
    console.error('Unified aggregator encountered an error:', error);
    throw error;
  }
}
