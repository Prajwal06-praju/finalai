import { NextResponse } from 'next/server';
import { fetchWikiBatch } from '@/lib/wikipedia';

export async function POST(request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json({ results: {} });
    }

    const results = await fetchWikiBatch(items);
    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch Wikipedia summaries.' },
      { status: 500 }
    );
  }
}
