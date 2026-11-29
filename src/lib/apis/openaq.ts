/**
 * OpenAQ v3 Client
 * Checks for physical ground reference monitors (including CPCB India, US EPA, etc.)
 */

export interface OpenAqStationResult {
  hasStation: boolean;
  stationName?: string;
  provider?: string;
  distanceKm?: number;
  pm2_5?: number;
  pm10?: number;
  lastUpdated?: string;
}

export async function fetchNearbyGroundSensor(lat: number, lon: number): Promise<OpenAqStationResult> {
  const apiKey = process.env.OPENAQ_API_KEY;
  const headers: Record<string, string> = {
    'Accept': 'application/json',
  };

  if (apiKey) {
    headers['X-API-Key'] = apiKey;
  }

  try {
    const url = `https://api.openaq.org/v3/locations?coordinates=${lat},${lon}&radius=25000&limit=1`;
    const res = await fetch(url, { headers, next: { revalidate: 900 } });

    if (!res.ok) {
      return { hasStation: false };
    }

    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const station = data.results[0];
      return {
        hasStation: true,
        stationName: station.name || 'Regional Ground Monitor',
        provider: station.owner?.name || 'Government Pollution Control Board',
        distanceKm: station.distance == null ? undefined : Math.round(station.distance / 1000),
        lastUpdated: station.datetimeLast?.utc,
      };
    }
    return { hasStation: false };
  } catch (error) {
    // OpenAQ non-blocking fallback
    return { hasStation: false };
  }
}
