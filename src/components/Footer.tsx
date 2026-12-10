'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Music, Heart, Globe, Shield, Github, Twitter, Youtube, Sparkles } from 'lucide-react';

export function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) {
    return null;
  }
  return (
    <footer className="bg-[#05070B] border-t border-white/10 text-slate-400 text-xs py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center text-slate-950 font-bold">
              <Music className="w-5 h-5" />
            </div>
            <span className="font-outfit font-extrabold text-lg text-white">CEYLYRICS</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed font-sinhala">
            ශ්‍රී ලංකාවේ ප්‍රථම සහ එකම කෘත්‍රිම බුද්ධි බලගැන්වූ සංගීත පදමාලා, කෝඩ්ස් සහ සංගීත විශ්වකෝෂ වේදිකාව.
          </p>
          <div className="flex items-center gap-3 text-slate-400">
            <Link href="/ai-assistant" className="hover:text-cyan-400 transition-colors" title="AI Semantic Search">
              <Sparkles className="w-4 h-4" />
            </Link>
            <Link href="/karaoke" className="hover:text-cyan-400 transition-colors" title="Karaoke Studio">
              <Youtube className="w-4 h-4" />
            </Link>
            <a
              href="https://github.com/DULANJAYA-LAKRUWAN/CeyLyrics"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-400 transition-colors"
              title="CeyLyrics on GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Column 2: Platform Modules */}
        <div>
          <h4 className="text-white font-semibold mb-3 uppercase tracking-wider text-[11px]">Platform</h4>
          <ul className="space-y-2">
            <li><Link href="/songs" className="hover:text-white transition-colors">Song Knowledge Pages</Link></li>
            <li><Link href="/artists" className="hover:text-white transition-colors">Artists & Composers</Link></li>
            <li><Link href="/chords" className="hover:text-white transition-colors">Guitar & Piano Chords</Link></li>
            <li><Link href="/karaoke" className="hover:text-white transition-colors">Karaoke Studio</Link></li>
            <li><Link href="/encyclopedia" className="hover:text-white transition-colors">Music Encyclopedia</Link></li>
            <li><Link href="/pricing" className="hover:text-amber-300 transition-colors font-semibold text-amber-400">CeyLyrics Pro &amp; Pricing</Link></li>
            <li><Link href="/submit" className="hover:text-cyan-400 transition-colors">Submit Lyrics &amp; Chords</Link></li>
          </ul>
        </div>

        {/* Column 3: AI & Features */}
        <div>
          <h4 className="text-white font-semibold mb-3 uppercase tracking-wider text-[11px]">AI & Innovation</h4>
          <ul className="space-y-2">
            <li><Link href="/ai-assistant" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-cyan-400" /> Semantic Natural Search</Link></li>
            <li><Link href="/ai-assistant" className="hover:text-white transition-colors">Vector Embedding Search</Link></li>
            <li><Link href="/songs" className="hover:text-white transition-colors">Lyrics Transliteration Engine</Link></li>
            <li><Link href="/api/dataset" className="hover:text-white transition-colors">Open API &amp; Dataset JSON</Link></li>
            <li><Link href="/admin" className="hover:text-white transition-colors">Content Moderation Portal</Link></li>
          </ul>
        </div>

        {/* Column 4: Preserving Cultural Heritage */}
        <div>
          <h4 className="text-white font-semibold mb-3 uppercase tracking-wider text-[11px]">Heritage & Culture</h4>
          <p className="text-slate-400 leading-relaxed mb-4">
            Preserving and organizing 1,095+ Sri Lankan musical compositions with high-fidelity Unicode standards and community-curated accuracy.
          </p>
          <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
            <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-[11px] text-slate-300">WCAG AA Accessible & SEO Rich Schema Verified</span>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
        <p>© 2026 CeyLyrics Platform. All Rights Reserved. Made for Sri Lankan Music.</p>
        <div className="flex items-center gap-4">
          <Link href="/encyclopedia" className="hover:underline">Encyclopedia</Link>
          <Link href="/api/dataset" className="hover:underline">Open Dataset</Link>
          <Link href="/sitemap.xml" className="hover:underline">Sitemap</Link>
        </div>
      </div>
    </footer>
  );
}
