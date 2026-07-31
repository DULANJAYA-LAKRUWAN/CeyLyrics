'use client';

import React from 'react';
import Link from 'next/link';
import { Music, Disc, ArrowRight, Layers } from 'lucide-react';
import { MOCK_SONGS } from '@/data/mockData';

export default function GenresPage() {
  const genresList = [
    {
      name: 'Sarala Gee',
      nameSi: 'සරල ගී සම්ප්‍රදාය',
      description: 'The golden age of Sri Lankan vocal and light classical music. Blending Hindustani Raags with native Sinhala poetry.',
      songCount: '45,000+',
      color: 'from-cyan-500/20 to-emerald-500/20 border-cyan-500/30'
    },
    {
      name: 'Baila & Kapringa',
      nameSi: 'බයිලා සහ කප්‍රිංඥා',
      description: 'High-energy dance music derived from 16th century Portuguese influence and African Kaffir rhythmic traditions.',
      songCount: '18,500+',
      color: 'from-amber-500/20 to-rose-500/20 border-amber-500/30'
    },
    {
      name: 'Contemporary Pop',
      nameSi: 'නූතන සුපිරි ගී',
      description: 'Modern symphonic pop and acoustic crossover created by early 2000s icons like Kasun Kalhara and Bathiya & Santhush.',
      songCount: '24,000+',
      color: 'from-purple-500/20 to-pink-500/20 border-purple-500/30'
    },
    {
      name: 'Nadagam & Folk',
      nameSi: 'නාඩගම් සහ ජනගී',
      description: 'Traditional theatrical folk ballads, harvest songs, and ceremonial drum chants.',
      songCount: '12,000+',
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
          <Layers className="w-4 h-4" /> Musical Spectrum
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
          Sri Lankan Genres & Eras
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl">
          Explore historical evolution, characteristic rhythms, essential compositions, and notable masters for every genre.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {genresList.map((genre, idx) => (
          <div
            key={idx}
            className={`glass-panel p-6 rounded-3xl border bg-gradient-to-br ${genre.color} space-y-4 flex flex-col justify-between`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white font-outfit">{genre.name}</h2>
                <span className="px-3 py-1 bg-white/10 text-white rounded-full text-xs font-mono font-bold">
                  {genre.songCount}
                </span>
              </div>
              <p className="text-xl font-bold font-sinhala-title text-cyan-400">{genre.nameSi}</p>
              <p className="text-slate-300 text-xs leading-relaxed">{genre.description}</p>
            </div>

            <Link
              href={`/songs?genre=${encodeURIComponent(genre.name)}`}
              className="py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-xl font-semibold text-xs flex items-center justify-between transition-colors mt-4"
            >
              <span>Browse {genre.name} Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
