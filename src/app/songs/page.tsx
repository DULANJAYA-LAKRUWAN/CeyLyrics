'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Music, Guitar, Mic2, Star, Filter } from 'lucide-react';
import { MOCK_SONGS } from '@/data/mockData';

export default function SongsDirectoryPage() {
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const genres = ['ALL', 'Sarala Gee', 'Contemporary Pop', 'Baila', 'Light Classical'];

  const filteredSongs = MOCK_SONGS.filter((song) => {
    const matchesGenre = selectedGenre === 'ALL' || song.genre === selectedGenre;
    const matchesSearch =
      searchQuery.trim() === '' ||
      song.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.titleSi.includes(searchQuery) ||
      song.artists.some(a => a.nameEn.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesGenre && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit">
          Song Knowledge Catalog
        </h1>
        <p className="text-slate-400 text-sm">
          Explore over 100,000 verified Sri Lankan songs with multilingual lyrics, guitar chords, and karaoke modes.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, artist, or lyricist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Genre Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <Filter className="w-4 h-4 text-cyan-400 shrink-0" />
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedGenre === g
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

      </div>

      {/* Grid of Songs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredSongs.map((song) => (
          <div
            key={song.id}
            className="glass-panel glass-panel-hover rounded-2xl p-5 border border-white/10 flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start gap-4">
              <img
                src={song.coverUrl}
                alt={song.titleEn}
                className="w-20 h-20 rounded-xl object-cover shadow-lg shrink-0 border border-white/10"
              />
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

    </div>
  );
}
