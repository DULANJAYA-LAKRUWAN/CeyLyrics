'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  Globe,
  Crown
} from 'lucide-react';
import { MOCK_SONGS, Song } from '@/data/mockData';
import { matchesPhonetically } from '@/lib/transliterate';

export function Navbar() {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [apiResults, setApiResults] = useState<Song[]>([]);

  // Asynchronously query full 1,000+ song dataset when typing
  React.useEffect(() => {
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
  const localMatches = searchQuery.trim() === '' 
    ? [] 
    : MOCK_SONGS.filter(s => 
        s.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.titleSi.includes(searchQuery) ||
        matchesPhonetically(s.titleSi, searchQuery) ||
        matchesPhonetically(s.titleEn, searchQuery) ||
        s.artists.some(a => 
          a.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) || 
          a.nameSi.includes(searchQuery) ||
          matchesPhonetically(a.nameSi, searchQuery)
        )
      );

  // Merge unique results
  const resultMap = new Map<string, Song>();
  localMatches.forEach(s => resultMap.set(s.slug, s));
  apiResults.forEach(s => {
    if (!resultMap.has(s.slug)) resultMap.set(s.slug, s);
  });
  const filteredSongs = Array.from(resultMap.values()).slice(0, 10);


  const navLinks = [
    { href: '/songs', label: 'Explore Songs', icon: Music },
    { href: '/artists', label: 'Artists', icon: User },
    { href: '/chords', label: 'Chords', icon: Guitar },
    { href: '/karaoke', label: 'Karaoke', icon: Mic2 },
    { href: '/encyclopedia', label: 'Encyclopedia', icon: BookOpen },
    { href: '/ai-assistant', label: 'AI Search', icon: Sparkles, highlight: true },
    { href: '/pricing', label: 'Pro', icon: Crown },
    { href: '/admin', label: 'Admin CMS', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-white/10 bg-[#07090E]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <Music className="w-6 h-6 text-slate-950 font-bold" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-outfit font-extrabold text-xl tracking-tight text-white">CEY</span>
              <span className="font-outfit font-extrabold text-xl tracking-tight text-cyan-400">LYRICS</span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-full">AI</span>
            </div>
            <p className="text-[10px] font-sinhala text-slate-400 -mt-1">ශ්‍රී ලාංකේය සංගීත මූලාශ්‍රය</p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                    : link.highlight
                    ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-pink-300 border border-pink-500/30 hover:border-pink-500/50'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${link.highlight ? 'text-pink-400 animate-pulse' : ''}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Global Instant Search Bar */}
        <div className="relative flex-1 max-w-xs hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search lyrics, artists, chords..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900/80 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
            />
          </div>

          {/* Autocomplete Instant Dropdown */}
          {isSearchOpen && filteredSongs.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#0D111A] border border-white/15 rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-2 border-b border-white/5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Instant Song Matches ({filteredSongs.length})
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                {filteredSongs.map((song) => (
                  <Link
                    key={song.id}
                    href={`/songs/${song.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center gap-3 p-2.5 hover:bg-white/5 transition-colors"
                  >
                    <img
                      src={song.coverUrl}
                      alt={song.titleEn}
                      className="w-9 h-9 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{song.titleEn}</div>
                      <div className="text-[11px] font-sinhala text-cyan-400 truncate">{song.titleSi}</div>
                      <div className="text-[10px] text-slate-400">{song.artists[0]?.nameEn}</div>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded border border-white/10">
                      {song.keySignature}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Action Icons & Mobile Menu Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/ai-assistant"
            className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500 text-slate-950 rounded-lg font-semibold text-xs hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Assist</span>
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/5"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#07090E] px-4 py-4 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-white/5"
              >
                <Icon className="w-4 h-4 text-cyan-400" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
