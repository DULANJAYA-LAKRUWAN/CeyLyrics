import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSongBySlug } from '@/lib/songs';
import { SchemaOrgScript } from '@/components/SchemaOrgScript';
import { SongDetailClient, type SongTab } from '@/components/SongDetailClient';

const VALID_SONG_TABS: readonly SongTab[] = ['lyrics', 'chords', 'karaoke', 'story'];

interface SongPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export async function generateMetadata({ params }: SongPageProps): Promise<Metadata> {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song) {
    return { title: 'Song Not Found' };
  }

  const artistNames = song.artists.map((a) => a.nameEn).join(', ');
  const title = `${song.titleEn} (${song.titleSi}) Lyrics & Chords — ${artistNames}`;
  const description = `Sinhala lyrics, Singlish transliteration, ${song.keySignature} guitar chords, and karaoke for ${song.titleEn} by ${artistNames} (${song.genre}).`;

  return {
    title,
    description,
    alternates: { canonical: `/songs/${song.slug}` },
    openGraph: {
      title,
      description,
      type: 'music.song',
      images: song.coverUrl ? [{ url: song.coverUrl, alt: song.titleEn }] : undefined,
    },
  };
}

export default async function SongDetailPage({ params, searchParams }: SongPageProps) {
  const { slug } = await params;
  const { tab } = await searchParams;

  const song = getSongBySlug(slug);
  if (!song) {
    notFound();
  }

  const initialTab: SongTab = VALID_SONG_TABS.includes(tab as SongTab)
    ? (tab as SongTab)
    : 'lyrics';

  return (
    <>
      <SchemaOrgScript song={song} />
      <SongDetailClient song={song} initialTab={initialTab} />
    </>
  );
}
