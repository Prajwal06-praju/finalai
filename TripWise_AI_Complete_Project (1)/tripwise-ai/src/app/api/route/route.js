import { NextResponse } from 'next/server';
import { getDrivingRoute } from '@/lib/openrouteservice';

function validCoords(p) {
  return (
    p &&
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    p.lat >= 6 &&
    p.lat <= 38 &&
    p.lng >= 68 &&
    p.lng <= 98
  );
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { from, to } = body || {};

    if (!validCoords(from) || !validCoords(to)) {
      return NextResponse.json(
        { error: 'Valid Indian coordinates are required for starting point and destination.' },
        { status: 400 }
      );
    }

    if (Math.abs(from.lat - to.lat) < 0.001 && Math.abs(from.lng - to.lng) < 0.001) {
      return NextResponse.json(
        { error: 'Starting point and destination cannot be the same place.' },
        { status: 400 }
      );
    }

    const routeData = await getDrivingRoute(from, to);
    return NextResponse.json(routeData);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Could not calculate driving route.' },
      { status: 500 }
    );
  }
}
