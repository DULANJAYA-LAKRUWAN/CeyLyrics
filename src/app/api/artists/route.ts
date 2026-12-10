import { NextRequest, NextResponse } from 'next/server';
import { getAllSongs } from '@/lib/songs';
import { MOCK_ARTISTS } from '@/data/mockData';
import { matchesPhonetically } from '@/lib/transliterate';

export interface DirectoryArtist {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  primaryRole: string;
  isVerified: boolean;
  photoUrl: string;
  biography: string;
  songCount: number;
  genres: string[];
}

const CANONICAL_ARTIST_SLUG: Record<string, string> = {
  'wd-amaradeva': 'pandith-w-d-amaradeva',
  'victor-rathnayake': 'victor-ratnayake',
};

let cachedArtistsCount = -1;
let cachedArtistsList: DirectoryArtist[] = [];

function getDirectoryArtists(): DirectoryArtist[] {
  const allSongs = getAllSongs();
  if (cachedArtistsCount === allSongs.length && cachedArtistsList.length > 0) {
    return cachedArtistsList;
  }

  const artistMap = new Map<string, DirectoryArtist>();

  // Seed with rich verified artist profiles
  MOCK_ARTISTS.forEach((a) => {
    artistMap.set(a.slug, {
      id: a.id,
      slug: a.slug,
      nameEn: a.nameEn,
      nameSi: a.nameSi,
      primaryRole: a.primaryRole,
      isVerified: a.isVerified,
      photoUrl: a.photoUrl,
      biography: a.biography,
      songCount: 0,
      genres: [],
    });
  });

  // Aggregate real song counts and genres across full dataset (merging alias slugs)
  allSongs.forEach((song) => {
    song.artists.forEach((ref) => {
      const canonicalSlug = CANONICAL_ARTIST_SLUG[ref.slug] ?? ref.slug;
      const existing = artistMap.get(canonicalSlug);
      if (existing) {
        existing.songCount += 1;
        if (song.genre && !existing.genres.includes(song.genre)) {
          existing.genres.push(song.genre);
        }
      } else {
        artistMap.set(canonicalSlug, {
          id: ref.id || `artist-${canonicalSlug}`,
          slug: canonicalSlug,
          nameEn: ref.nameEn,
          nameSi: ref.nameSi || ref.nameEn,
          primaryRole: 'Vocalist / Recording Artist',
          isVerified: false,
          photoUrl: song.coverUrl,
          biography: `Archived profile for ${ref.nameEn} featuring ${song.genre} compositions in the CeyLyrics Sri Lankan Music Dataset.`,
          songCount: 1,
          genres: song.genre ? [song.genre] : [],
        });
      }
    });
  });

  cachedArtistsList = Array.from(artistMap.values()).sort((a, b) => {
    if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
    return b.songCount - a.songCount;
  });
  cachedArtistsCount = allSongs.length;
  return cachedArtistsList;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = (searchParams.get('search') || searchParams.get('q') || '').trim();
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const rawLimit = Number.parseInt(searchParams.get('limit') || '24', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(100, rawLimit) : 24;

  let artists = getDirectoryArtists();

  if (search) {
    const q = search.toLowerCase();
    artists = artists.filter(
      (a) =>
        a.nameEn.toLowerCase().includes(q) ||
        a.nameSi.includes(search) ||
        a.slug.includes(q) ||
        matchesPhonetically(a.nameSi, q) ||
        matchesPhonetically(a.nameEn, q) ||
        a.genres.some((g) => g.toLowerCase().includes(q))
    );
  }

  const total = artists.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const startIndex = (page - 1) * limit;
  const paginated = artists.slice(startIndex, startIndex + limit);

  return NextResponse.json(
    {
      success: true,
      total,
      page,
      limit,
      totalPages,
      artists: paginated,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
  );
}
