'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Guitar,
  Mic2,
  TrendingUp,
  BookOpen,
  ArrowRight,
  Star,
  Users,
  ShieldCheck,
  Volume2,
  X,
  ChevronRight,
  Disc3,
} from 'lucide-react';
import { MOCK_SONGS, MOCK_ARTISTS, MOCK_ARTICLES, Song } from '@/data/mockData';

interface HomeArtist {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  photoUrl: string;
  isVerified?: boolean;
  genres?: string[];
  songCount?: number;
  primaryRole?: string;
  monthlyListeners?: string | number;
}

export default function HomePage() {
  const router = useRouter();
  const [aiQuery, setAiQuery] = useState('');
  const [stats, setStats] = useState({ totalSongs: 1095, totalArtists: 350 });
  const [featuredSongs, setFeaturedSongs] = useState<Song[]>(MOCK_SONGS);
  const [featuredArtists, setFeaturedArtists] = useState<HomeArtist[]>(MOCK_ARTISTS);

  useEffect(() => {
    fetch('/api/dataset')
      .then((r) => r.json())
      .then((d) => {
        if (d.totalSongs && d.totalArtists) {
          setStats({ totalSongs: d.totalSongs, totalArtists: d.totalArtists });
        }
      })
      .catch(() => {});

    fetch('/api/songs?limit=6')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.songs) && d.songs.length > 0) {
          setFeaturedSongs(d.songs);
        }
      })
      .catch(() => {});

    fetch('/api/artists?limit=3')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.artists) && d.artists.length > 0) {
          setFeaturedArtists(d.artists);
        }
      })
      .catch(() => {});
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/ai-assistant?query=${encodeURIComponent(aiQuery.trim() || 'Kasun Kalhara ballads')}`);
  };

  const quickPrompts = [
    '90s sad Sinhala songs about rain',
    'Songs composed by Victor Ratnayake in Em key',
    'Kasun Kalhara romantic ballads with guitar chords',
    'Sri Lankan Sarala Gee classics by Sekara',
  ];

  return (
    <div className="space-y-16 sm:space-y-20 lg:space-y-24 pb-16 sm:pb-24 overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#0B101C] via-[#07090E] to-[#07090E]">
        {/* Architectural Ambient Grid & Layered Stage Lighting */}
        <div
          aria-hidden="true"
          className="ambient-grid absolute inset-0 opacity-75 pointer-events-none [mask-image:radial-gradient(ellipse_80%_70%_at_50%_25%,#000_35%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -top-12 left-1/2 -translate-x-1/2 w-[320px] sm:w-[680px] h-[280px] sm:h-[380px] bg-cyan-500/18 blur-[120px] rounded-full pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-1/3 left-[12%] w-[220px] sm:w-[420px] h-[200px] sm:h-[260px] bg-purple-500/12 blur-[110px] rounded-full pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-[10%] w-[220px] sm:w-[360px] h-[200px] bg-emerald-500/10 blur-[110px] rounded-full pointer-events-none"
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-7 sm:space-y-9">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-200 text-[11px] sm:text-xs font-semibold shadow-lg shadow-cyan-500/10 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse shrink-0" />
            <span>Sri Lanka&apos;s First AI-Native Music Knowledge Engine</span>
          </div>

          {/* Main Title — High-Contrast English + Sinhala Typographic Pairing */}
          <div className="space-y-4 sm:space-y-5">
            <h1 className="text-[2.15rem] sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white font-outfit leading-[1.12]">
              The Digital Home of <br className="hidden sm:inline" />
              <span className="gradient-text-cyan-emerald font-sinhala-title inline-block pt-1 pb-1">
                ශ්‍රී ලාංකේය සංගීතය
              </span>
            </h1>
            <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base lg:text-[17px] leading-relaxed px-1">
              Explore {stats.totalSongs.toLocaleString()}+ Sri Lankan song knowledge pages. Verified Unicode lyrics, interactive guitar chord transposer, synchronized karaoke, and semantic AI search.
            </p>
          </div>

          {/* AI Conversational Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-cyan-500/20 via-emerald-400/15 to-purple-500/20 blur-xl opacity-70 pointer-events-none"
            />
            <form
              onSubmit={handleHeroSearch}
              className="relative glass-panel p-1.5 sm:p-2 rounded-2xl border border-white/20 focus-within:border-cyan-400/60 focus-within:shadow-[0_0_32px_-6px_rgba(6,182,212,0.4)] transition-all shadow-2xl flex items-center gap-1.5 sm:gap-2"
            >
              <div className="pl-2.5 sm:pl-3 text-cyan-400 shrink-0">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Ask AI: 'Romantic Sinhala acoustic songs from 90s'..."
                aria-label="Ask AI about Sri Lankan songs, chords, or artists"
                className="w-full min-w-0 bg-transparent py-2.5 sm:py-3 px-1.5 sm:px-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              {aiQuery && (
                <button
                  type="button"
                  onClick={() => setAiQuery('')}
                  aria-label="Clear prompt"
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="micro-press px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 hover:brightness-110 transition-all shrink-0 flex items-center gap-1.5 sm:gap-2"
              >
                <span>Search</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </form>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
              <span className="text-slate-400 text-[11px] font-medium">Try searching:</span>
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAiQuery(prompt)}
                  className="micro-press px-3 py-1.5 bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/35 rounded-full text-slate-300 hover:text-cyan-200 text-[11px] transition-all text-left"
                >
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>
          </div>

          {/* Platform Stat Highlights */}
          <div className="pt-6 sm:pt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
            <div className="glass-panel p-4 sm:p-5 rounded-2xl text-center relative overflow-hidden">
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              <div className="text-xl sm:text-2xl font-extrabold text-white font-outfit tabular-nums">
                {stats.totalSongs.toLocaleString()}+
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">Verified Songs</div>
            </div>
            <div className="glass-panel p-4 sm:p-5 rounded-2xl text-center relative overflow-hidden">
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
              <div className="text-xl sm:text-2xl font-extrabold text-cyan-400 font-outfit tabular-nums">
                {stats.totalArtists.toLocaleString()}+
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">Artists &amp; Composers</div>
            </div>
            <div className="glass-panel p-4 sm:p-5 rounded-2xl text-center relative overflow-hidden">
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-400 font-outfit tabular-nums">
                100%
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">Unicode Accuracy</div>
            </div>
            <div className="glass-panel p-4 sm:p-5 rounded-2xl text-center relative overflow-hidden">
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
              <div className="text-xl sm:text-2xl font-extrabold text-amber-400 font-outfit tabular-nums">
                Sub-50ms
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-medium">AI Vector Search</div>
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING SONGS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <TrendingUp className="w-4 h-4" />
              <span>Live Music Knowledge Graph</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1.5 tracking-tight">
              Trending Songs in Sri Lanka
            </h2>
          </div>
          <Link
            href="/songs"
            className="micro-press self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-500/35 text-xs font-semibold text-cyan-300 transition-all"
          >
            <span>View All Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {featuredSongs.map((song) => (
            <div
              key={song.id}
              className="group glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start gap-4">
                <Link href={`/songs/${song.slug}`} className="relative shrink-0 overflow-hidden rounded-xl">
                  <img
                    src={song.coverUrl}
                    alt={song.titleEn}
                    className="w-20 h-20 rounded-xl object-cover shadow-lg border border-white/10 group-hover:scale-105 transition-transform duration-300"
                  />
                  {song.audioUrl && (
                    <div
                      className="absolute -bottom-1 -right-1 bg-emerald-400 text-slate-950 p-1.5 rounded-full shadow-lg ring-2 ring-[#0D111A]"
                      title="Real Audio Playback available"
                    >
                      <Volume2 className="w-3 h-3" />
                    </div>
                  )}
                </Link>
                <div className="space-y-1 min-w-0 flex-1">
                  <span className="inline-block px-2 py-0.5 bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 rounded-md text-[10px] font-bold tracking-wide">
                    {song.genre}
                  </span>
                  <Link href={`/songs/${song.slug}`} className="block">
                    <h3 className="text-base font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                      {song.titleEn}
                    </h3>
                  </Link>
                  <p className="text-xs font-sinhala text-cyan-400 truncate leading-snug">
                    {song.titleSi}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{song.artists[0]?.nameEn}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                  <span>
                    Key: <strong className="text-slate-100">{song.keySignature}</strong>
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="tabular-nums">{song.tempoBpm} BPM</span>
                </div>
                <div className="flex items-center gap-1 text-amber-400 font-bold text-xs tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{song.rating}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-0.5">
                <Link
                  href={`/songs/${song.slug}`}
                  className="micro-press py-2 bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl text-center font-semibold text-xs border border-white/10 hover:border-white/20 transition-all"
                >
                  Lyrics
                </Link>
                <Link
                  href={`/songs/${song.slug}?tab=chords`}
                  className="micro-press py-2 bg-slate-900/90 hover:bg-cyan-500/15 text-cyan-300 rounded-xl text-center font-semibold text-xs border border-white/10 hover:border-cyan-500/35 transition-all flex items-center justify-center gap-1"
                >
                  <Guitar className="w-3.5 h-3.5" /> Chords
                </Link>
                <Link
                  href={`/songs/${song.slug}?tab=karaoke`}
                  className="micro-press py-2 bg-slate-900/90 hover:bg-emerald-500/15 text-emerald-300 rounded-xl text-center font-semibold text-xs border border-white/10 hover:border-emerald-500/35 transition-all flex items-center justify-center gap-1"
                >
                  <Mic2 className="w-3.5 h-3.5" /> Karaoke
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED ARTISTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Users className="w-4 h-4" />
              <span>Masters &amp; Icons</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1.5 tracking-tight">
              Featured Sri Lankan Artistes
            </h2>
          </div>
          <Link
            href="/artists"
            className="micro-press self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/35 text-xs font-semibold text-emerald-300 transition-all"
          >
            <span>Explore All Artists</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {featuredArtists.map((artist) => (
            <Link
              key={artist.id}
              href={`/artists/${artist.slug}`}
              className="glass-panel glass-panel-hover rounded-2xl p-5 flex items-center gap-4 group"
            >
              <div className="relative shrink-0">
                <img
                  src={artist.photoUrl}
                  alt={artist.nameEn}
                  className="w-18 h-18 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-cyan-500/35 group-hover:border-cyan-400 group-hover:scale-105 transition-all shadow-lg"
                />
                {artist.isVerified && (
                  <span
                    className="absolute -bottom-0.5 -right-0.5 bg-[#0B101B] rounded-full p-0.5 border border-cyan-500/40"
                    title="Verified Sri Lankan Artiste"
                  >
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  </span>
                )}
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                    {artist.nameEn}
                  </h3>
                </div>
                <p className="text-xs font-sinhala text-slate-300 truncate leading-snug">
                  {artist.nameSi}
                </p>
                <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-1">
                  <span className="text-emerald-300/90 font-medium">{artist.primaryRole}</span>
                  <span className="text-slate-600">•</span>
                  <span className="tabular-nums">{artist.monthlyListeners} Listeners</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* ENCYCLOPEDIA FEATURE SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:p-10 border border-white/15 bg-gradient-to-br from-[#0F1523] via-[#080B12] to-[#111827] relative overflow-hidden grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Ambient Spotlight */}
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none"
          />

          <div className="space-y-5 sm:space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full text-xs font-semibold">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Sri Lankan Music Encyclopedia</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-outfit leading-tight tracking-tight">
              Preserving Musical History &amp; Cultural Heritage
            </h2>
            <p className="text-slate-300 text-sm sm:text-[15px] leading-relaxed">
              Explore Wikipedia-grade editorial research detailing the evolution of Sarala Gee, Baila rhythms, traditional instruments like the Ravanahatha, and record label archives.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/encyclopedia"
                className="micro-press inline-flex items-center gap-2 px-5 sm:px-6 py-3 bg-white text-slate-950 font-bold text-xs rounded-xl hover:bg-cyan-300 transition-colors shadow-lg"
              >
                <span>Explore Encyclopedia Articles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/chords"
                className="micro-press inline-flex items-center gap-2 px-4 py-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-slate-200 font-semibold text-xs rounded-xl transition-colors"
              >
                <Disc3 className="w-4 h-4 text-cyan-400" />
                <span>Open Chords Hub</span>
              </Link>
            </div>
          </div>

          <div className="space-y-3.5 relative z-10">
            {MOCK_ARTICLES.map((article) => (
              <Link
                key={article.id}
                href={`/encyclopedia/${article.slug}`}
                className="group p-3.5 sm:p-4 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/35 rounded-2xl flex items-center gap-4 transition-all"
              >
                <img
                  src={article.imageUrl}
                  alt={article.titleEn}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/10 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-400">
                    {article.category}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                    {article.titleEn}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{article.excerpt}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
