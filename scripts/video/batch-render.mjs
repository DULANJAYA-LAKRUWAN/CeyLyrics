#!/usr/bin/env node
/**
 * CeyLyrics Batch YouTube & Shorts Metadata + Subtitle Generator
 * Generates .ass dual-line subtitles AND YouTube SEO metadata (.yt.txt) for multiple songs.
 *
 * Usage:
 *   node scripts/video/batch-render.mjs --top 5 [--format youtube|shorts]
 *   node scripts/video/batch-render.mjs --slugs mandarame,oba-ma-hamuwuna --format shorts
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

function main() {
  const args = parseArgs(process.argv);
  const root = process.cwd();
  const dataPath = path.join(root, 'src', 'data', 'collectedSongs.json');
  const songs = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

  const format = args.format === 'shorts' ? 'shorts' : 'youtube';
  let selected = [];

  if (args.slugs) {
    const wanted = new Set(String(args.slugs).split(',').map((s) => s.trim()).filter(Boolean));
    selected = songs.filter((s) => wanted.has(s.slug));
  } else {
    const topN = Math.min(50, Math.max(1, Number.parseInt(args.top || '5', 10) || 5));
    selected = songs.slice(0, topN);
  }

  const outDir = path.join(root, 'output', 'videos');
  fs.mkdirSync(outDir, { recursive: true });

  const renderScript = path.join(root, 'scripts', 'video', 'render-lyric-video.mjs');

  for (const song of selected) {
    execFileSync('node', [renderScript, '--slug', song.slug, '--format', format, '--subs-only'], {
      stdio: 'inherit',
    });

    const artist = (song.artists || []).map((a) => a.nameEn).join(', ') || 'Sri Lankan Artist';
    const siteBase = process.env.NEXT_PUBLIC_SITE_URL || 'https://ceylyrics.com';
    const ytMeta = [
      `TITLE: ${song.titleSi} | ${song.titleEn} - ${artist} (Lyrics Video) | CeyLyrics`,
      ``,
      `DESCRIPTION:`,
      `🎵 ${song.titleEn} (${song.titleSi}) — ${artist}`,
      `📖 Full Sinhala Lyrics, Singlish & Guitar Chords: ${siteBase}/songs/${song.slug}`,
      `🎤 Karaoke Mode: ${siteBase}/songs/${song.slug}?tab=karaoke`,
      ``,
      `Genre: ${song.genre} | Key: ${song.keySignature} | Year: ${song.releaseYear}`,
      `#SinhalaSongs #SinhalaLyrics #CeyLyrics #${song.slug.replace(/[^a-zA-Z0-9]/g, '')}`,
      ``,
      `TAGS: ${song.titleEn}, ${song.titleSi}, ${artist}, Sinhala song lyrics, Singlish lyrics, CeyLyrics`,
    ].join('\n');

    const metaPath = path.join(outDir, `${song.slug}.${format}.yt.txt`);
    fs.writeFileSync(metaPath, ytMeta, 'utf-8');
  }

  console.log(`Batch generated ${selected.length} subtitle + YouTube metadata packs in ${outDir}`);
}

main();
