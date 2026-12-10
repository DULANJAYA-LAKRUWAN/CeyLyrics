'use client';

import React, { useEffect, useState } from 'react';
import { Guitar } from 'lucide-react';

interface ChordDiagram {
  name: string;
  baseFret?: number;
  frets: (number | 'x')[]; // 6 strings (E A D G B e), relative to baseFret (0 = open, 1..4 = fret row)
  fingerMap: (number | '')[];
}

const CHORD_LIBRARY: Record<string, ChordDiagram> = {
  // Major chords
  'C':  { name: 'C',  frets: ['x', 3, 2, 0, 1, 0], fingerMap: ['', 3, 2, '', 1, ''] },
  'C#': { name: 'C#', baseFret: 4, frets: ['x', 1, 3, 3, 3, 1], fingerMap: ['', 1, 2, 3, 4, 1] },
  'D':  { name: 'D',  frets: ['x', 'x', 0, 2, 3, 2], fingerMap: ['', '', '', 1, 3, 2] },
  'D#': { name: 'D#', baseFret: 6, frets: ['x', 1, 3, 3, 3, 1], fingerMap: ['', 1, 2, 3, 4, 1] },
  'E':  { name: 'E',  frets: [0, 2, 2, 1, 0, 0], fingerMap: ['', 2, 3, 1, '', ''] },
  'F':  { name: 'F',  frets: [1, 3, 3, 2, 1, 1], fingerMap: [1, 3, 4, 2, 1, 1] },
  'F#': { name: 'F#', baseFret: 2, frets: [1, 3, 3, 2, 1, 1], fingerMap: [1, 3, 4, 2, 1, 1] },
  'G':  { name: 'G',  frets: [3, 2, 0, 0, 0, 3], fingerMap: [2, 1, '', '', '', 3] },
  'G#': { name: 'G#', baseFret: 4, frets: [1, 3, 3, 2, 1, 1], fingerMap: [1, 3, 4, 2, 1, 1] },
  'A':  { name: 'A',  frets: ['x', 0, 2, 2, 2, 0], fingerMap: ['', '', 1, 2, 3, ''] },
  'A#': { name: 'A#', frets: ['x', 1, 3, 3, 3, 1], fingerMap: ['', 1, 2, 3, 4, 1] },
  'B':  { name: 'B',  baseFret: 2, frets: ['x', 1, 3, 3, 3, 1], fingerMap: ['', 1, 2, 3, 4, 1] },
  // Minor chords
  'Cm':  { name: 'Cm',  baseFret: 3, frets: ['x', 1, 3, 3, 2, 1], fingerMap: ['', 1, 3, 4, 2, 1] },
  'C#m': { name: 'C#m', baseFret: 4, frets: ['x', 1, 3, 3, 2, 1], fingerMap: ['', 1, 3, 4, 2, 1] },
  'Dm':  { name: 'Dm',  frets: ['x', 'x', 0, 2, 3, 1], fingerMap: ['', '', '', 2, 3, 1] },
  'D#m': { name: 'D#m', baseFret: 6, frets: ['x', 1, 3, 3, 2, 1], fingerMap: ['', 1, 3, 4, 2, 1] },
  'Em':  { name: 'Em',  frets: [0, 2, 2, 0, 0, 0], fingerMap: ['', 2, 3, '', '', ''] },
  'Fm':  { name: 'Fm',  frets: [1, 3, 3, 1, 1, 1], fingerMap: [1, 3, 4, 1, 1, 1] },
  'F#m': { name: 'F#m', baseFret: 2, frets: [1, 3, 3, 1, 1, 1], fingerMap: [1, 3, 4, 1, 1, 1] },
  'Gm':  { name: 'Gm',  baseFret: 3, frets: [1, 3, 3, 1, 1, 1], fingerMap: [1, 3, 4, 1, 1, 1] },
  'G#m': { name: 'G#m', baseFret: 4, frets: [1, 3, 3, 1, 1, 1], fingerMap: [1, 3, 4, 1, 1, 1] },
  'Am':  { name: 'Am',  frets: ['x', 0, 2, 2, 1, 0], fingerMap: ['', '', 2, 3, 1, ''] },
  'A#m': { name: 'A#m', frets: ['x', 1, 3, 3, 2, 1], fingerMap: ['', 1, 3, 4, 2, 1] },
  'Bm':  { name: 'Bm',  baseFret: 2, frets: ['x', 1, 3, 3, 2, 1], fingerMap: ['', 1, 3, 4, 2, 1] },
};

