import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';
import { MOCK_ARTICLES } from '@/data/mockData';

export const metadata: Metadata = {
  title: 'Sri Lankan Music Encyclopedia',
  description: 'In-depth research covering Sri Lankan musical traditions, Sarala Gee, instruments, and historical eras.',
  alternates: { canonical: '/encyclopedia' },
};

export default function EncyclopediaPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-xs">
          <BookOpen className="w-4 h-4" /> Academic Research & History
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
          Sri Lankan Music Encyclopedia
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl">
          Wikipedia-quality research covering musical traditions, instruments, historical eras, and record label archives.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {MOCK_ARTICLES.map((article) => (
          <Link
            key={article.id}
            href={`/encyclopedia/${article.slug}`}
            className="glass-panel glass-panel-hover rounded-3xl overflow-hidden border border-white/10 flex flex-col group block"
          >
            <img
              src={article.imageUrl}
              alt={article.titleEn}
              className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full text-xs font-semibold">
                  {article.category}
                </span>
                <h2 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors font-outfit">
                  {article.titleEn}
                </h2>
                <p className="text-xs font-sinhala text-cyan-400">{article.titleSi}</p>
                <p className="text-slate-300 text-xs leading-relaxed line-clamp-3">
                  {article.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {article.readTimeMinutes} min read
                </span>
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  Read Full Article <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
