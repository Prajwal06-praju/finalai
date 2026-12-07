import { NextResponse } from 'next/server';
import { getTransportOptions } from '@/lib/transportOptions';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const distanceKm = Number(searchParams.get('distanceKm'));

    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      return NextResponse.json({ error: 'Valid positive distanceKm is required.' }, { status: 400 });
    }

    const data = getTransportOptions(distanceKm);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to compute transport options.' },
      { status: 500 }
    );
  }
}
