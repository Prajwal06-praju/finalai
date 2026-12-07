import { NextResponse } from 'next/server';
import { fetchAttractions } from '@/lib/geoapify';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = Number(searchParams.get('lat'));
    const lng = Number(searchParams.get('lng'));
    const destName = (searchParams.get('dest') || 'Destination').slice(0, 120);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json({ error: 'Valid lat and lng are required.' }, { status: 400 });
    }

    const data = await fetchAttractions({ lat, lng, destName });
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch nearby attractions.' },
      { status: 500 }
    );
  }
}
