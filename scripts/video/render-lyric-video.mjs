#!/usr/bin/env node
/**
 * CeyLyrics YouTube & Shorts Lyric Video Generator
 * Usage:
 *   node scripts/video/render-lyric-video.mjs --slug <song-slug> --audio <path-to-mp3> [--format youtube|shorts] [--out <output.mp4>]
 *   node scripts/video/render-lyric-video.mjs --slug <song-slug> --subs-only   (generates .ass & .srt without needing audio/ffmpeg)
 */

import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      const key = k.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function toAssTime(ms) {
  const totalCs = Math.max(0, Math.floor(ms / 10));
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60) % 60;
  const hr = Math.floor(totalSec / 3600);
  return `${hr}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function buildKaraokeLines(song) {
  if (Array.isArray(song.karaokeLines) && song.karaokeLines.length > 0) {
    return song.karaokeLines;
  }
  const siLines = (song.lyrics?.sinhala || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const enLines = (song.lyrics?.romanized || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const count = Math.max(siLines.length, enLines.length);
  const stepMs = 4000;
  return Array.from({ length: count }, (_, idx) => ({
    timeMs: idx * stepMs + 1000,
    durationMs: 3600,
    textSi: siLines[idx] || '',
    textEn: enLines[idx] || '',
  }));
}

function generateAss(song, lines, width, height) {
  const title = `${song.titleEn} | ${song.titleSi}`;
  const artist = (song.artists || []).map(a => a.nameEn).join(', ') || 'CeyLyrics Archive';
  const siSize = width > height ? 56 : 48;
  const enSize = width > height ? 34 : 30;

  const header = `[Script Info]
Title: ${title}
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Header,Arial,30,&H00E2E8F0,&H000000FF,&H000F172A,&H80000000,1,0,0,0,100,100,0,0,1,2,1,8,40,40,36,1
Style: Sinhala,Iskoola Pota,${siSize},&H00F8FAFC,&H0006B6D4,&H0007090E,&H80000000,1,0,0,0,100,100,0,0,1,3,2,5,60,60,80,1
Style: Singlish,Arial,${enSize},&H0067E8F9,&H000000FF,&H0007090E,&H80000000,0,0,0,0,100,100,0,0,1,2,1,2,60,60,120,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,9:59:59.00,Header,,0,0,0,,${title} — ${artist}  |  CeyLyrics.com
`;

  const events = lines.map((line) => {
    const start = toAssTime(line.timeMs);
    const end = toAssTime(line.timeMs + (line.durationMs || 3500));
    const si = (line.textSi || '').replace(/[\r\n]+/g, ' ');
    const en = (line.textEn || '').replace(/[\r\n]+/g, ' ');
    return [
      si ? `Dialogue: 1,${start},${end},Sinhala,,0,0,0,,{\\fad(180,180)}${si}` : '',
      en ? `Dialogue: 1,${start},${end},Singlish,,0,0,0,,{\\fad(180,180)}${en}` : '',
    ].filter(Boolean).join('\n');
  }).join('\n');

  return header + events + '\n';
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.slug) {
    console.error('Missing --slug <song-slug>. Example: --slug mandarame-sesandu --subs-only');
    process.exit(1);
  }

  const root = process.cwd();
  const dataPath = path.join(root, 'src', 'data', 'collectedSongs.json');
  const songs = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  const song = songs.find((s) => s.slug === args.slug);
  if (!song) {
    console.error(`Song slug "${args.slug}" not found in collectedSongs.json.`);
    process.exit(1);
  }

  const isShorts = args.format === 'shorts';
  const width = isShorts ? 1080 : 1920;
  const height = isShorts ? 1920 : 1080;

  const outDir = path.join(root, 'output', 'videos');
  fs.mkdirSync(outDir, { recursive: true });

  const lines = buildKaraokeLines(song);
  const assPath = path.join(outDir, `${song.slug}.${isShorts ? 'shorts' : 'youtube'}.ass`);
  fs.writeFileSync(assPath, generateAss(song, lines, width, height), 'utf-8');
  console.log(`Generated ASS subtitles: ${assPath} (${lines.length} lines)`);

  if (args['subs-only']) {
    return;
  }

  if (!args.audio || !fs.existsSync(args.audio)) {
    console.error('Provide a valid --audio <path-to-mp3> (or pass --subs-only to generate subtitles only).');
    process.exit(1);
  }

  const outMp4 = args.out || path.join(outDir, `${song.slug}.${isShorts ? 'shorts' : 'youtube'}.mp4`);
  const assEscaped = assPath.replace(/\\/g, '/').replace(/:/g, '\\:');

  execFileSync('ffmpeg', [
    '-y',
    '-f', 'lavfi', '-i', `color=c=0x07090E:s=${width}x${height}:r=30`,
    '-i', args.audio,
    '-vf', `ass='${assEscaped}'`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
    '-c:a', 'aac', '-b:a', '192k',
    '-shortest',
    outMp4,
  ], { stdio: 'inherit' });

  console.log(`Rendered lyric video: ${outMp4}`);
}

main();
