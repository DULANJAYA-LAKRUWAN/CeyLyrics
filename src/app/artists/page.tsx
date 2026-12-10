'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, ShieldCheck, ArrowRight, Search, ChevronLeft, ChevronRight, Music } from 'lucide-react';
import { MOCK_ARTISTS } from '@/data/mockData';

interface DirectoryArtist {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  primaryRole: string;
  isVerified: boolean;
  photoUrl: string;
  biography: string;
  songCount: number;
  genres: string[];
}

export default function ArtistsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(MOCK_ARTISTS.length);
  const [artists, setArtists] = useState<DirectoryArtist[]>(() =>
    MOCK_ARTISTS.map((a) => ({
      id: a.id,
      slug: a.slug,
      nameEn: a.nameEn,
      nameSi: a.nameSi,
      primaryRole: a.primaryRole,
      isVerified: a.isVerified,
      photoUrl: a.photoUrl,
      biography: a.biography,
      songCount: a.popularSongsCount,
      genres: [],
    }))
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    setIsLoading(true);

    const timer = setTimeout(() => {
      const params = new URLSearchParams({ page: String(page), limit: '24' });
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      fetch(`/api/artists?${params.toString()}`, { signal: controller.signal })
        .then((res) => res.json())
        .then((data) => {
          if (isMounted && data.success) {
            setArtists(data.artists || []);
            setTotalPages(Math.max(1, data.totalPages || 1));
            setTotalCount(data.total ?? 0);
          }
        })
        .catch((err) => {
          if (err?.name !== 'AbortError') {
            console.error('Failed to load artists:', err);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            <Users className="w-3.5 h-3.5" />
            <span>{totalCount.toLocaleString()} Indexed Artists &amp; Composers</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit">
            Artists &amp; Masters Directory
          </h1>
          <p className="text-slate-400 text-sm">
            Biographies, discographies, and knowledge graphs for Sri Lanka&apos;s vocalists, composers, and lyricists.
          </p>
        </div>

        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search artist (Sinhala / Singlish)..."
            className="w-full bg-slate-900/90 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-6 border border-white/10 h-52 animate-pulse bg-white/5" />
          ))}
        </div>
      ) : artists.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 border border-white/10 text-center space-y-2">
          <Music className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-300 font-semibold">No artists matched &ldquo;{searchQuery}&rdquo;</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setPage(1);
            }}
            className="text-xs text-cyan-400 hover:underline"
          >
            Reset search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {artists.map((artist) => (
            <Link
              key={artist.slug}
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
                  <p className="text-xs font-sinhala text-cyan-400 truncate">{artist.nameSi}</p>
                  <span className="inline-block px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] text-slate-300 font-semibold">
                    {artist.primaryRole}
                  </span>
                </div>
              </div>

              <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed">
                {artist.biography}
              </p>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span>{artist.songCount} Catalog Songs</span>
                <span className="text-cyan-400 font-semibold flex items-center gap-1">
                  View Profile <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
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
    </div>
  );
}
