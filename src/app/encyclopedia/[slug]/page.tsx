import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, Calendar, CheckCircle2, ArrowLeft } from 'lucide-react';
import { MOCK_ARTICLES } from '@/data/mockData';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = MOCK_ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: 'Article Not Found' };
  return {
    title: `${article.titleEn} (${article.titleSi})`,
    description: article.excerpt,
    alternates: { canonical: `/encyclopedia/${article.slug}` },
    openGraph: {
      title: article.titleEn,
      description: article.excerpt,
      type: 'article',
      images: article.imageUrl ? [{ url: article.imageUrl, alt: article.titleEn }] : undefined,
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = MOCK_ARTICLES.find(a => a.slug === slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <Link href="/encyclopedia" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Back to Encyclopedia
      </Link>

      <div className="space-y-4">
        <span className="px-3.5 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full text-xs font-semibold">
          {article.category}
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit leading-tight">
          {article.titleEn}
        </h1>
        <p className="text-2xl font-bold font-sinhala-title text-cyan-400">
          {article.titleSi}
        </p>

        <div className="flex items-center gap-4 text-xs text-slate-400 border-y border-white/10 py-3">
          <span>By {article.author}</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {article.publishedDate}</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {article.readTimeMinutes} min read</span>
        </div>
      </div>

      <img src={article.imageUrl} alt={article.titleEn} className="w-full h-80 object-cover rounded-3xl border border-white/10 shadow-2xl" />

      {/* Key Takeaways Box */}
      <div className="p-6 bg-amber-950/20 border border-amber-500/30 rounded-2xl space-y-3">
        <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider">Key Takeaways</h3>
        <ul className="space-y-2 text-xs text-slate-200">
          {article.keyTakeaways.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Content */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 whitespace-pre-line text-slate-200 leading-relaxed font-sinhala text-sm sm:text-base space-y-4">
        {article.content}
      </div>

    </div>
  );
}
