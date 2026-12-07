import { NextResponse } from 'next/server';
import { geocodeIndia } from '@/lib/openrouteservice';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();

    if (q.length < 2 || q.length > 100) {
      return NextResponse.json(
        { error: 'Please enter between 2 and 100 characters to search.' },
        { status: 400 }
      );
    }

    const result = await geocodeIndia(q);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Unable to search places right now.' },
      { status: 500 }
    );
  }
}
