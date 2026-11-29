import { NextRequest, NextResponse } from 'next/server';
import { getUnifiedAirQuality } from '@/lib/apis/aggregator';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const latStr = searchParams.get('lat') || '28.6139'; // Default New Delhi
  const lonStr = searchParams.get('lon') || '77.2090';
  const city = searchParams.get('city') || 'New Delhi';

  const lat = parseFloat(latStr);
  const lon = parseFloat(lonStr);

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json(
      { error: 'Invalid latitude or longitude parameters' },
      { status: 400 }
    );
  }

  try {
    const report = await getUnifiedAirQuality(lat, lon, city);
    return NextResponse.json(report);
  } catch (error) {
    console.error('API route error in /api/air-quality:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve environmental data' },
      { status: 503 }
    );
  }
}
