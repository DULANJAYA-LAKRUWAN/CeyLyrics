'use client';

import React from 'react';
import Link from 'next/link';
import { Users, ShieldCheck, ArrowRight, Award } from 'lucide-react';
import { MOCK_ARTISTS } from '@/data/mockData';

export default function ArtistsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit">
          Artists & Masters Directory
        </h1>
        <p className="text-slate-400 text-sm">
          Biographies, discographies, awards, and knowledge graphs for Sri Lanka's greatest vocalists, composers, and lyricists.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_ARTISTS.map((artist) => (
          <Link
            key={artist.id}
            href={`/artists/${artist.slug}`}
            className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/10 space-y-4 group block"
          >
            <div className="flex items-center gap-4">
              <img
                src={artist.photoUrl}
                alt={artist.nameEn}
                className="w-20 h-20 rounded-full object-cover border-2 border-cyan-500/40 group-hover:scale-105 transition-transform"
              />
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-lg font-bold text-white truncate group-hover:text-cyan-400 transition-colors">
                    {artist.nameEn}
                  </h3>
                  {artist.isVerified && <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />}
                </div>
                <p className="text-xs font-sinhala text-cyan-400">{artist.nameSi}</p>
                <span className="inline-block px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] text-slate-300 font-semibold">
                  {artist.primaryRole}
                </span>
              </div>
            </div>

            <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed">
              {artist.biography}
            </p>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>{artist.popularSongsCount} Catalog Songs</span>
              <span className="text-cyan-400 font-semibold flex items-center gap-1">
                View Profile <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
