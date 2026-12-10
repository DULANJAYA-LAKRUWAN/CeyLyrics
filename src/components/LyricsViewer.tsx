'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Languages, 
  Type, 
  Play, 
  Pause, 
  Copy, 
  Check, 
  Printer, 
  Download, 
  Heart, 
  Info, 
  Sparkles,
  BookOpen
} from 'lucide-react';
import { Song } from '@/data/mockData';

interface LyricsViewerProps {
  song: Song;
}

export function LyricsViewer({ song }: LyricsViewerProps) {
  const [activeTab, setActiveTab] = useState<'sinhala' | 'romanized' | 'english'>('sinhala');
  const [fontSize, setFontSize] = useState<number>(18);
  const [isAutoScrolling, setIsAutoScrolling] = useState<boolean>(false);
  const [scrollSpeed, setScrollSpeed] = useState<number>(1.5);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [selectedAnnotation, setSelectedAnnotation] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Loop
  useEffect(() => {
    let animationFrameId: number;

    const scrollStep = () => {
      if (isAutoScrolling && containerRef.current) {
        containerRef.current.scrollTop += scrollSpeed;
        if (
          containerRef.current.scrollTop + containerRef.current.clientHeight >=
          containerRef.current.scrollHeight
        ) {
          setIsAutoScrolling(false);
        } else {
          animationFrameId = requestAnimationFrame(scrollStep);
        }
      }
    };

    if (isAutoScrolling) {
      animationFrameId = requestAnimationFrame(scrollStep);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isAutoScrolling, scrollSpeed]);

  const handleCopy = () => {
    const textToCopy = 
      activeTab === 'sinhala' ? song.lyrics.sinhala :
      activeTab === 'romanized' ? song.lyrics.romanized :
      song.lyrics.english;

    navigator.clipboard.writeText(textToCopy).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(() => {});
  };

  const currentLyricsText = 
    activeTab === 'sinhala' ? song.lyrics.sinhala :
    activeTab === 'romanized' ? song.lyrics.romanized :
    song.lyrics.english;

  return (
    <div className="glass-panel print-sheet rounded-2xl p-6 relative overflow-hidden border border-white/10">
      
      {/* Control Bar Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
        
        {/* Script Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveTab('sinhala')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold font-sinhala transition-all ${
              activeTab === 'sinhala'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            සිංහල අකුරු
          </button>
          <button
            onClick={() => setActiveTab('romanized')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'romanized'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Romanized (Singlish)
          </button>
          <button
            onClick={() => setActiveTab('english')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'english'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            English Translation
          </button>
        </div>

        {/* Action Controls (Font size, Auto-scroll, Copy, Print) */}
        <div className="flex items-center gap-2">
          
          {/* Font Size Adjuster */}
          <div className="flex items-center bg-slate-900/80 px-2 py-1 rounded-lg border border-white/10 text-xs text-slate-300 gap-2">
            <Type className="w-3.5 h-3.5 text-slate-400" />
            <button
              onClick={() => setFontSize((prev) => Math.max(14, prev - 2))}
              className="px-1.5 hover:text-cyan-400 font-bold"
            >
              -
            </button>
            <span className="font-mono text-[11px] px-1">{fontSize}px</span>
            <button
              onClick={() => setFontSize((prev) => Math.min(32, prev + 2))}
              className="px-1.5 hover:text-cyan-400 font-bold"
            >
              +
            </button>
          </div>

          {/* Auto Scroll Toggle */}
          <button
            onClick={() => setIsAutoScrolling(!isAutoScrolling)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              isAutoScrolling
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-white/20'
            }`}
          >
            {isAutoScrolling ? <Pause className="w-3.5 h-3.5 text-emerald-400" /> : <Play className="w-3.5 h-3.5" />}
            <span>Auto Scroll</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="p-2 bg-slate-900/80 text-slate-300 hover:text-white rounded-lg border border-white/10 hover:bg-white/5 transition-colors"
            title="Copy Lyrics"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          {/* Favorite Button */}
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className={`p-2 rounded-lg border transition-colors ${
              isFavorite
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                : 'bg-slate-900/80 border-white/10 text-slate-300 hover:text-white'
            }`}
            title="Bookmark Song"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Lyrics Display Body */}
      <div
        ref={containerRef}
        className="print-lyrics-body max-h-[500px] overflow-y-auto pr-4 space-y-6"
      >
        <div
          style={{ fontSize: `${fontSize}px` }}
          className={`whitespace-pre-line leading-relaxed font-medium transition-all ${
            activeTab === 'sinhala' ? 'font-sinhala text-slate-100' : 'text-slate-200'
          }`}
        >
          {currentLyricsText}
        </div>

        {/* Annotations Section */}
        {song.annotations.length > 0 && (
          <div className="no-print mt-8 pt-6 border-t border-white/10">
            <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4" /> Community & Scholarly Annotations
            </h4>
            <div className="space-y-3">
              {song.annotations.map((ann) => (
                <div
                  key={ann.id}
                  className="p-3 bg-cyan-950/20 border border-cyan-500/20 rounded-xl text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-cyan-300 font-semibold">
                    <span>"{ann.selectedText}"</span>
                    <span className="text-[10px] text-slate-400">By {ann.author}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{ann.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Meaning Summary */}
        <div className="no-print p-4 bg-gradient-to-r from-cyan-950/30 to-purple-950/30 border border-cyan-500/20 rounded-xl flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <span className="font-bold text-cyan-300 uppercase tracking-wider text-[10px]">AI Song Meaning Insight</span>
            <p className="text-slate-300 leading-relaxed font-sinhala">{song.lyrics.meaningSummary}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
