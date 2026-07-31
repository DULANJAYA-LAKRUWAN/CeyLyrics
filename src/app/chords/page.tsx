'use client';

import React from 'react';
import Link from 'next/link';
import { Guitar, RotateCcw, Sliders, ArrowRight } from 'lucide-react';
import { MOCK_SONGS } from '@/data/mockData';

export default function ChordsHubPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="glass-panel p-8 rounded-3xl border border-white/15 bg-gradient-to-r from-cyan-950/40 to-slate-950 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
          <Guitar className="w-4 h-4" /> Interactive Chords Studio
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
          Guitar, Ukulele & Piano Chords
        </h1>
        <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
          Transpose any Sri Lankan song in real-time. Calculate capo positions, switch instrument fingering diagrams, and auto-scroll tabs while playing live.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_SONGS.map((song) => (
          <div key={song.id} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
            <div className="flex items-center gap-4">
              <img src={song.coverUrl} alt={song.titleEn} className="w-16 h-16 rounded-xl object-cover" />
              <div>
                <h3 className="text-base font-bold text-white">{song.titleEn}</h3>
                <p className="text-xs font-sinhala text-cyan-400">{song.titleSi}</p>
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 mt-1">
                  <span>Key: <strong className="text-white">{song.keySignature}</strong></span>
                  <span>• Capo {song.suggestedCapo}</span>
                </div>
              </div>
            </div>

            <Link
              href={`/songs/${song.slug}?tab=chords`}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-lg shadow-cyan-500/20"
            >
              <Guitar className="w-4 h-4" />
              <span>Open Chords Studio</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
