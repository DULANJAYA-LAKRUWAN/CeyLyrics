import { NextRequest, NextResponse } from 'next/server';
import { getAllSongs, searchSongs } from '@/lib/songs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || searchParams.get('q') || '';
  const genre = searchParams.get('genre');
  const artist = searchParams.get('artist');
  const era = searchParams.get('era');

  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const rawLimit = Number.parseInt(searchParams.get('limit') || '20', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(100, rawLimit) : 20;

  let results = search ? searchSongs(search, 500) : getAllSongs();

  if (genre && genre !== 'All' && genre !== 'ALL') {
    results = results.filter(s => s.genre.toLowerCase() === genre.toLowerCase());
  }

  if (era && era !== 'ALL') {
    results = results.filter(s => {
      if (era === 'GOLDEN') return s.releaseYear < 1980;
      if (era === '80S90S') return s.releaseYear >= 1980 && s.releaseYear < 2000;
      if (era === '2000S') return s.releaseYear >= 2000 && s.releaseYear < 2015;
      if (era === 'MODERN') return s.releaseYear >= 2015;
      return true;
    });
  }

  if (artist && artist !== 'All' && artist !== 'ALL') {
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
