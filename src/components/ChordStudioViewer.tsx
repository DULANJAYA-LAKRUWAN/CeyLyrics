'use client';

import React, { useState } from 'react';
import { 
  Guitar, 
  RotateCcw, 
  Sliders, 
  Play, 
  Pause, 
  Printer, 
  Layers,
  Sparkles,
  Eye
} from 'lucide-react';
import { parseChordPro, transposeNote } from '@/lib/chordUtils';
import { ChordFingeringVisualizer } from '@/components/ChordFingeringVisualizer';

interface ChordStudioViewerProps {
  chordPro: string;
  originalKey: string;
  suggestedCapo: number;
}

export function ChordStudioViewer({ chordPro, originalKey, suggestedCapo }: ChordStudioViewerProps) {
  const [semitones, setSemitones] = useState<number>(0);
  const [instrument, setInstrument] = useState<'guitar' | 'ukulele' | 'piano'>('guitar');
  const [capo, setCapo] = useState<number>(suggestedCapo);
  const [showFingering, setShowFingering] = useState<boolean>(true);

  const soundingKey = transposeNote(originalKey, semitones);
  const effectiveSemitones = semitones - capo;
  const currentKey = transposeNote(originalKey, effectiveSemitones);
  const parsedLines = parseChordPro(chordPro, effectiveSemitones);

  return (
    <div className="glass-panel print-sheet rounded-2xl p-6 border border-white/10 space-y-6">
      
      {/* Print-Only Stage Header */}
      <div className="print-only pb-3 mb-4 border-b border-slate-300 flex items-center justify-between text-xs">
        <span className="font-bold">Stage Chord Sheet · Instrument: {instrument.toUpperCase()}</span>
        <span className="font-mono font-bold">
          Key: {currentKey} {capo > 0 ? `· Capo Fret ${capo}` : '· No Capo'}
        </span>
      </div>

      {/* Studio Header Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        
        {/* Key Transposer Box */}
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-slate-900/90 border border-white/15 rounded-xl p-1.5 gap-2">
            <span className="text-xs font-semibold text-slate-400 pl-2">Key:</span>
            <span className="font-mono font-bold text-sm text-cyan-400 px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              {soundingKey}{capo > 0 ? ` (Play ${currentKey})` : ''}
            </span>

            <div className="flex items-center gap-1 border-l border-white/10 pl-2">
              <button
                type="button"
                aria-label="Transpose Down"
                onClick={() => setSemitones(prev => prev - 1)}
                className="w-7 h-7 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg flex items-center justify-center text-xs transition-colors"
                title="Transpose Down (-1 Semitone)"
              >
                b
              </button>
              <button
                type="button"
                aria-label="Reset Transposition"
                onClick={() => setSemitones(0)}
                className="p-1.5 hover:text-cyan-400 text-slate-400 text-xs transition-colors"
                title="Reset Transposition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Transpose Up"
                onClick={() => setSemitones(prev => prev + 1)}
                className="w-7 h-7 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg flex items-center justify-center text-xs transition-colors"
                title="Transpose Up (+1 Semitone)"
              >
                #
              </button>
            </div>
          </div>

          {/* Capo Indicator */}
          <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-2 rounded-xl border border-white/10 text-xs">
            <label htmlFor="capo-select" className="text-slate-400">Capo:</label>
            <select
              id="capo-select"
              value={capo}
              onChange={(e) => setCapo(Number(e.target.value))}
              className="bg-slate-800 text-cyan-300 font-bold border border-white/10 rounded px-2 py-0.5 focus:outline-none"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7].map(fret => (
                <option key={fret} value={fret}>
                  {fret === 0 ? 'No Capo' : `Fret ${fret}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Instrument Switcher Tabs & Fingering Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => typeof window !== 'undefined' && window.print()}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30 flex items-center gap-1.5 transition-all"
            title="Print or Save PDF Stage Chord Sheet"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>PDF / Print</span>
          </button>

          <button
            onClick={() => setShowFingering(!showFingering)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              showFingering
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                : 'bg-slate-900 text-slate-400 border-white/10'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Fingering Diagrams</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-white/10 text-xs font-semibold">
            <button
              onClick={() => setInstrument('guitar')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                instrument === 'guitar' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Guitar className="w-3.5 h-3.5" /> Guitar
            </button>
            <button
              onClick={() => setInstrument('ukulele')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                instrument === 'ukulele' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Ukulele
            </button>
            <button
              onClick={() => setInstrument('piano')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                instrument === 'piano' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Piano
            </button>
          </div>
        </div>

      </div>

      {/* Main Grid: Chord Sheet + Visualizer */}
      <div className={`grid grid-cols-1 ${showFingering ? 'lg:grid-cols-12' : ''} gap-6`}>
        
        {/* Rendered Chord Sheet */}
        <div className={`${showFingering ? 'lg:col-span-8' : 'w-full'} print-chord-sheet space-y-6 font-mono text-sm leading-relaxed p-5 bg-[#090D16] rounded-xl border border-white/5`}>
          {parsedLines.map((line, idx) => (
            <div key={idx} className="space-y-1 print-chord-line">
              {line.isChordLine ? (
                <div className="flex flex-wrap gap-x-4">
                  {line.tokens.map((token, tokenIdx) => (
                    <div key={tokenIdx} className="flex flex-col">
                      {token.chord && (
                        <span className="print-chord-badge text-cyan-400 font-bold text-xs bg-cyan-500/10 px-1 rounded border border-cyan-500/30 w-fit mb-0.5">
                          {token.chord}
                        </span>
                      )}
                      <span className="font-sinhala text-slate-200 text-base font-medium">
                        {token.text || ' '}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="font-sinhala text-slate-300 text-base">{line.tokens[0]?.text}</div>
              )}
            </div>
          ))}
        </div>

        {/* Fingering Visualizer Panel */}
        {showFingering && (
          <div className="lg:col-span-4 no-print">
            <ChordFingeringVisualizer selectedChord={currentKey} />
          </div>
        )}

      </div>

    </div>
  );
}
