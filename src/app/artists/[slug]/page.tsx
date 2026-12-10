import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShieldCheck, Award, Sparkles, Calendar, ArrowRight } from 'lucide-react';
import { MOCK_ARTISTS, Song } from '@/data/mockData';
import { getAllSongs } from '@/lib/songs';

interface ArtistPageProps {
  params: Promise<{ slug: string }>;
}

const ARTIST_ALIAS_GROUPS: Record<string, string[]> = {
  'wd-amaradeva': ['wd-amaradeva', 'pandith-w-d-amaradeva'],
  'pandith-w-d-amaradeva': ['wd-amaradeva', 'pandith-w-d-amaradeva'],
  'victor-rathnayake': ['victor-rathnayake', 'victor-ratnayake'],
  'victor-ratnayake': ['victor-rathnayake', 'victor-ratnayake'],
};

function resolveArtistAndSongs(slug: string) {
  const matchSlugs = ARTIST_ALIAS_GROUPS[slug] ?? [slug];
  const matchedMockArtist =
    MOCK_ARTISTS.find((a) => matchSlugs.includes(a.slug)) ?? null;

  const allSongs = getAllSongs();
  const artistSongs: Song[] = allSongs.filter(
    (s) =>
      s.artists.some((a) => matchSlugs.includes(a.slug)) ||
      s.composers.some((c) => matchSlugs.includes(c.slug))
  );

  if (!matchedMockArtist && artistSongs.length === 0) {
    return null;
  }

  const artist = matchedMockArtist ?? (() => {
    const ref =
      artistSongs[0].artists.find((a) => matchSlugs.includes(a.slug)) ??
      artistSongs[0].artists[0];
    return {
      id: `derived-${slug}`,
      slug,
      nameEn: ref?.nameEn || slug,
      nameSi: ref?.nameSi || ref?.nameEn || slug,
      primaryRole: 'Vocalist / Artist',
      isVerified: false,
      photoUrl: artistSongs[0].coverUrl,
      birthYear: undefined as number | undefined,
      deathYear: undefined as number | undefined,
      monthlyListeners: 'Catalog Artist',
      popularSongsCount: artistSongs.length,
      aiSummary: `${ref?.nameEn || slug} has ${artistSongs.length} cataloged composition(s) in the CeyLyrics Sri Lankan Music Archive.`,
      biography: `Archived profile for ${ref?.nameEn || slug} (${ref?.nameSi || ''}) generated from the CeyLyrics Sri Lankan Music Dataset.`,
      awards: ['CeyLyrics National Music Archive'],
    };
  })();

  return { artist, artistSongs };
}

export async function generateMetadata({ params }: ArtistPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = resolveArtistAndSongs(slug);
  if (!resolved) {
    return { title: 'Artist Not Found' };
  }

  const { artist, artistSongs } = resolved;
  const title = `${artist.nameEn} (${artist.nameSi}) — Songs, Lyrics & Chords`;
  const description = `Explore ${artistSongs.length} songs, Sinhala lyrics, guitar chords, and biography for ${artist.nameEn} on CeyLyrics.`;

  return {
    title,
    description,
    alternates: { canonical: `/artists/${artist.slug}` },
    openGraph: {
      title,
      description,
      type: 'profile',
      images: artist.photoUrl ? [{ url: artist.photoUrl, alt: artist.nameEn }] : undefined,
    },
  };
}

export default async function ArtistDetailPage({ params }: ArtistPageProps) {
  const { slug } = await params;
  const resolved = resolveArtistAndSongs(slug);

  if (!resolved) {
    notFound();
  }

  const { artist, artistSongs } = resolved;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Hero Header */}
      <div className="glass-panel rounded-3xl p-8 border border-white/15 bg-gradient-to-r from-[#0D111A] via-[#07090E] to-[#1E293B] flex flex-col sm:flex-row items-center gap-8 relative overflow-hidden">
        <img
          src={artist.photoUrl}
          alt={artist.nameEn}
          className="w-40 h-40 rounded-full object-cover border-4 border-cyan-500/40 shadow-2xl shrink-0"
        />

        <div className="space-y-3 text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 rounded-full text-xs font-semibold">
              {artist.primaryRole}
            </span>
            {artist.isVerified && (
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Verified Master
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-white font-outfit">
            {artist.nameEn}
          </h1>
          <p className="text-2xl font-bold font-sinhala-title text-cyan-400">
            {artist.nameSi}
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-1">
            {artist.birthYear && (
              <>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> Born {artist.birthYear}{' '}
                  {artist.deathYear ? `- ${artist.deathYear}` : ''}
                </span>
                <span>•</span>
              </>
            )}
            <span>{artist.monthlyListeners}</span>
            <span>•</span>
            <span>
              {artistSongs.length} {artistSongs.length === 1 ? 'Song' : 'Songs'}
            </span>
          </div>
        </div>
      </div>

      {/* AI Summary Banner */}
      <div className="p-5 bg-gradient-to-r from-cyan-950/40 to-purple-950/40 border border-cyan-500/30 rounded-2xl flex items-start gap-4">
        <Sparkles className="w-6 h-6 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">AI Cultural Synthesis</h4>
          <p className="text-xs text-slate-200 leading-relaxed">{artist.aiSummary}</p>
        </div>
      </div>

      {/* Biography & Awards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-lg font-bold text-white">Biography &amp; Musical Legacy</h3>
          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line font-sinhala">
            {artist.biography}
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /> Honors &amp; Awards
          </h3>
          <ul className="space-y-2 text-xs">
            {artist.awards.map((award, idx) => (
              <li
                key={idx}
                className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-slate-200 font-semibold flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>{award}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Discography Section */}
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-white font-outfit">Catalog Songs by {artist.nameEn}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {artistSongs.map((song) => (
            <Link
              key={song.id}
              href={`/songs/${song.slug}`}
              className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-3">
                <img src={song.coverUrl} alt={song.titleEn} className="w-12 h-12 rounded-xl object-cover" />
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {song.titleEn}
                  </h4>
                  <p className="text-xs font-sinhala text-cyan-400">{song.titleSi}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
