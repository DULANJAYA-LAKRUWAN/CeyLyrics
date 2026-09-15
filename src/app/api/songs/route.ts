import { NextRequest, NextResponse } from 'next/server';
import { getAllSongs, searchSongs } from '@/lib/songs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || searchParams.get('q') || '';
  const genre = searchParams.get('genre');
  const artist = searchParams.get('artist');
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));

  let results = search ? searchSongs(search, 500) : getAllSongs();

  if (genre && genre !== 'All') {
    results = results.filter(s => s.genre.toLowerCase() === genre.toLowerCase());
  }

  if (artist && artist !== 'All') {
    results = results.filter(s => 
      s.artists.some(a => 
        a.slug === artist || 
        a.nameEn.toLowerCase() === artist.toLowerCase() ||
        a.nameSi === artist
      )
    );
  }

  const total = results.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const paginated = results.slice(startIndex, startIndex + limit);

  return NextResponse.json({
    success: true,
    total,
    page,
    limit,
    totalPages,
    songs: paginated
  });
}
