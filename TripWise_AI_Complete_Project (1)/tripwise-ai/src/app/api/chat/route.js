import { NextResponse } from 'next/server';
import { checkRateLimit, getClientKey } from '@/lib/rateLimit';
import { generateTravelChatReply } from '@/lib/gemini';

export async function POST(request) {
  try {
    const limitCheck = checkRateLimit(getClientKey(request, 'chat'), 10, 60 * 1000);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: `Too many messages. Please wait ${limitCheck.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const message = String(body?.message || '').trim();

    if (!message || message.length > 500) {
      return NextResponse.json(
        { error: 'Message must be between 1 and 500 characters.' },
        { status: 400 }
      );
    }

    const result = await generateTravelChatReply({
      message,
      history: body?.history || [],
      tripContext: body?.tripContext || {},
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Chat assistant failed to respond.' },
      { status: 500 }
    );
  }
}
