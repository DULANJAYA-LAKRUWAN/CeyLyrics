'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Music,
  Search,
  Sparkles,
  BookOpen,
  Guitar,
  Mic2,
  User,
  ShieldCheck,
  Menu,
  X,
  Crown,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import { MOCK_SONGS, Song } from '@/data/mockData';
import { matchesPhonetically } from '@/lib/transliterate';

interface NavLinkItem {
  href: string;
  label: string;
  icon: LucideIcon;
  highlight?: boolean;
  isProBadge?: boolean;
}

const NAV_LINKS: NavLinkItem[] = [
  { href: '/songs', label: 'Explore Songs', icon: Music },
  { href: '/artists', label: 'Artists', icon: User },
  { href: '/chords', label: 'Chords', icon: Guitar },
  { href: '/karaoke', label: 'Karaoke', icon: Mic2 },
  { href: '/encyclopedia', label: 'Encyclopedia', icon: BookOpen },
  { href: '/ai-assistant', label: 'AI Search', icon: Sparkles, highlight: true },
  { href: '/pricing', label: 'Pro', icon: Crown, isProBadge: true },
  { href: '/admin', label: 'Admin CMS', icon: ShieldCheck },
];

export function Navbar() {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [apiResults, setApiResults] = useState<Song[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const isRouteActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

  // Close mobile drawer when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open & close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Close desktop search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Asynchronously query full 1,000+ song dataset when typing
  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      return;
    }
    const q = searchQuery.trim();
    if (!q) {
      setApiResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/songs?search=${encodeURIComponent(q)}&limit=8`);
        if (res.ok) {
          const data = await res.json();
          if (data.songs) {
            setApiResults(data.songs);
          }
        }
      } catch {
        // Fallback silently
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, pathname]);

  if (pathname.startsWith('/admin')) {
    return null;
  }

  // Combine local instant phonetic matches + api results
  const localMatches =
    searchQuery.trim() === ''
      ? []
      : MOCK_SONGS.filter(
          (s) =>
            s.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.titleSi.includes(searchQuery) ||
            matchesPhonetically(s.titleSi, searchQuery) ||
            matchesPhonetically(s.titleEn, searchQuery) ||
            s.artists.some(
              (a) =>
                a.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                a.nameSi.includes(searchQuery) ||
                matchesPhonetically(a.nameSi, searchQuery)
            )
        );

  // Merge unique results
  const resultMap = new Map<string, Song>();
  localMatches.forEach((s) => resultMap.set(s.slug, s));
  apiResults.forEach((s) => {
    if (!resultMap.has(s.slug)) resultMap.set(s.slug, s);
  });
  const filteredSongs = Array.from(resultMap.values()).slice(0, 10);

  return (
    <header className="no-print sticky top-0 z-50 border-b border-white/10 bg-[#07090E]/82 backdrop-blur-2xl shadow-[0_8px_32px_-12px_rgba(0,0,0,0.75)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-sky-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/25 group-hover:scale-105 group-active:scale-95 transition-transform">
            <Music className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950 font-bold" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-outfit font-extrabold text-lg sm:text-xl tracking-tight text-white">
                CEY
              </span>
              <span className="font-outfit font-extrabold text-lg sm:text-xl tracking-tight text-cyan-400">
                LYRICS
              </span>
              <span className="px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 rounded-full leading-none">
                AI
              </span>
            </div>
            <p className="text-[10px] font-sinhala text-slate-400 -mt-0.5 leading-tight hidden xs:block sm:block">
              ශ්‍රී ලාංකේය සංගීත මූලාශ්‍රය
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = isRouteActive(link.href);

            if (link.isProBadge) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`micro-press flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 border-amber-200 shadow-lg shadow-amber-500/30'
                      : 'bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-yellow-500/15 text-amber-200 border-amber-400/40 hover:border-amber-300/70 hover:bg-amber-500/25 shadow-[0_0_20px_-8px_rgba(245,158,11,0.55)]'
                  }`}
                >
                  <Crown
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-slate-950 fill-slate-950/20' : 'text-amber-300'
                    }`}
                  />
                  <span>{link.label}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive ? 'bg-slate-950' : 'bg-amber-400 animate-pulse'
                    }`}
                  />
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`micro-press relative flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-xs xl:text-[13px] font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? link.highlight
                      ? 'bg-gradient-to-r from-purple-500/25 to-pink-500/25 text-white border border-pink-400/50 shadow-[0_0_20px_-6px_rgba(236,72,153,0.45)]'
                      : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 shadow-[0_0_20px_-8px_rgba(6,182,212,0.5)]'
                    : link.highlight
                    ? 'bg-gradient-to-r from-purple-500/15 to-pink-500/15 text-pink-200 border border-pink-500/30 hover:border-pink-400/55 hover:text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0 ${
                    isActive
                      ? link.highlight
                        ? 'text-pink-300'
                        : 'text-cyan-400'
                      : link.highlight
                      ? 'text-pink-400'
                      : 'text-slate-400'
                  }`}
                />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Global Instant Search Bar (Tablet & Desktop) */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-xs hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search lyrics, artists, chords..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              aria-label="Search lyrics, artists, or chords"
              className="w-full pl-9 pr-8 py-2 bg-slate-900/85 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setApiResults([]);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Autocomplete Instant Dropdown */}
          <AnimatePresence>
            {isSearchOpen && searchQuery.trim().length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="absolute top-full left-0 right-0 mt-2 bg-[#0B101B]/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl shadow-black/70 overflow-hidden z-50"
              >
                <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <span>Instant Song Matches ({filteredSongs.length})</span>
                  <span className="text-cyan-400 font-mono">PHONETIC + AI</span>
                </div>

                {filteredSongs.length > 0 ? (
                  <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                    {filteredSongs.map((song) => (
                      <Link
                        key={song.id}
                        href={`/songs/${song.slug}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="flex items-center gap-3 p-2.5 hover:bg-white/[0.06] transition-colors group"
                      >
                        <img
                          src={song.coverUrl}
                          alt={song.titleEn}
                          className="w-9 h-9 rounded-lg object-cover border border-white/10 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-white truncate group-hover:text-cyan-300 transition-colors">
                            {song.titleEn}
                          </div>
                          <div className="text-[11px] font-sinhala text-cyan-400 truncate leading-snug">
                            {song.titleSi}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {song.artists[0]?.nameEn}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-800/90 text-cyan-300 rounded border border-white/10 shrink-0">
                          {song.keySignature}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center space-y-2">
                    <p className="text-xs text-slate-400">
                      No exact match for &ldquo;{searchQuery}&rdquo;
                    </p>
                    <Link
                      href={`/ai-assistant?query=${encodeURIComponent(searchQuery)}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI Semantic Search</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Action Icons & Mobile Menu Button */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/ai-assistant"
            className="micro-press flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:py-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 rounded-xl font-bold text-xs hover:brightness-110 transition-all shadow-lg shadow-cyan-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Assist</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="micro-press lg:hidden p-2 text-slate-200 hover:text-white rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Drawer Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden fixed inset-x-0 top-16 sm:top-18 bottom-0 bg-black/70 backdrop-blur-sm z-40"
              aria-hidden="true"
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden fixed inset-x-0 top-16 sm:top-18 z-50 border-b border-white/15 bg-[#090D16]/95 backdrop-blur-2xl shadow-2xl max-h-[calc(100dvh-4rem)] overflow-y-auto"
            >
              <div className="px-4 py-4 space-y-4">
                {/* Mobile Instant Search */}
                <div className="space-y-2 md:hidden">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search songs, Sinhala lyrics, artists..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-9 py-2.5 bg-slate-900/90 border border-white/15 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/60"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setApiResults([]);
                        }}
                        aria-label="Clear mobile search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {searchQuery.trim().length > 0 && filteredSongs.length > 0 && (
                    <div className="bg-slate-900/90 border border-white/10 rounded-xl divide-y divide-white/5 max-h-52 overflow-y-auto">
                      {filteredSongs.slice(0, 5).map((song) => (
                        <Link
                          key={song.id}
                          href={`/songs/${song.slug}`}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-3 p-2.5 hover:bg-white/5"
                        >
                          <img
                            src={song.coverUrl}
                            alt={song.titleEn}
                            className="w-9 h-9 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-white truncate">
                              {song.titleEn}
                            </div>
                            <div className="text-[11px] font-sinhala text-cyan-400 truncate">
                              {song.titleSi}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-800 text-cyan-300 rounded">
                            {song.keySignature}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile Navigation Links */}
                <nav aria-label="Mobile navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {NAV_LINKS.map((link) => {
                    const Icon = link.icon;
                    const isActive = isRouteActive(link.href);

                    if (link.isProBadge) {
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`micro-press flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold border transition-all ${
                            isActive
                              ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 border-amber-200'
                              : 'bg-gradient-to-r from-amber-500/15 to-yellow-500/10 text-amber-200 border-amber-400/35'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Crown
                              className={`w-4 h-4 ${
                                isActive ? 'text-slate-950' : 'text-amber-300'
                              }`}
                            />
                            <span>CeyLyrics {link.label}</span>
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-slate-950/15 text-slate-950'
                                : 'bg-amber-400/20 text-amber-300'
                            }`}
                          >
                            Stage Tools
                          </span>
                        </Link>
                      );
                    }

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`micro-press flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium border transition-all ${
                          isActive
                            ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                            : link.highlight
                            ? 'bg-gradient-to-r from-purple-500/15 to-pink-500/15 text-pink-200 border-pink-500/25'
                            : 'text-slate-200 border-transparent hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`w-4 h-4 ${
                              isActive
                                ? 'text-cyan-400'
                                : link.highlight
                                ? 'text-pink-400'
                                : 'text-cyan-400/80'
                            }`}
                          />
                          <span>{link.label}</span>
                        </span>
                        {isActive && (
                          <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
