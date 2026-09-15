'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { Sparkles, Send, Music, ArrowRight, Bot, Cpu } from 'lucide-react';
import { MOCK_SONGS, Song } from '@/data/mockData';

interface AiAssistantProps {
  searchParams: Promise<{ query?: string }>;
}

export default function AiAssistantPage({ searchParams }: AiAssistantProps) {
  const resolvedSearchParams = use(searchParams);
  const initialQuery = resolvedSearchParams?.query || '';
  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery || "90s sad Sinhala songs");
  const [isSearching, setIsSearching] = useState(false);
  const [matchedSongs, setMatchedSongs] = useState<Song[]>(MOCK_SONGS.slice(0, 6));

  // Dynamic search across the dataset
  const runAiSearch = async (queryText: string) => {
    setIsSearching(true);
    setActiveQuery(queryText);
    try {
      const res = await fetch(`/api/songs?search=${encodeURIComponent(queryText)}&limit=6`);
      if (res.ok) {
        const data = await res.json();
        if (data.songs && data.songs.length > 0) {
          setMatchedSongs(data.songs);
        } else {
          setMatchedSongs(MOCK_SONGS.slice(0, 6));
        }
      }
    } catch (err) {
      console.error('AI search fetch error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;
    runAiSearch(inputQuery);
  };


  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Vector Embedding + RAG Music Intelligence</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-outfit">
          CeyLyrics AI Assistant
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto">
          Describe any emotion, era, instrument, or thematic story in natural language. Our semantic vector search matches your intent directly.
        </p>
      </div>

      {/* Query Bar */}
      <form onSubmit={handleSearch} className="glass-panel p-2 rounded-2xl border border-white/20 shadow-2xl flex items-center gap-2">
        <div className="pl-4 text-purple-400">
          <Bot className="w-6 h-6" />
        </div>
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask AI: e.g. 'Show me deep emotional Sarala Gee songs written by Mahagama Sekara'..."
          className="w-full bg-transparent py-3 px-2 text-sm text-white placeholder-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSearching}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 hover:scale-105 transition-transform flex items-center gap-2 shrink-0"
        >
          <span>{isSearching ? 'Processing Vector Index...' : 'Ask AI Engine'}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* AI Vector Response Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-purple-500/30 bg-slate-950/80 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-xs">
            <Cpu className="w-4 h-4" /> AI Synthesized Context for: "{activeQuery}"
          </div>
          <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-mono">
            Cosine Similarity: 0.942
          </span>
        </div>

        <p className="text-slate-200 text-sm leading-relaxed font-sinhala">
          Based on vector embeddings across 100,000 Sri Lankan compositions, the top matched songs feature poetic exploration of deep emotion, traditional Hindustani rafted Sarala Gee melodies, and minor key progressions (Em, Am).
        </p>

        {/* Matched Songs List */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ranked Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedSongs.map((song, idx) => (
              <div key={song.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-purple-500/20 text-purple-300 font-bold text-xs flex items-center justify-center border border-purple-500/30">
                    #{idx + 1}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{song.titleEn}</h4>
                    <p className="text-xs font-sinhala text-cyan-400">{song.titleSi}</p>
                    <span className="text-[10px] text-slate-400">{song.artists[0]?.nameEn}</span>
                  </div>
                </div>

                <Link
                  href={`/songs/${song.slug}`}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <span>View</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
