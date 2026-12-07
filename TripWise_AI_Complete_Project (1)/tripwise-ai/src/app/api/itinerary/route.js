import { NextResponse } from 'next/server';
import { checkRateLimit, getClientKey } from '@/lib/rateLimit';
import { generateTravelItinerary } from '@/lib/gemini';

export async function POST(request) {
  try {
    const limitCheck = checkRateLimit(getClientKey(request, 'itinerary'), 5, 60 * 1000);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please wait ${limitCheck.retryAfterSec}s before regenerating.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { fromName, destName, days, travellers, budgetLevel, places, restaurants } = body || {};

    if (!destName || typeof destName !== 'string') {
      return NextResponse.json({ error: 'Destination name is required.' }, { status: 400 });
    }

    const result = await generateTravelItinerary({
      fromName: fromName || 'Origin',
      destName,
      days: Math.min(7, Math.max(1, Number(days) || 2)),
      travellers: Math.min(20, Math.max(1, Number(travellers) || 1)),
      budgetLevel: budgetLevel || 'Standard',
      places: Array.isArray(places) ? places : [],
      restaurants: Array.isArray(restaurants) ? restaurants : [],
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to generate itinerary.' },
      { status: 500 }
    );
  }
}
