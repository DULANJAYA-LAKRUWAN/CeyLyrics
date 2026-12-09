'use client';

import React, { useState, use, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, Send, ArrowRight, Bot, Cpu, Tag, Crown } from 'lucide-react';
import { Song } from '@/data/mockData';
import { useProStatus } from '@/components/MonetizationWidgets';

const FREE_DAILY_AI_LIMIT = 3;

function getTodayQuotaKey(): string {
  return `ceylyrics_ai_quota_${new Date().toISOString().slice(0, 10)}`;
}

interface AiAssistantProps {
  searchParams: Promise<{ query?: string }>;
}

export default function AiAssistantPage({ searchParams }: AiAssistantProps) {
  const resolvedSearchParams = use(searchParams);
  const initialQuery = resolvedSearchParams?.query || '';
  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery || '90s sad Sinhala songs');
  const [isSearching, setIsSearching] = useState(false);
  const [matchedSongs, setMatchedSongs] = useState<Song[]>([]);
  const [matchedSignals, setMatchedSignals] = useState<string[]>([]);
  const [queriesUsedToday, setQueriesUsedToday] = useState(0);
  const [quotaReached, setQuotaReached] = useState(false);
  const { isPro } = useProStatus();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const count = Number(localStorage.getItem(getTodayQuotaKey()) || '0');
    setQueriesUsedToday(Number.isFinite(count) ? count : 0);
  }, []);

  const runAiSearch = async (queryText: string, countTowardQuota = false) => {
    if (countTowardQuota && !isPro && queriesUsedToday >= FREE_DAILY_AI_LIMIT) {
      setQuotaReached(true);
      return;
    }
    setQuotaReached(false);
    setIsSearching(true);
    setActiveQuery(queryText);
    try {
      const res = await fetch(`/api/ai-search?query=${encodeURIComponent(queryText)}&limit=8`);
      if (res.ok) {
        const data = await res.json();
        setMatchedSongs(Array.isArray(data.songs) ? data.songs : []);
        setMatchedSignals(data.matchedSignals || []);
        if (countTowardQuota && !isPro && typeof window !== 'undefined') {
          const nextCount = queriesUsedToday + 1;
          localStorage.setItem(getTodayQuotaKey(), String(nextCount));
          setQueriesUsedToday(nextCount);
        }
      }
    } catch (err) {
      console.error('AI search fetch error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    runAiSearch(initialQuery || '90s sad Sinhala songs', false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;
    runAiSearch(inputQuery.trim(), true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Semantic + Phonetic Music Intelligence</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
          CeyLyrics AI Assistant
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto">
          Describe any emotion, era, musical key, artist, or Singlish phrase. Our semantic engine ranks matching compositions across the full Sri Lankan archive.
        </p>
      </div>

      <form onSubmit={handleSearch} className="glass-panel p-2 rounded-2xl border border-white/20 shadow-2xl flex items-center gap-2">
        <div className="pl-4 text-purple-400">
          <Bot className="w-6 h-6" />
        </div>
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask AI: e.g. '90s sad Sinhala songs about rain' or 'Amaradeva in Em key'..."
          className="w-full bg-transparent py-3 px-2 text-sm text-white placeholder-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSearching}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 hover:scale-105 transition-transform flex items-center gap-2 shrink-0 disabled:opacity-60"
        >
          <span>{isSearching ? 'Searching Archive...' : 'Ask AI Engine'}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-purple-500/30 bg-slate-950/80 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-xs">
            <Cpu className="w-4 h-4" /> Semantic Context for: &ldquo;{activeQuery}&rdquo;
          </div>
          <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-mono">
            {matchedSongs.length} Ranked Matches
          </span>
        </div>

        {matchedSignals.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {matchedSignals.map((sig, i) => (
              <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-500/15 border border-purple-500/30 rounded-full text-[11px] text-purple-200 font-medium">
                <Tag className="w-3 h-3" /> {sig}
              </span>
            ))}
          </div>
        )}

        <p className="text-slate-200 text-sm leading-relaxed font-sinhala">
          Matched <strong>{matchedSongs.length}</strong> compositions across the CeyLyrics archive for &ldquo;{activeQuery}&rdquo;
          {matchedSignals.length > 0 ? ` using detected signals (${matchedSignals.join(', ')})` : ' using Sinhala & Singlish phonetic ranking'}.
        </p>

        <div className="space-y-4 pt-2">
          {quotaReached && !isPro && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Crown className="w-4 h-4" /> Free Daily Limit Reached ({FREE_DAILY_AI_LIMIT}/{FREE_DAILY_AI_LIMIT} AI queries)
                </p>
                <p className="text-xs text-slate-300">
                  Upgrade to CeyLyrics Pro (LKR 490/mo) for unlimited semantic &amp; phonetic AI queries.
                </p>
              </div>
              <Link href="/pricing" className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold">
                Unlock Unlimited AI
              </Link>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ranked Recommendations</h3>
            {!isPro && (
              <span className="text-[11px] text-slate-400">
                Free AI Queries Today: <strong className="text-cyan-400">{Math.min(queriesUsedToday, FREE_DAILY_AI_LIMIT)}/{FREE_DAILY_AI_LIMIT}</strong>
              </span>
            )}
          </div>

          {matchedSongs.length === 0 && !isSearching ? (
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-3">
              <p className="text-sm text-slate-300">
                No exact matches found for &ldquo;{activeQuery}&rdquo;. Try another mood, artist, or Singlish phrase:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {['90s sad Sinhala', 'Amaradeva Em', 'rain acoustic', 'Mandarame'].map((sample) => (
                  <button
                    key={sample}
                    onClick={() => {
                      setInputQuery(sample);
                      runAiSearch(sample, true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-cyan-300 border border-white/10"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedSongs.map((song, idx) => (
              <div key={song.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-purple-500/20 text-purple-300 font-bold text-xs flex items-center justify-center border border-purple-500/30 shrink-0">
                    #{idx + 1}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{song.titleEn}</h4>
                    <p className="text-xs font-sinhala text-cyan-400 truncate">{song.titleSi}</p>
                    <span className="text-[10px] text-slate-400 truncate block">
                      {song.artists[0]?.nameEn} • {song.releaseYear} • Key {song.keySignature}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/songs/${song.slug}`}
                  className="p-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 rounded-xl transition-colors shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
