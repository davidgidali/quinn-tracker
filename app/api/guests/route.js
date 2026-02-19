import { Redis } from '@upstash/redis';
import { NextResponse } from 'next/server';

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

const GUESTS_KEY = 'quinn:guests';

// GET /api/guests - fetch all guests
export async function GET() {
  try {
    const guests = await redis.get(GUESTS_KEY);
    return NextResponse.json({ guests: guests || [] });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/guests - save all guests
export async function POST(request) {
  try {
    const { guests } = await request.json();
    await redis.set(GUESTS_KEY, guests);
    return NextResponse.json({ success: true, count: guests.length });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
