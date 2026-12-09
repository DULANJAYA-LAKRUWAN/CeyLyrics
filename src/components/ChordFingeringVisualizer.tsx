'use client';

import React, { useState } from 'react';
import { Guitar, Eye, X } from 'lucide-react';

interface ChordDiagram {
  name: string;
  frets: (number | 'x')[]; // 6 strings (E A D G B e)
  barre?: number;
  fingerMap: (number | '')[];
}

const CHORD_LIBRARY: Record<string, ChordDiagram> = {
  'Em': { name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingerMap: ['', 2, 3, '', '', ''] },
  'Am': { name: 'Am', frets: ['x', 0, 2, 2, 1, 0], fingerMap: ['', '', 2, 3, 1, ''] },
  'D': { name: 'D', frets: ['x', 'x', 0, 2, 3, 2], fingerMap: ['', '', '', 1, 3, 2] },
  'G': { name: 'G', frets: [3, 2, 0, 0, 0, 3], fingerMap: [2, 1, '', '', '', 3] },
  'C': { name: 'C', frets: ['x', 3, 2, 0, 1, 0], fingerMap: ['', 3, 2, '', 1, ''] },
  'F': { name: 'F', frets: [1, 3, 3, 2, 1, 1], barre: 1, fingerMap: [1, 3, 4, 2, 1, 1] },
  'Dm': { name: 'Dm', frets: ['x', 'x', 0, 2, 3, 1], fingerMap: ['', '', '', 2, 3, 1] },
};

interface ChordFingeringVisualizerProps {
  selectedChord?: string;
}

export function ChordFingeringVisualizer({ selectedChord = 'Em' }: ChordFingeringVisualizerProps) {
  const [activeChordName, setActiveChordName] = useState<string>(selectedChord);

  const chord = CHORD_LIBRARY[activeChordName] || CHORD_LIBRARY['Em'];

  return (
    <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
      
      {/* Header & Chord Selector Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
          <Guitar className="w-4 h-4" /> Interactive Fretboard Fingering
        </div>
        <span className="text-[10px] text-slate-400 font-mono">Standard Tuning (E A D G B e)</span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {Object.keys(CHORD_LIBRARY).map((chordKey) => (
          <button
            key={chordKey}
            onClick={() => setActiveChordName(chordKey)}
            className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all ${
              activeChordName === chordKey
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            {chordKey}
          </button>
        ))}
      </div>

      {/* SVG Fretboard Renderer */}
      <div className="p-4 bg-[#090D16] rounded-xl border border-white/5 flex flex-col items-center">
        <div className="text-center font-mono font-bold text-lg text-white mb-2">{chord.name} Chord</div>

        {/* Fret Diagram Box */}
        <div className="relative w-48 h-56 bg-slate-900/60 rounded-lg border border-white/10 p-4">
          
          {/* Nut Line */}
          <div className="w-full h-2 bg-slate-400 rounded-t mb-2" />

          {/* Frets Grid */}
          <div className="relative h-40 grid grid-rows-4 divide-y divide-white/20 border-x border-white/20">
            {[1, 2, 3, 4].map((fretNum) => (
              <div key={fretNum} className="relative flex items-center justify-between px-2">
                <span className="absolute -left-5 text-[10px] font-mono text-slate-500">{fretNum}</span>
              </div>
            ))}

            {/* Render Strings (6 vertical lines) */}
            <div className="absolute inset-0 flex justify-between px-3 pointer-events-none">
              {[0, 1, 2, 3, 4, 5].map((strIdx) => (
                <div key={strIdx} className="w-0.5 bg-slate-600 h-full" />
              ))}
            </div>

            {/* Render Finger Dots */}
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
                    top: `${(fretVal as number) * 23 - 10}%`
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
