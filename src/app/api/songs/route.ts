import { NextRequest, NextResponse } from 'next/server';
import { addSongToCatalog, getAllSongs, searchSongs } from '@/lib/songs';
import { getServerSession } from '@/lib/auth';
import type { Song } from '@/data/mockData';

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

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const titleEn = typeof body?.titleEn === 'string' ? body.titleEn.trim() : '';
    const titleSi = typeof body?.titleSi === 'string' ? body.titleSi.trim() : '';
    const artistName = typeof body?.artistName === 'string' ? body.artistName.trim() : '';
    const genre = typeof body?.genre === 'string' && body.genre.trim() ? body.genre.trim() : 'Sarala Gee';
    const releaseYear = Number.isFinite(Number(body?.releaseYear)) ? Number(body.releaseYear) : new Date().getFullYear();
    const keySignature = typeof body?.keySignature === 'string' && body.keySignature.trim() ? body.keySignature.trim() : 'Am';
    const sinhalaLyrics = typeof body?.sinhalaLyrics === 'string' ? body.sinhalaLyrics.trim() : '';
    const romanizedLyrics = typeof body?.romanizedLyrics === 'string' ? body.romanizedLyrics.trim() : '';

    if (!titleEn || !artistName || !sinhalaLyrics) {
      return NextResponse.json(
        { success: false, error: 'titleEn, artistName, and sinhalaLyrics are required.' },
        { status: 400 }
      );
    }

    const slug = `${titleEn}-${artistName}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const artistSlug = artistName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    const newSong: Song = {
      id: `song-${Date.now()}`,
      slug,
      titleEn,
      titleSi: titleSi || titleEn,
      language: 'SINHALA',
      releaseYear,
      durationSec: 240,
      keySignature,
      tempoBpm: 90,
      coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
      artists: [{ id: `artist-${artistSlug}`, nameEn: artistName, nameSi: artistName, role: 'PRIMARY', avatarUrl: '', slug: artistSlug }],
      composers: [],
      lyricists: [],
      genre,
      moods: ['Archived'],
      storyBehind: `Added via CeyLyrics Enterprise CMS by ${session.email}.`,
      spotifyUrl: '',
      youtubeUrl: '',
      appleMusicUrl: '',
      viewsCount: 1,
      rating: 5.0,
      suggestedCapo: 0,
      lyrics: {
        sinhala: sinhalaLyrics,
        romanized: romanizedLyrics || sinhalaLyrics,
        english: '',
        meaningSummary: `Published via CeyLyrics Enterprise CMS.`,
      },
      chordPro: `[${keySignature}] ${sinhalaLyrics.split('\n')[0] || ''}`,
      karaokeLines: sinhalaLyrics.split(/\r?\n/).filter(Boolean).map((line: string, idx: number) => ({
        timeMs: idx * 4000 + 1000,
        durationMs: 3600,
        textSi: line,
        textEn: romanizedLyrics.split(/\r?\n/)[idx] || line,
      })),
      annotations: [],
    };

    addSongToCatalog(newSong);
    return NextResponse.json({ success: true, song: newSong }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid song payload.' }, { status: 400 });
  }
}
