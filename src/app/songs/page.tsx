'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Music, Guitar, Mic2, Star, Filter, Volume2, ChevronLeft, ChevronRight, Sparkles, Download } from 'lucide-react';
import { MOCK_SONGS, Song } from '@/data/mockData';
import { matchesPhonetically } from '@/lib/transliterate';

const GENRES = [
  'ALL',
  'Sarala Gee',
  'Sinhala Pop Classics',
  'Romantic Pop',
  'Melancholic Ballad / Indie Pop',
  'Contemporary Pop',
  'Calypso & Baila'
];

const ERAS = [
  { label: 'All Eras', value: 'ALL' },
  { label: 'Golden Era (1960s-70s)', value: 'GOLDEN' },
  { label: '80s - 90s Renaissance', value: '80S90S' },
  { label: '2000s Pop & Rock', value: '2000S' },
  { label: '2015 - 2026 Modern Indie', value: 'MODERN' }
];

function SongsDirectoryContent() {
  const urlSearchParams = useSearchParams();
  const initialGenre = urlSearchParams.get('genre') || 'ALL';
  const initialSearch = urlSearchParams.get('search') || urlSearchParams.get('q') || '';

  const [selectedGenre, setSelectedGenre] = useState<string>(initialGenre);
  const [selectedEra, setSelectedEra] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(MOCK_SONGS.length);
  const [songs, setSongs] = useState<Song[]>(MOCK_SONGS);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync URL query params if user navigates via /genres or header link
  useEffect(() => {
    const g = urlSearchParams.get('genre') || 'ALL';
    const q = urlSearchParams.get('search') || urlSearchParams.get('q') || '';
    setSelectedGenre(g);
    if (q) setSearchQuery(q);
    setPage(1);
  }, [urlSearchParams]);

  // Fetch from /api/songs (debounced + AbortController to prevent keystroke storms & races)
  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    setIsLoading(true);

    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', '18');
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (selectedGenre !== 'ALL') params.set('genre', selectedGenre);
      if (selectedEra !== 'ALL') params.set('era', selectedEra);

      fetch(`/api/songs?${params.toString()}`, { signal: controller.signal })
        .then(res => res.json())
        .then(data => {
          if (isMounted && data.success) {
            const list: Song[] = data.songs || [];
            setSongs(list);
            setTotalPages(Math.max(1, data.totalPages || 1));
            setTotalCount(data.total ?? list.length);
          }
        })
        .catch(err => {
          if (err?.name === 'AbortError') return;
          console.error('API song load error:', err);
          const local = MOCK_SONGS.filter(s => {
            const matchGenre = selectedGenre === 'ALL' || s.genre.toLowerCase().includes(selectedGenre.toLowerCase());
            const matchEra =
              selectedEra === 'ALL' ||
              (selectedEra === 'GOLDEN' && s.releaseYear < 1980) ||
              (selectedEra === '80S90S' && s.releaseYear >= 1980 && s.releaseYear < 2000) ||
              (selectedEra === '2000S' && s.releaseYear >= 2000 && s.releaseYear < 2015) ||
              (selectedEra === 'MODERN' && s.releaseYear >= 2015);
            const matchQuery = !searchQuery.trim() ||
              s.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
              s.titleSi.includes(searchQuery) ||
              matchesPhonetically(s.titleSi, searchQuery) ||
              s.artists.some(a => a.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) || matchesPhonetically(a.nameSi, searchQuery));
            return matchGenre && matchEra && matchQuery;
          });
          setSongs(local);
          setTotalPages(1);
          setTotalCount(local.length);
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
  }, [searchQuery, selectedGenre, selectedEra, page]);

  // Reset page to 1 when search or filters change
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPage(1);
  };

  const handleGenreChange = (g: string) => {
    setSelectedGenre(g);
    setPage(1);
  };

  const handleEraChange = (era: string) => {
    setSelectedEra(era);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header with Dataset Info */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sri Lankan National Music & Lyrics Archive</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit">
            Song Knowledge Catalog
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Explore <strong>{totalCount} verified Sri Lankan songs</strong> with Sinhala lyrics, Singlish romanization, ChordPro charts, audio playback, and synchronized karaoke.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/api/dataset?export=true"
            download="ceylyrics-dataset.json"
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 rounded-xl text-xs font-semibold shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Dataset (JSON)</span>
          </a>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
        
        {/* Search & Era Selector */}
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative w-full md:flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search in Sinhala or Singlish (e.g. 'mandarame', 'සඳ තනිවෙලා', 'clarence')..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Era Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto shrink-0 pb-1 md:pb-0">
            {ERAS.map((e) => (
              <button
                key={e.value}
                onClick={() => handleEraChange(e.value)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedEra === e.value
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900/90 text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>

        {/* Genre Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto w-full pt-1">
          <Filter className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Genre:</span>
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => handleGenreChange(g)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                selectedGenre === g
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-white/5'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

      </div>

      {/* Grid of Songs */}
      {isLoading ? (
        <div className="py-24 text-center space-y-3">
          <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono">Loading Sri Lankan Music Archive...</p>
        </div>
      ) : songs.length === 0 ? (
        <div className="py-20 text-center glass-panel rounded-2xl border border-white/10 p-8 space-y-3">
          <Music className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No matching songs found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try searching with a different Sinhala phrase or Singlish spelling, or switch the Era/Genre filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {songs.map((song) => (
            <div
              key={song.id}
              className="glass-panel glass-panel-hover rounded-2xl p-5 border border-white/10 flex flex-col justify-between space-y-4 group transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="relative shrink-0">
                  <img
                    src={song.coverUrl}
                    alt={song.titleEn}
                    className="w-20 h-20 rounded-xl object-cover shadow-lg border border-white/10 group-hover:scale-105 transition-transform"
                  />
                  {song.audioUrl && (
                    <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 p-1 rounded-full shadow-lg" title="Real Audio Playback available">
                      <Volume2 className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 rounded text-[10px] font-bold">
                      {song.genre}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {song.releaseYear}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white truncate group-hover:text-cyan-400 transition-colors">
                    {song.titleEn}
                  </h3>
                  <p className="text-xs font-sinhala text-cyan-400 truncate">{song.titleSi}</p>
                  <p className="text-xs text-slate-400 truncate">{song.artists[0]?.nameEn || 'Sri Lankan Legends'}</p>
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
                  <span>{song.rating.toFixed(2)}</span>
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
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="flex items-center gap-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 rounded-xl text-xs font-semibold text-slate-300 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs text-slate-400 font-mono px-3">
            Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong>
          </span>

          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="flex items-center gap-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 rounded-xl text-xs font-semibold text-slate-300 transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}

export default function SongsDirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-slate-400 text-sm">
          Loading song catalog...
        </div>
      }
    >
      <SongsDirectoryContent />
    </Suspense>
  );
}
