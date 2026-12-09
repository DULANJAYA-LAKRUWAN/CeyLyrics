'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';

interface GenreCardMeta {
  nameSi: string;
  description: string;
  color: string;
}

const GENRE_META: Record<string, GenreCardMeta> = {
  'Sarala Gee': {
    nameSi: 'සරල ගී සම්ප්‍රදාය',
    description: 'The golden age of Sri Lankan vocal and light classical music, blending Hindustani Raags with native Sinhala poetry.',
    color: 'from-cyan-500/20 to-emerald-500/20 border-cyan-500/30',
  },
  'Sinhala Pop Classics': {
    nameSi: 'සිංහල පොප් සම්භාව්‍ය ගී',
    description: 'Timeless radio & cassette era melodies from Sri Lanka’s most beloved vocalists.',
    color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
  },
  'Romantic Pop': {
    nameSi: 'ආදරණීය ගීත',
    description: 'Expressive ballads and acoustic love songs spanning classic and contemporary Sri Lankan pop.',
    color: 'from-rose-500/20 to-pink-500/20 border-rose-500/30',
  },
  'Contemporary Pop': {
    nameSi: 'නූතන සුපිරි ගී',
    description: 'Modern symphonic pop, R&B, and acoustic crossover hits.',
    color: 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
  },
  'Melancholic Ballad / Indie Pop': {
    nameSi: 'නූතන ඉන්ඩි ගී',
    description: 'Atmospheric indie ballads and emotional storytelling from Sri Lanka’s new wave.',
    color: 'from-indigo-500/20 to-cyan-500/20 border-indigo-500/30',
  },
  'Calypso & Baila': {
    nameSi: 'බයිලා සහ කැලිප්සෝ',
    description: 'High-energy Sri Lankan 6/8 dance rhythms, acoustic calypso, and celebratory party classics.',
    color: 'from-amber-500/20 to-rose-500/20 border-amber-500/30',
  },
};

export default function GenresPage() {
  const [genresBreakdown, setGenresBreakdown] = useState<Record<string, number>>({});
  const [erasBreakdown, setErasBreakdown] = useState<Record<string, number>>({});
  const [totalSongs, setTotalSongs] = useState<number>(0);

  useEffect(() => {
    fetch('/api/dataset')
      .then((r) => r.json())
      .then((d) => {
        if (d.genresBreakdown) setGenresBreakdown(d.genresBreakdown);
        if (d.erasBreakdown) setErasBreakdown(d.erasBreakdown);
        if (d.totalSongs) setTotalSongs(d.totalSongs);
      })
      .catch((err) => console.error('Failed to load dataset genres:', err));
  }, []);

  const genreEntries = Object.entries(genresBreakdown).sort((a, b) => b[1] - a[1]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
          <Layers className="w-4 h-4" /> Musical Spectrum ({totalSongs.toLocaleString()} Songs Indexed)
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
          Sri Lankan Genres &amp; Eras
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl">
          Explore live catalog counts, musical traditions, and era distributions across the CeyLyrics dataset.
        </p>
      </div>

      {Object.keys(erasBreakdown).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(erasBreakdown).map(([eraLabel, count]) => (
            <div key={eraLabel} className="glass-panel p-4 rounded-2xl border border-white/10">
              <div className="text-xs text-slate-400">{eraLabel}</div>
              <div className="text-2xl font-extrabold text-white font-outfit mt-1">{count.toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {genreEntries.map(([name, count]) => {
          const meta = GENRE_META[name] ?? {
            nameSi: 'ශ්‍රී ලාංකේය සංගීතය',
            description: `Curated Sri Lankan ${name} compositions with verified Sinhala/Singlish lyrics and metadata.`,
            color: 'from-slate-800/40 to-cyan-950/30 border-white/15',
          };

          return (
            <div
              key={name}
              className={`glass-panel p-6 rounded-3xl border bg-gradient-to-br ${meta.color} space-y-4 flex flex-col justify-between`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-bold text-white font-outfit">{name}</h2>
                  <span className="px-3 py-1 bg-white/10 text-white rounded-full text-xs font-mono font-bold shrink-0">
                    {count.toLocaleString()} songs
                  </span>
                </div>
                <p className="text-xl font-bold font-sinhala-title text-cyan-400">{meta.nameSi}</p>
                <p className="text-slate-300 text-xs leading-relaxed">{meta.description}</p>
              </div>

              <Link
                href={`/songs?genre=${encodeURIComponent(name)}`}
                className="py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-xl font-semibold text-xs flex items-center justify-between transition-colors mt-4"
              >
                <span>Browse {name} Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}

        {genreEntries.length === 0 && (
          <div className="col-span-2 glass-panel p-8 rounded-2xl border border-white/10 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>Loading live genre index...</span>
          </div>
        )}
      </div>
    </div>
  );
}
