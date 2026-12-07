import { NextResponse } from 'next/server';
import { fetchWeatherForecast } from '@/lib/openmeteo';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = Number(searchParams.get('lat'));
    const lng = Number(searchParams.get('lng'));
    const startDate = searchParams.get('startDate') || '';
    const endDate = searchParams.get('endDate') || '';

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json({ error: 'Valid lat and lng are required.' }, { status: 400 });
    }

    const weather = await fetchWeatherForecast({ lat, lng, startDate, endDate });
    return NextResponse.json(weather);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Unable to load weather data.' },
      { status: 500 }
    );
  }
}
