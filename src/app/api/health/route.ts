import { NextResponse } from 'next/server';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES } from '@/lib/games';

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      status: 'healthy',
      games: GAMES.length,
      devices: DEVICES_DATA.length,
      timestamp: new Date().toISOString()
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0'
      }
    }
  );
}
