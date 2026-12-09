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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = (searchParams.get('search') || searchParams.get('q') || '').trim();
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const rawLimit = Number.parseInt(searchParams.get('limit') || '24', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(100, rawLimit) : 24;

  const allSongs = getAllSongs();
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

  // Aggregate real song counts and genres across full dataset
  allSongs.forEach((song) => {
    song.artists.forEach((ref) => {
      const existing = artistMap.get(ref.slug);
      if (existing) {
        existing.songCount += 1;
        if (song.genre && !existing.genres.includes(song.genre)) {
          existing.genres.push(song.genre);
        }
      } else {
        artistMap.set(ref.slug, {
          id: ref.id || `artist-${ref.slug}`,
          slug: ref.slug,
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

  let artists = Array.from(artistMap.values()).sort((a, b) => {
    if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
    return b.songCount - a.songCount;
  });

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

  return NextResponse.json({
    success: true,
    total,
    page,
    limit,
    totalPages,
    artists: paginated,
  });
}
