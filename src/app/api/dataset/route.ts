import { NextRequest, NextResponse } from 'next/server';
import { getAllSongs } from '@/lib/songs';
import { MOCK_ARTISTS } from '@/data/mockData';

let cachedDatasetCount = -1;
let cachedDatasetSummary: Record<string, unknown> | null = null;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const isFullExport = searchParams.get('export') === 'true' || searchParams.get('all') === 'true';

  const allSongs = getAllSongs();

  if (isFullExport) {
    return new NextResponse(JSON.stringify(allSongs), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="ceylyrics-sri-lankan-music-dataset.json"',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  }

  if (cachedDatasetCount === allSongs.length && cachedDatasetSummary) {
    return NextResponse.json(cachedDatasetSummary, {
      headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600' },
    });
  }

  // Genre breakdown
  const genresCount: Record<string, number> = {};
  const erasCount: Record<string, number> = {
    'Classic Golden Era (pre-1980)': 0,
    '80s - 90s Renaissance': 0,
    '2000s - 2010s Pop Revival': 0,
    '2015 - 2026 Modern Indie': 0,
  };

  allSongs.forEach((song) => {
    genresCount[song.genre] = (genresCount[song.genre] || 0) + 1;
    if (song.releaseYear < 1980) {
      erasCount['Classic Golden Era (pre-1980)']++;
    } else if (song.releaseYear < 2000) {
      erasCount['80s - 90s Renaissance']++;
    } else if (song.releaseYear < 2015) {
      erasCount['2000s - 2010s Pop Revival']++;
    } else {
      erasCount['2015 - 2026 Modern Indie']++;
    }
  });

  // Unique artists count across full catalog + mock artists
  const uniqueArtistSlugs = new Set<string>(MOCK_ARTISTS.map(a => a.slug));
  allSongs.forEach((song) => {
    song.artists.forEach(a => uniqueArtistSlugs.add(a.slug));
  });

  cachedDatasetSummary = {
    success: true,
    datasetName: 'CeyLyrics Sri Lankan Music & Poetry Corpus',
    version: '2.0.0',
    description: 'Comprehensive open dataset of Sri Lankan songs, Sinhala lyrics, Romanized singlish transliterations, chord charts, and metadata.',
    totalSongs: allSongs.length,
    totalArtists: uniqueArtistSlugs.size,
    genresBreakdown: genresCount,
    erasBreakdown: erasCount,
    features: [
      'Sinhala native lyrics & poetry',
      'Phonetic Singlish romanized lyrics',
      'ChordPro musical charts & suggested capos',
      'Karaoke time-synchronized lines',
      'Cultural story backgrounds & annotations',
      'Real audio integration for featured tracks',
    ],
    sampleSongs: allSongs.slice(0, 5).map(s => ({
      slug: s.slug,
      titleEn: s.titleEn,
      titleSi: s.titleSi,
      artist: s.artists.map(a => a.nameEn).join(', '),
      releaseYear: s.releaseYear,
      genre: s.genre,
    })),
    downloadFullDatasetUrl: '/api/dataset?export=true',
  };
  cachedDatasetCount = allSongs.length;

  return NextResponse.json(cachedDatasetSummary, {
    headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600' },
  });
}
