import { NextRequest, NextResponse } from 'next/server';
import { semanticSearchSongs } from '@/lib/songs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('query') || searchParams.get('q') || '').trim();
  const rawLimit = Number.parseInt(searchParams.get('limit') || '8', 10);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(24, rawLimit) : 8;

  const result = semanticSearchSongs(query, limit);

  return NextResponse.json({
    success: true,
    query,
    matchedSignals: result.matchedSignals,
    eraFilter: result.eraFilter,
    keyFilter: result.keyFilter,
    songs: result.songs,
  });
}
