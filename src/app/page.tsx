'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Search, 
  Music, 
  Guitar, 
  Mic2, 
  TrendingUp, 
  BookOpen, 
  ArrowRight,
  Star,
  Users,
  ShieldCheck,
  Zap,
  Globe,
  Volume2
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
    "90s sad Sinhala songs about rain",
    "Songs composed by Victor Ratnayake in Em key",
    "Kasun Kalhara romantic ballads with guitar chords",
    "Sri Lankan Sarala Gee classics by Sekara"
  ];

  return (
    <div className="space-y-20 pb-20">
      
      {/* HERO SECTION */}
      <section className="relative pt-16 pb-24 overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#0B0F19] via-[#07090E] to-[#07090E]">
        
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[250px] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-8">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold shadow-lg shadow-cyan-500/10">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span>Sri Lanka's First AI-Native Music Knowledge Engine</span>
          </div>

          {/* Main Title */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white font-outfit leading-tight">
              The Digital Home of <br />
              <span className="gradient-text-cyan-emerald font-sinhala-title">ශ්‍රී ලාංකේය සංගීතය</span>
            </h1>
            <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base leading-relaxed">
              Explore 100,000+ Sinhala & Tamil song knowledge pages. Verified Unicode lyrics, interactive guitar chord transposer, synchronized karaoke, and semantic AI search.
            </p>
          </div>

          {/* AI Conversational Search Bar */}
          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleHeroSearch} className="glass-panel p-2 rounded-2xl border border-white/20 shadow-2xl flex items-center gap-2">
              <div className="pl-3 text-cyan-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Ask AI: e.g. 'Show me romantic Sinhala acoustic songs from 90s'..."
                className="w-full bg-transparent py-3 px-2 text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 hover:scale-105 transition-transform shrink-0 flex items-center gap-2"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
              <span className="text-slate-400 text-[11px]">Try searching:</span>
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => setAiQuery(prompt)}
                  className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-slate-300 text-[11px] transition-colors"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </div>

          {/* Platform Stat Highlights */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-center">
              <div className="text-2xl font-extrabold text-white font-outfit">{stats.totalSongs.toLocaleString()}+</div>
              <div className="text-[11px] text-slate-400 mt-1">Verified Songs</div>
            </div>
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-center">
              <div className="text-2xl font-extrabold text-cyan-400 font-outfit">{stats.totalArtists.toLocaleString()}+</div>
              <div className="text-[11px] text-slate-400 mt-1">Artists &amp; Composers</div>
            </div>
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-center">
              <div className="text-2xl font-extrabold text-emerald-400 font-outfit">100%</div>
              <div className="text-[11px] text-slate-400 mt-1">Unicode Accuracy</div>
            </div>
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-center">
              <div className="text-2xl font-extrabold text-amber-400 font-outfit">Sub-50ms</div>
              <div className="text-[11px] text-slate-400 mt-1">AI Vector Search</div>
            </div>
          </div>

        </div>
      </section>

      {/* TRENDING SONGS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <TrendingUp className="w-4 h-4" /> Live Music Knowledge Graph
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1">
              Trending Songs in Sri Lanka
            </h2>
          </div>
          <Link href="/songs" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            <span>View All Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredSongs.map((song) => (
            <div
              key={song.id}
              className="glass-panel glass-panel-hover rounded-2xl p-5 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start gap-4">
                <div className="relative shrink-0">
                  <img
                    src={song.coverUrl}
                    alt={song.titleEn}
                    className="w-20 h-20 rounded-xl object-cover shadow-lg shrink-0 border border-white/10"
                  />
                  {song.audioUrl && (
                    <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 p-1 rounded-full shadow-lg" title="Real Audio Playback available">
                      <Volume2 className="w-3 h-3" />
                    </div>
                  )}
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 rounded text-[10px] font-bold">
                    {song.genre}
                  </span>
                  <h3 className="text-base font-bold text-white truncate">{song.titleEn}</h3>
                  <p className="text-xs font-sinhala text-cyan-400 truncate">{song.titleSi}</p>
                  <p className="text-xs text-slate-400">{song.artists[0]?.nameEn}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                  <span>Key: <strong className="text-white">{song.keySignature}</strong></span>
                  <span>•</span>
                  <span>{song.tempoBpm} BPM</span>
                </div>
                <div className="flex items-center gap-1 text-amber-400 font-bold text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{song.rating}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <Link
                  href={`/songs/${song.slug}`}
                  className="py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-lg text-center font-semibold text-xs border border-white/10 transition-colors"
                >
                  Lyrics
                </Link>
                <Link
                  href={`/songs/${song.slug}?tab=chords`}
                  className="py-2 bg-slate-900 hover:bg-slate-800 text-cyan-400 rounded-lg text-center font-semibold text-xs border border-white/10 transition-colors flex items-center justify-center gap-1"
                >
                  <Guitar className="w-3 h-3" /> Chords
                </Link>
                <Link
                  href={`/songs/${song.slug}?tab=karaoke`}
                  className="py-2 bg-slate-900 hover:bg-slate-800 text-emerald-400 rounded-lg text-center font-semibold text-xs border border-white/10 transition-colors flex items-center justify-center gap-1"
                >
                  <Mic2 className="w-3 h-3" /> Karaoke
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED ARTISTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Users className="w-4 h-4" /> Masters & Icons
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1">
              Featured Sri Lankan Artistes
            </h2>
          </div>
          <Link href="/artists" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            <span>Explore All Artists</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredArtists.map((artist) => (
            <Link
              key={artist.id}
              href={`/artists/${artist.slug}`}
              className="glass-panel glass-panel-hover rounded-2xl p-5 border border-white/10 flex items-center gap-4 group"
            >
              <img
                src={artist.photoUrl}
                alt={artist.nameEn}
                className="w-20 h-20 rounded-full object-cover border-2 border-cyan-500/40 group-hover:scale-105 transition-transform shadow-lg"
              />
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-white truncate group-hover:text-cyan-400 transition-colors">
                    {artist.nameEn}
                  </h3>
                  {artist.isVerified && <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />}
                </div>
                <p className="text-xs font-sinhala text-slate-300">{artist.nameSi}</p>
                <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-1">
                  <span>{artist.primaryRole}</span>
                  <span>•</span>
                  <span>{artist.monthlyListeners} Listeners</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ENCYCLOPEDIA FEATURE SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 border border-white/15 bg-gradient-to-r from-[#0D111A] via-[#07090E] to-[#111827] relative overflow-hidden grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full text-xs font-semibold">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Sri Lankan Music Encyclopedia</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit leading-tight">
              Preserving Musical History & Cultural Heritage
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed font-sinhala">
              Explore Wikipedia-grade editorial research detailing the evolution of Sarala Gee, Baila rhythms, traditional instruments like the Ravanahatha, and record label archives.
            </p>
            <Link
              href="/encyclopedia"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-950 font-bold text-xs rounded-xl hover:bg-cyan-400 transition-colors shadow-lg"
            >
              <span>Explore Encyclopedia Articles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {MOCK_ARTICLES.map((article) => (
              <Link
                key={article.id}
                href={`/encyclopedia/${article.slug}`}
                className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center gap-4 transition-all block"
              >
                <img
                  src={article.imageUrl}
                  alt={article.titleEn}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-bold text-cyan-400">{article.category}</span>
                  <h4 className="text-xs font-bold text-white truncate">{article.titleEn}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{article.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
