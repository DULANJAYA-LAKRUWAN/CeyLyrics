'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Guitar, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { MOCK_SONGS, Song } from '@/data/mockData';
import { AffiliateGearStrip, ProUpgradeBanner } from '@/components/MonetizationWidgets';

export default function ChordsHubPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(MOCK_SONGS.length);
  const [songs, setSongs] = useState<Song[]>(MOCK_SONGS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    setIsLoading(true);

    const timer = setTimeout(() => {
      const params = new URLSearchParams({ page: String(page), limit: '18' });
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      fetch(`/api/songs?${params.toString()}`, { signal: controller.signal })
        .then((res) => res.json())
        .then((data) => {
          if (isMounted && data.success) {
            setSongs(data.songs || []);
            setTotalPages(Math.max(1, data.totalPages || 1));
            setTotalCount(data.total ?? 0);
          }
        })
        .catch((err) => {
          if (err?.name !== 'AbortError') {
            console.error('Chords catalog load error:', err);
          }
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });
    }, searchQuery.trim() ? 220 : 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="glass-panel p-8 rounded-3xl border border-white/15 bg-gradient-to-r from-cyan-950/40 to-slate-950 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
            <Guitar className="w-4 h-4" /> Interactive Chords Studio ({totalCount.toLocaleString()} Songs)
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
            Guitar, Ukulele &amp; Piano Chords
          </h1>
          <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
            Transpose any Sri Lankan song in real-time. Calculate capo positions, switch instrument fingering diagrams, and auto-scroll tabs while playing live.
          </p>
        </div>

        <div className="w-full md:w-80 relative shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search song or artist..."
            className="w-full bg-slate-900/90 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-6 border border-white/10 h-40 animate-pulse bg-white/5" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {songs.map((song) => (
            <div key={song.id} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4 flex flex-col justify-between">
              <div className="flex items-center gap-4">
                <img src={song.coverUrl} alt={song.titleEn} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-white truncate">{song.titleEn}</h3>
                  <p className="text-xs font-sinhala text-cyan-400 truncate">{song.titleSi}</p>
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
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="flex items-center gap-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-white/10 rounded-xl text-xs font-semibold text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-xs text-slate-400 font-mono px-2">
            Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong>
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="flex items-center gap-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-white/10 rounded-xl text-xs font-semibold text-slate-300"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <ProUpgradeBanner />
      <AffiliateGearStrip />
    </div>
  );
}
