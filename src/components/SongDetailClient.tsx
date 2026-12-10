'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Music,
  Guitar,
  Mic2,
  BookOpen,
  Calendar,
  Clock,
  Star,
  ExternalLink,
  Sparkles,
  Printer,
  ChevronRight,
} from 'lucide-react';
import type { Song } from '@/data/mockData';
import { LyricsViewer } from '@/components/LyricsViewer';
import { ChordStudioViewer } from '@/components/ChordStudioViewer';
import { KaraokePlayer } from '@/components/KaraokePlayer';
import { AdSlot, AffiliateGearStrip, SaveToSetlistButton } from '@/components/MonetizationWidgets';

export type SongTab = 'lyrics' | 'chords' | 'karaoke' | 'story';
export const VALID_SONG_TABS: readonly SongTab[] = ['lyrics', 'chords', 'karaoke', 'story'];

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface SongDetailClientProps {
  song: Song;
  initialTab: SongTab;
}

export function SongDetailClient({ song, initialTab }: SongDetailClientProps) {
  const [activeTab, setActiveTab] = useState<SongTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const primaryArtist = song.artists[0];
  const primaryComposer = song.composers[0];
  const primaryLyricist = song.lyricists[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-7 sm:space-y-9 overflow-x-hidden">
      {/* PRINT-ONLY STAGE SHEET HEADER */}
      <div className="print-only pb-4 mb-4 border-b-2 border-slate-900 space-y-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold font-outfit text-black">
              {song.titleEn}
            </h1>
            <p className="text-lg font-bold font-sinhala-title text-black">
              {song.titleSi}
            </p>
          </div>
          <div className="text-right text-xs font-mono">
            <div className="font-bold">CEYLYRICS STAGE SHEET</div>
            <div>
              Key: {song.keySignature} · {song.tempoBpm} BPM
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs pt-1">
          <span>
            <strong>Vocalist:</strong> {primaryArtist?.nameEn || '—'}
          </span>
          <span>
            <strong>Composer:</strong> {primaryComposer?.nameEn || '—'}
          </span>
          <span>
            <strong>Lyricist:</strong> {primaryLyricist?.nameEn || '—'}
          </span>
        </div>
      </div>

      {/* BREADCRUMB NAVIGATION */}
      <nav
        aria-label="Breadcrumb"
        className="no-print flex items-center gap-1.5 text-xs text-slate-400 overflow-x-auto no-scrollbar whitespace-nowrap"
      >
        <Link href="/" className="hover:text-white transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
        <Link href="/songs" className="hover:text-white transition-colors">
          Songs
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
        <span className="text-cyan-400 font-semibold truncate">{song.titleEn}</span>
      </nav>

      {/* SONG KNOWLEDGE GRAPH HERO BANNER */}
      <section className="no-print glass-panel rounded-3xl p-5 sm:p-8 lg:p-10 border border-white/15 bg-gradient-to-br from-[#0F1523] via-[#080B12] to-[#162033] relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-20 w-80 h-80 bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 right-0 w-80 h-80 bg-purple-500/12 blur-[120px] rounded-full pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-15 blur-3xl scale-110 pointer-events-none"
          style={{
            backgroundImage: `url(${song.coverUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        {/* Album Cover Art */}
        <div className="lg:col-span-4 relative group flex justify-center z-10">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-cyan-500/25 via-emerald-400/15 to-purple-500/25 blur-xl opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none"
            />
            <img
              src={song.coverUrl}
              alt={song.titleEn}
              className="relative w-48 h-48 sm:w-64 sm:h-64 rounded-2xl object-cover shadow-2xl border border-white/20 group-hover:scale-[1.02] transition-transform duration-300"
            />
            <div className="absolute top-3 right-3 px-3 py-1 bg-slate-950/85 backdrop-blur-md border border-cyan-400/35 rounded-full text-xs font-mono font-bold text-cyan-300 shadow-lg">
              Key: {song.keySignature}
            </div>
          </div>
        </div>

        {/* Knowledge Details */}
        <div className="lg:col-span-8 space-y-5 sm:space-y-6 relative z-10 min-w-0">
          {/* Metadata Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 bg-cyan-500/15 text-cyan-200 border border-cyan-400/30 rounded-full text-xs font-semibold">
              {song.genre}
            </span>
            <span className="px-3 py-1 bg-emerald-500/15 text-emerald-200 border border-emerald-400/30 rounded-full text-xs font-semibold">
              {song.language}
            </span>
            <div className="flex items-center gap-1 px-3 py-1 bg-amber-500/15 text-amber-200 border border-amber-400/30 rounded-full text-xs font-bold tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{song.rating} / 5.0</span>
            </div>
            {song.releaseYear > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/[0.06] border border-white/10 rounded-full text-xs text-slate-300 tabular-nums">
                <Calendar className="w-3 h-3 text-slate-400" />
                {song.releaseYear}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/[0.06] border border-white/10 rounded-full text-xs text-slate-300 font-mono tabular-nums">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatDuration(song.durationSec)} · {song.tempoBpm} BPM
            </span>
          </div>

          {/* English & Sinhala Titles */}
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight font-outfit leading-[1.15]">
              {song.titleEn}
            </h1>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold font-sinhala-title gradient-text-cyan-emerald pt-0.5">
              {song.titleSi}
            </p>
          </div>

          {/* Creators & Credits Network */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
            {primaryArtist?.slug ? (
              <Link
                href={`/artists/${primaryArtist.slug}`}
                className="space-y-1 p-3.5 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-400/30 rounded-xl transition-colors min-w-0 block"
              >
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Vocalist
                </span>
                <div className="font-semibold text-white truncate">{primaryArtist.nameEn}</div>
                <div className="font-sinhala text-[11px] text-cyan-400 truncate leading-snug">
                  {primaryArtist.nameSi || ''}
                </div>
              </Link>
            ) : (
              <div className="space-y-1 p-3.5 bg-white/[0.05] border border-white/10 rounded-xl min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Vocalist</span>
                <div className="font-semibold text-white truncate">{primaryArtist?.nameEn || '—'}</div>
              </div>
            )}

            {primaryComposer?.slug ? (
              <Link
                href={`/artists/${primaryComposer.slug}`}
                className="space-y-1 p-3.5 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-400/30 rounded-xl transition-colors min-w-0 block"
              >
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Composer
                </span>
                <div className="font-semibold text-white truncate">{primaryComposer.nameEn}</div>
                <div className="font-sinhala text-[11px] text-cyan-400 truncate leading-snug">
                  {primaryComposer.nameSi || ''}
                </div>
              </Link>
            ) : (
              <div className="space-y-1 p-3.5 bg-white/[0.05] border border-white/10 rounded-xl min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Composer</span>
                <div className="font-semibold text-white truncate">{primaryComposer?.nameEn || '—'}</div>
              </div>
            )}

            {primaryLyricist?.slug ? (
              <Link
                href={`/artists/${primaryLyricist.slug}`}
                className="space-y-1 p-3.5 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-400/30 rounded-xl transition-colors min-w-0 block"
              >
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Lyricist
                </span>
                <div className="font-semibold text-white truncate">{primaryLyricist.nameEn}</div>
                <div className="font-sinhala text-[11px] text-cyan-400 truncate leading-snug">
                  {primaryLyricist.nameSi || ''}
                </div>
              </Link>
            ) : (
              <div className="space-y-1 p-3.5 bg-white/[0.05] border border-white/10 rounded-xl min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Lyricist</span>
                <div className="font-semibold text-white truncate">{primaryLyricist?.nameEn || '—'}</div>
              </div>
            )}
          </div>

          {/* External Streaming Links & Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            {song.spotifyUrl && (
              <a
                href={song.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="micro-press px-4 py-2 bg-[#1DB954]/15 hover:bg-[#1DB954]/25 border border-[#1DB954]/40 text-[#1DB954] font-semibold text-xs rounded-xl flex items-center gap-2 transition-colors"
              >
                <span>Listen on Spotify</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {song.youtubeUrl && (
              <a
                href={song.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="micro-press px-4 py-2 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-semibold text-xs rounded-xl flex items-center gap-2 transition-colors"
              >
                <span>Watch on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <SaveToSetlistButton slug={song.slug} title={song.titleEn} />
            <button
              type="button"
              onClick={() => typeof window !== 'undefined' && window.print()}
              className="micro-press px-3.5 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-slate-200 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              title="Print clean black-on-white lyrics or chord sheet"
            >
              <Printer className="w-3.5 h-3.5 text-amber-300" />
              <span>Print Sheet</span>
            </button>
          </div>
        </div>
      </section>

      {/* MODULE WORKSPACE TAB SELECTOR */}
      <div
        role="tablist"
        aria-label="Song knowledge studio modules"
        className="no-print flex items-center gap-2 border-b border-white/10 pb-4 overflow-x-auto no-scrollbar"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'lyrics'}
          onClick={() => setActiveTab('lyrics')}
          className={`micro-press flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'lyrics'
              ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900/90 text-slate-300 hover:text-white border border-white/10 hover:border-white/20'
          }`}
        >
          <Music className="w-4 h-4" /> Lyrics &amp; Translation
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chords'}
          onClick={() => setActiveTab('chords')}
          className={`micro-press flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'chords'
              ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900/90 text-slate-300 hover:text-white border border-white/10 hover:border-white/20'
          }`}
        >
          <Guitar className="w-4 h-4" /> Guitar Chords Studio
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'karaoke'}
          onClick={() => setActiveTab('karaoke')}
          className={`micro-press flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'karaoke'
              ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900/90 text-slate-300 hover:text-white border border-white/10 hover:border-white/20'
          }`}
        >
          <Mic2 className="w-4 h-4" /> Karaoke Player Mode
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'story'}
          onClick={() => setActiveTab('story')}
          className={`micro-press flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
            activeTab === 'story'
              ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900/90 text-slate-300 hover:text-white border border-white/10 hover:border-white/20'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Song Story &amp; Trivia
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
          artistName={primaryArtist?.nameEn}
        />
      )}

      {activeTab === 'story' && (
        <div className="glass-panel print-sheet rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
            <Sparkles className="w-4 h-4" /> Historical Context &amp; Behind-the-Song
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white font-outfit">
            The Story Behind {song.titleEn}
          </h3>
          <p className="text-slate-200 leading-relaxed text-sm sm:text-[15px] font-sinhala">
            {song.storyBehind}
          </p>
        </div>
      )}

      <AdSlot slotLabel="Sponsored · CeyLyrics Free Tier" />
      <AffiliateGearStrip suggestedCapo={song.suggestedCapo} />
    </div>
  );
}
