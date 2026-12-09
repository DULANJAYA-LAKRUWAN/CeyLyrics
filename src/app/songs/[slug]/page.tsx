'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { 
  Music, 
  Guitar, 
  Mic2, 
  BookOpen, 
  Calendar, 
  Clock, 
  Disc, 
  Share2, 
  Heart, 
  Star, 
  ExternalLink,
  Sparkles,
  Award
} from 'lucide-react';
import { MOCK_SONGS, Song } from '@/data/mockData';
import { LyricsViewer } from '@/components/LyricsViewer';
import { ChordStudioViewer } from '@/components/ChordStudioViewer';
import { KaraokePlayer } from '@/components/KaraokePlayer';
import { SchemaOrgScript } from '@/components/SchemaOrgScript';
import { AdSlot, AffiliateGearStrip, SaveToSetlistButton } from '@/components/MonetizationWidgets';

interface SongPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}

type SongTab = 'lyrics' | 'chords' | 'karaoke' | 'story';
const VALID_TABS: readonly SongTab[] = ['lyrics', 'chords', 'karaoke', 'story'];

export default function SongDetailPage({ params, searchParams }: SongPageProps) {
  const { slug } = use(params);
  const { tab } = use(searchParams);

  const [song, setSong] = useState<Song | null>(() => {
    return MOCK_SONGS.find(s => s.slug === slug) ?? null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(() => !MOCK_SONGS.some(s => s.slug === slug));
  const [notFoundError, setNotFoundError] = useState<boolean>(false);

  const initialTab: SongTab = VALID_TABS.includes(tab as SongTab) ? (tab as SongTab) : 'lyrics';
  const [activeTab, setActiveTab] = useState<SongTab>(initialTab);

  React.useEffect(() => {
    const local = MOCK_SONGS.find(s => s.slug === slug);
    if (local) {
      setSong(local);
      setIsLoading(false);
      setNotFoundError(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setNotFoundError(false);
    fetch(`/api/songs/${encodeURIComponent(slug)}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        if (!isMounted) return;
        if (data.song) {
          setSong(data.song);
        } else {
          setNotFoundError(true);
        }
      })
      .catch(() => {
        if (isMounted) setNotFoundError(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (notFoundError) {
    notFound();
  }

  if (isLoading || !song) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-slate-400 text-sm">
        Loading song knowledge page...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Schema.org Rich Microdata for Google SEO */}
      <SchemaOrgScript song={song} />

      {/* BREADCRUMB NAVIGATION */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-white">Home</Link>
        <span>/</span>
        <Link href="/songs" className="hover:text-white">Songs</Link>
        <span>/</span>
        <span className="text-cyan-400 font-semibold">{song.titleEn}</span>
      </div>

      {/* SONG KNOWLEDGE GRAPH HERO BANNER */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/15 bg-gradient-to-r from-[#0D111A] via-[#07090E] to-[#1E293B] relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Album Cover Art */}
        <div className="lg:col-span-4 relative group flex justify-center">
          <div className="relative">
            <img
              src={song.coverUrl}
              alt={song.titleEn}
              className="w-56 h-56 sm:w-64 sm:h-64 rounded-2xl object-cover shadow-2xl border-2 border-white/10 group-hover:scale-105 transition-transform"
            />
            <div className="absolute top-3 right-3 px-3 py-1 bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-full text-xs font-mono font-bold text-cyan-400">
              Key: {song.keySignature}
            </div>
          </div>
        </div>

        {/* Knowledge Details */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 rounded-full text-xs font-semibold">
              {song.genre}
            </span>
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-semibold">
              {song.language}
            </span>
            <div className="flex items-center gap-1 px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{song.rating} / 5.0 Rating</span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-outfit">
              {song.titleEn}
            </h1>
            <p className="text-2xl sm:text-3xl font-bold font-sinhala-title text-cyan-400">
              {song.titleSi}
            </p>
          </div>

          {/* Creators & Credits Network */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="space-y-1 p-3 bg-white/5 border border-white/10 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400">Vocalist</span>
              <div className="font-semibold text-white truncate">{song.artists[0]?.nameEn}</div>
              <div className="font-sinhala text-[11px] text-cyan-400 truncate">{song.artists[0]?.nameSi}</div>
            </div>
            <div className="space-y-1 p-3 bg-white/5 border border-white/10 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400">Composer</span>
              <div className="font-semibold text-white truncate">{song.composers[0]?.nameEn}</div>
              <div className="font-sinhala text-[11px] text-cyan-400 truncate">{song.composers[0]?.nameSi}</div>
            </div>
            <div className="space-y-1 p-3 bg-white/5 border border-white/10 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400">Lyricist</span>
              <div className="font-semibold text-white truncate">{song.lyricists[0]?.nameEn}</div>
              <div className="font-sinhala text-[11px] text-cyan-400 truncate">{song.lyricists[0]?.nameSi}</div>
            </div>
          </div>

          {/* External Streaming Links */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={song.spotifyUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#1DB954]/20 hover:bg-[#1DB954]/30 border border-[#1DB954]/40 text-[#1DB954] font-semibold text-xs rounded-xl flex items-center gap-2 transition-colors"
            >
              <span>Listen on Spotify</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={song.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-semibold text-xs rounded-xl flex items-center gap-2 transition-colors"
            >
              <span>Watch Video on YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <SaveToSetlistButton slug={song.slug} title={song.titleEn} />
          </div>

        </div>
      </div>

      {/* MODULE WORKSPACE TAB SELECTOR */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('lyrics')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'lyrics'
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          <Music className="w-4 h-4" /> Lyrics & Translation
        </button>

        <button
          onClick={() => setActiveTab('chords')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'chords'
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          <Guitar className="w-4 h-4" /> Guitar Chords Studio
        </button>

        <button
          onClick={() => setActiveTab('karaoke')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'karaoke'
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          <Mic2 className="w-4 h-4" /> Karaoke Player Mode
        </button>

        <button
          onClick={() => setActiveTab('story')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'story'
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Song Story & Trivia
        </button>
      </div>

      {/* TAB CONTENT PANELS */}
      {activeTab === 'lyrics' && <LyricsViewer song={song} />}

      {activeTab === 'chords' && (
        <ChordStudioViewer
          chordPro={song.chordPro}
          originalKey={song.keySignature}
          suggestedCapo={song.suggestedCapo}
        />
      )}

      {activeTab === 'karaoke' && (
        <KaraokePlayer
          songTitle={`${song.titleEn} (${song.titleSi})`}
          karaokeLines={song.karaokeLines}
          audioUrl={song.audioUrl}
          artistName={song.artists[0]?.nameEn}
        />
      )}

      {activeTab === 'story' && (
        <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-6">
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
            <Sparkles className="w-4 h-4" /> Historical Context & Behind-the-Song
          </div>
          <h3 className="text-xl font-bold text-white">The Story Behind {song.titleEn}</h3>
          <p className="text-slate-300 leading-relaxed text-sm font-sinhala">
            {song.storyBehind}
          </p>
        </div>
      )}

      {/* Monetization: CLS-Safe Ad Slot & Curated Musician Gear Affiliates */}
      <AdSlot slotLabel="Sponsored · CeyLyrics Free Tier" />
      <AffiliateGearStrip suggestedCapo={song.suggestedCapo} />

    </div>
  );
}