const ENHARMONIC_MAP: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

function normalizeChordKey(raw: string): string {
  const cleaned = raw.trim().replace(/\s*major$/i, '').replace(/\s*minor$/i, 'm');
  const match = cleaned.match(/^([A-G][#b]?)(m?)/);
  if (!match) return 'Em';
  const root = ENHARMONIC_MAP[match[1]] ?? match[1];
  const candidate = `${root}${match[2]}`;
  return CHORD_LIBRARY[candidate] ? candidate : 'Em';
}

interface ChordFingeringVisualizerProps {
  selectedChord?: string;
}

export function ChordFingeringVisualizer({ selectedChord = 'Em' }: ChordFingeringVisualizerProps) {
  const [activeChordName, setActiveChordName] = useState<string>(() =>
    normalizeChordKey(selectedChord)
  );

  useEffect(() => {
    setActiveChordName(normalizeChordKey(selectedChord));
  }, [selectedChord]);

  const chord = CHORD_LIBRARY[activeChordName] || CHORD_LIBRARY['Em'];
  const startFret = chord.baseFret ?? 1;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
          <Guitar className="w-4 h-4" /> Interactive Fretboard Fingering
        </div>
        <span className="text-[10px] text-slate-400 font-mono">Standard Tuning (E A D G B e)</span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
        {Object.keys(CHORD_LIBRARY).map((chordKey) => (
          <button
            key={chordKey}
            type="button"
            onClick={() => setActiveChordName(chordKey)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono transition-all shrink-0 ${
              activeChordName === chordKey
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            {chordKey}
          </button>
        ))}
      </div>

      {/* Fretboard Renderer */}
      <div className="p-4 bg-[#090D16] rounded-xl border border-white/5 flex flex-col items-center">
        <div className="text-center font-mono font-bold text-lg text-white mb-2">
          {chord.name} Chord {startFret > 1 ? `(Fret ${startFret})` : ''}
        </div>

        <div className="relative w-48 h-56 bg-slate-900/60 rounded-lg border border-white/10 p-4">
          {/* Nut Line (thick at fret 1, thin line for higher barre positions) */}
          <div className={`w-full rounded-t mb-2 ${startFret === 1 ? 'h-2 bg-slate-400' : 'h-0.5 bg-slate-600'}`} />

          <div className="relative h-40 grid grid-rows-4 divide-y divide-white/20 border-x border-white/20">
            {[0, 1, 2, 3].map((offset) => (
              <div key={offset} className="relative flex items-center justify-between px-2">
                <span className="absolute -left-5 text-[10px] font-mono text-slate-500">
                  {startFret + offset}
                </span>
              </div>
            ))}

            {/* 6 Strings */}
            <div className="absolute inset-0 flex justify-between px-3 pointer-events-none">
              {[0, 1, 2, 3, 4, 5].map((strIdx) => (
                <div key={strIdx} className="w-0.5 bg-slate-600 h-full" />
              ))}
            </div>

            {/* Finger Dots */}
            {chord.frets.map((fretVal, strIdx) => {
              if (fretVal === 'x') {
                return (
                  <span
                    key={strIdx}
                    className="absolute -top-3 text-rose-400 font-bold text-xs"
                    style={{ left: `${strIdx * 19.5 + 12}%` }}
                  >
                    ×
                  </span>
                );
              }
              if (fretVal === 0) {
                return (
                  <span
                    key={strIdx}
                    className="absolute -top-3 text-emerald-400 font-bold text-xs"
                    style={{ left: `${strIdx * 19.5 + 12}%` }}
                  >
                    o
                  </span>
                );
              }
              return (
                <div
                  key={strIdx}
                  className="absolute w-5 h-5 rounded-full bg-cyan-400 text-slate-950 font-bold font-mono text-[10px] flex items-center justify-center shadow-lg shadow-cyan-500/50 z-10 -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${strIdx * 19.5 + 15}%`,
                    top: `${(fretVal as number) * 23 - 10}%`,
                  }}
                >
                  {chord.fingerMap[strIdx] || ''}
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-[11px] text-slate-400 font-mono mt-3">
          Strings: 6(E) 5(A) 4(D) 3(G) 2(B) 1(e)
        </div>
      </div>
    </div>
  );
}
