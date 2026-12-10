import { NextRequest, NextResponse } from 'next/server';
import { addSongToCatalog, getAllSongs, getSongBySlug, searchSongs } from '@/lib/songs';
import { getServerSession } from '@/lib/auth';
import { sinhalaToSinglish } from '@/lib/transliterate';
import type { Song } from '@/data/mockData';

function buildSafeSlug(input: string, fallbackPrefix: string): string {
  const ascii = sinhalaToSinglish(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return ascii || `${fallbackPrefix}-${Date.now()}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || searchParams.get('q') || '';
  const genre = searchParams.get('genre');
  const artist = searchParams.get('artist');
  const era = searchParams.get('era');
  const audioOnly = searchParams.get('audioOnly') === 'true';

  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const rawLimit = Number.parseInt(searchParams.get('limit') || '20', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(100, rawLimit) : 20;

  const allSongs = getAllSongs();
  let results = search ? searchSongs(search, allSongs.length) : allSongs;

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
    const aliasGroups: Record<string, string[]> = {
      'wd-amaradeva': ['wd-amaradeva', 'pandith-w-d-amaradeva'],
      'pandith-w-d-amaradeva': ['wd-amaradeva', 'pandith-w-d-amaradeva'],
      'victor-rathnayake': ['victor-rathnayake', 'victor-ratnayake'],
      'victor-ratnayake': ['victor-rathnayake', 'victor-ratnayake'],
    };
    const matchSlugs = aliasGroups[artist] ?? [artist];
    const artistLower = artist.toLowerCase();
    results = results.filter(s =>
      s.artists.some(a =>
        matchSlugs.includes(a.slug) ||
        a.nameEn.toLowerCase() === artistLower ||
        a.nameSi === artist
      ) ||
      s.composers.some(c =>
        matchSlugs.includes(c.slug) ||
        c.nameEn.toLowerCase() === artistLower
      )
    );
  }

  if (audioOnly) {
    results = results.filter((s) => Boolean(s.audioUrl));
  }

  const total = results.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const paginated = results.slice(startIndex, startIndex + limit);

  return NextResponse.json(
    {
      success: true,
      total,
      page,
      limit,
      totalPages,
      songs: paginated,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
  );
}

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'ADMIN') {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Only ADMIN role can directly publish to the catalog.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const titleEn = typeof body?.titleEn === 'string' ? body.titleEn.trim().slice(0, 160) : '';
    const titleSi = typeof body?.titleSi === 'string' ? body.titleSi.trim().slice(0, 160) : '';
    const artistName = typeof body?.artistName === 'string' ? body.artistName.trim().slice(0, 160) : '';
    const genre = typeof body?.genre === 'string' && body.genre.trim() ? body.genre.trim().slice(0, 60) : 'Sarala Gee';
    const currentYear = new Date().getFullYear();
    const parsedYear = Number(body?.releaseYear);
    const releaseYear =
      Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= currentYear + 1
        ? Math.floor(parsedYear)
        : currentYear;
    const keySignature =
      typeof body?.keySignature === 'string' && body.keySignature.trim()
        ? body.keySignature.trim().slice(0, 20)
        : 'Am';
    const sinhalaLyrics = typeof body?.sinhalaLyrics === 'string' ? body.sinhalaLyrics.trim().slice(0, 20000) : '';
    const romanizedLyrics = typeof body?.romanizedLyrics === 'string' ? body.romanizedLyrics.trim().slice(0, 20000) : '';

    if (!titleEn || !artistName || !sinhalaLyrics) {
      return NextResponse.json(
        { success: false, error: 'titleEn, artistName, and sinhalaLyrics are required.' },
        { status: 400 }
      );
    }

    let slug = buildSafeSlug(`${titleEn}-${artistName}`, 'song');
    if (getSongBySlug(slug)) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }
    const artistSlug = buildSafeSlug(artistName, 'artist');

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
