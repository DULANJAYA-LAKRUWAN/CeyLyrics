'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Mic2, Maximize2, Gauge, Volume2, VolumeX, Music, Disc, Download } from 'lucide-react';
import { KaraokeLine } from '@/data/mockData';

interface KaraokePlayerProps {
  songTitle: string;
  karaokeLines: KaraokeLine[];
  audioUrl?: string;
  artistName?: string;
}

export function KaraokePlayer({ songTitle, karaokeLines, audioUrl, artistName }: KaraokePlayerProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTimeMs, setCurrentTimeMs] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [useRealAudio, setUseRealAudio] = useState<boolean>(!!audioUrl);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  // Default fallback audio stream if none provided
  const activeAudioUrl = audioUrl || "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=acoustic-guitars-11800.mp3";

  const totalDurationMs = karaokeLines.length > 0
    ? karaokeLines[karaokeLines.length - 1].timeMs + karaokeLines[karaokeLines.length - 1].durationMs + 3000
    : 180000;

  // Handle Play / Pause for Real Audio vs Simulated Sync Timer
  useEffect(() => {
    if (useRealAudio && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(err => console.log('Audio playback error:', err));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, useRealAudio]);

  // Handle Playback Rate
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle Volume & Mute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Simulated Timer fallback when real audio is disabled or buffering
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !useRealAudio) {
      interval = setInterval(() => {
        setCurrentTimeMs(prev => {
          if (prev >= totalDurationMs) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 100 * playbackRate;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, useRealAudio, playbackRate, totalDurationMs]);

  // Sync Audio Time to Karaoke State
  const handleTimeUpdate = () => {
    if (audioRef.current && useRealAudio) {
      setCurrentTimeMs(Math.floor(audioRef.current.currentTime * 1000));
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTimeMs(0);
  };

  // Jump to specific time
  const handleSeek = (newTimeMs: number) => {
    setCurrentTimeMs(newTimeMs);
    if (audioRef.current && useRealAudio) {
      audioRef.current.currentTime = newTimeMs / 1000;
    }
  };

  // Determine active line index without flashing back to line 0 during inter-line gaps
  const exactActiveIndex = karaokeLines.findIndex(
    line => currentTimeMs >= line.timeMs && currentTimeMs <= (line.timeMs + line.durationMs)
  );
  const activeLineIndex = (() => {
    if (exactActiveIndex !== -1) return exactActiveIndex;
    if (karaokeLines.length === 0) return -1;
    let lastPassed = -1;
    for (let i = 0; i < karaokeLines.length; i++) {
      if (currentTimeMs >= karaokeLines[i].timeMs) {
        lastPassed = i;
      } else {
        break;
      }
    }
    return lastPassed;
  })();

  useEffect(() => {
    if (isPlaying && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLineIndex, isPlaying]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const downloadSubtitleFile = (format: 'lrc' | 'srt') => {
    if (!karaokeLines.length) return;
    let content = '';
    if (format === 'lrc') {
      content = `[ti:${songTitle}]\n${artistName ? `[ar:${artistName}]\n` : ''}[by:CeyLyrics]\n` +
        karaokeLines.map((line) => {
          const min = String(Math.floor(line.timeMs / 60000)).padStart(2, '0');
          const sec = String(Math.floor((line.timeMs % 60000) / 1000)).padStart(2, '0');
          const cs = String(Math.floor((line.timeMs % 1000) / 10)).padStart(2, '0');
          return `[${min}:${sec}.${cs}] ${line.textSi} | ${line.textEn}`;
        }).join('\n');
    } else {
      const toSrt = (ms: number) => {
        const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
        const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
        const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
        const r = String(ms % 1000).padStart(3, '0');
        return `${h}:${m}:${s},${r}`;
      };
      content = karaokeLines.map((line, i) =>
        `${i + 1}\n${toSrt(line.timeMs)} --> ${toSrt(line.timeMs + line.durationMs)}\n${line.textSi}\n${line.textEn}\n`
      ).join('\n');
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${songTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`glass-panel rounded-2xl p-6 border border-cyan-500/30 bg-slate-950/90 relative overflow-hidden transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-50 rounded-none max-h-none flex flex-col justify-between p-8 bg-slate-950/98' : ''}`}>
      
      {/* Hidden HTML5 Audio Element */}
      <audio
        ref={audioRef}
        src={activeAudioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleAudioEnded}
        preload="metadata"
      />

      {/* Karaoke Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20 ${isPlaying ? 'animate-pulse' : ''}`}>
            <Mic2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">CeyLyrics Sync Karaoke</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <Disc className={`w-3 h-3 ${isPlaying ? 'animate-spin' : ''}`} />
                {useRealAudio ? (audioUrl ? 'Master MP3 Audio' : 'Backing Track') : 'Synced Timer'}
              </span>
            </div>
            <p className="text-xs text-cyan-400 font-semibold">{songTitle} {artistName ? `• ${artistName}` : ''}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Speed selector */}
          <div className="flex items-center gap-1 text-xs bg-slate-900 px-3 py-1.5 rounded-lg border border-white/10">
            <Gauge className="w-3.5 h-3.5 text-slate-400 mr-1" />
            <button onClick={() => setPlaybackRate(0.8)} className={`px-2 py-0.5 rounded text-xs transition-colors ${playbackRate === 0.8 ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}>0.8x</button>
            <button onClick={() => setPlaybackRate(1.0)} className={`px-2 py-0.5 rounded text-xs transition-colors ${playbackRate === 1.0 ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}>1.0x</button>
            <button onClick={() => setPlaybackRate(1.2)} className={`px-2 py-0.5 rounded text-xs transition-colors ${playbackRate === 1.2 ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}>1.2x</button>
          </div>

          {/* Real Audio Mode Toggle */}
          <button
            onClick={() => setUseRealAudio(!useRealAudio)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all ${useRealAudio ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-900 border-white/10 text-slate-400'}`}
            title="Toggle between Real MP3 Audio and Simulated Sync"
          >
            <Music className="w-3.5 h-3.5" />
            {useRealAudio ? 'MP3 Active' : 'Synth Mode'}
          </button>

          {/* Export .LRC / .SRT for YouTube Lyric Videos */}
          <button
            onClick={() => downloadSubtitleFile('lrc')}
            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-300 rounded-lg border border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1 transition-colors"
            title="Download synced .lrc file"
          >
            <Download className="w-3.5 h-3.5" /> .LRC
          </button>
          <button
            onClick={() => downloadSubtitleFile('srt')}
            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 rounded-lg border border-cyan-500/30 text-[11px] font-semibold flex items-center gap-1 transition-colors"
            title="Download .srt subtitles for YouTube"
          >
            <Download className="w-3.5 h-3.5" /> .SRT
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-white/10 transition-colors"
            title="Toggle Fullscreen Karaoke Stage"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Karaoke Stage Display */}
      <div className={`py-8 my-4 px-2 text-center space-y-6 overflow-y-auto ${isFullscreen ? 'flex-1' : 'max-h-[420px] min-h-[300px]'}`}>
        {karaokeLines.map((line, idx) => {
          const isActive = idx === activeLineIndex;
          return (
            <div
              key={idx}
              ref={isActive ? activeLineRef : null}
              onClick={() => handleSeek(line.timeMs)}
              className={`transition-all duration-300 transform cursor-pointer p-4 rounded-2xl ${
                isActive
                  ? 'scale-105 opacity-100 bg-gradient-to-r from-cyan-950/60 via-slate-900/90 to-cyan-950/60 border-y border-cyan-500/50 shadow-xl shadow-cyan-500/10 glow-cyan'
                  : 'opacity-40 hover:opacity-75 scale-95'
              }`}
            >
              <div className={`font-sinhala text-2xl sm:text-4xl font-extrabold tracking-wide transition-all ${isActive ? 'gradient-text-cyan-emerald text-cyan-300 drop-shadow-[0_0_15px_rgba(6,182,212,0.6)]' : 'text-slate-300'}`}>
                {line.textSi}
              </div>
              <div className={`text-sm sm:text-base font-semibold mt-2 ${isActive ? 'text-cyan-300 font-bold' : 'text-slate-500'}`}>
                {line.textEn}
              </div>
            </div>
          );
        })}
      </div>

      {/* Timeline & Audio Controls Bar */}
      <div className="space-y-3 pt-4 border-t border-white/10 bg-slate-950/40 p-4 rounded-xl">
        
        {/* Scrubber and Timestamps */}
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="text-cyan-400 font-bold">{formatTime(currentTimeMs)}</span>
          <span className="text-slate-500">{formatTime(totalDurationMs)}</span>
        </div>

        <input
          type="range"
          min={0}
          max={totalDurationMs}
          value={currentTimeMs}
          onChange={(e) => handleSeek(Number(e.target.value))}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 hover:accent-cyan-300 transition-all"
        />

        {/* Playback Controls & Volume Slider */}
        <div className="flex items-center justify-between pt-2">
          
          {/* Left Volume Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-white/10 transition-colors"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(Number(e.target.value));
                setIsMuted(false);
              }}
              className="w-20 sm:w-28 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          {/* Center Play/Pause & Reset Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleSeek(0)}
              className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-full border border-white/10 transition-colors"
              title="Reset Audio to Beginning"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-400 text-slate-950 font-bold flex items-center justify-center shadow-lg shadow-cyan-500/30 hover:scale-105 transition-transform"
              title={isPlaying ? 'Pause Audio' : 'Play Real MP3 Audio'}
            >
              {isPlaying ? <Pause className="w-7 h-7 fill-slate-950" /> : <Play className="w-7 h-7 fill-slate-950 ml-1" />}
            </button>
          </div>

          {/* Right Indicator */}
          <div className="text-xs text-slate-400 font-mono hidden sm:block">
            {useRealAudio ? '🎵 HTML5 Audio Driver' : '⏱️ Synth Sync Driver'}
          </div>
        </div>

      </div>

    </div>
  );
}
