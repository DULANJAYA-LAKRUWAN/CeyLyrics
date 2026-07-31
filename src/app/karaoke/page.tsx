'use client';

import React from 'react';
import Link from 'next/link';
import { Mic2, Play, Sparkles } from 'lucide-react';
import { MOCK_SONGS } from '@/data/mockData';

export default function KaraokeHubPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="glass-panel p-8 rounded-3xl border border-white/15 bg-gradient-to-r from-emerald-950/40 to-slate-950 space-y-4">
        <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider text-xs">
          <Mic2 className="w-4 h-4" /> Real-time Synchronized Karaoke
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
          Karaoke Studio & Stage Player
        </h1>
        <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
          Sing along with time-synchronized Sinhala & English transliterated lyrics. Adjust pitch tempo, control playback, and enter fullscreen stage mode.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_SONGS.map((song) => (
          <div key={song.id} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
            <div className="flex items-center gap-4">
              <img src={song.coverUrl} alt={song.titleEn} className="w-16 h-16 rounded-xl object-cover" />
              <div>
                <h3 className="text-base font-bold text-white">{song.titleEn}</h3>
                <p className="text-xs font-sinhala text-emerald-400">{song.titleSi}</p>
                <span className="text-[10px] text-slate-400 font-mono">Time Sync Ready</span>
              </div>
            </div>

            <Link
              href={`/songs/${song.slug}?tab=karaoke`}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-lg shadow-emerald-500/20"
            >
              <Mic2 className="w-4 h-4" />
              <span>Launch Karaoke Mode</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
