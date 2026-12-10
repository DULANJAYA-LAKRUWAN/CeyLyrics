import fs from 'fs';
import path from 'path';
import { Song, MOCK_SONGS } from '@/data/mockData';
import { matchesPhonetically } from './transliterate';

let cachedAllSongs: Song[] | null = null;

export function getAllSongs(): Song[] {
  if (cachedAllSongs) {
    return cachedAllSongs;
  }

  try {
    const jsonPath = path.join(process.cwd(), 'src', 'data', 'collectedSongs.json');
    if (fs.existsSync(jsonPath)) {
      const data = fs.readFileSync(jsonPath, 'utf-8');
      const parsed: Song[] = JSON.parse(data);
      
      // Merge with MOCK_SONGS ensuring no duplicate slugs
      const map = new Map<string, Song>();
      MOCK_SONGS.forEach(s => map.set(s.slug, s));
      parsed.forEach(s => {
        if (!map.has(s.slug)) {
          map.set(s.slug, s);
        }
      });

      cachedAllSongs = Array.from(map.values());
      return cachedAllSongs;
    }
  } catch (error) {
    console.warn('Could not read collectedSongs.json, falling back to MOCK_SONGS:', error);
  }

  cachedAllSongs = MOCK_SONGS;
  return cachedAllSongs;
}

export function getSongBySlug(slug: string): Song | undefined {
  const songs = getAllSongs();
  return songs.find(s => s.slug === slug);
}

export function addSongToCatalog(newSong: Song): Song {
  const songs = getAllSongs();
  const deduped = songs.filter(s => s.slug !== newSong.slug);
  cachedAllSongs = [newSong, ...deduped];
  return newSong;
}

export function searchSongs(query: string, limit = 50): Song[] {
  if (!query || !query.trim()) {
    return getAllSongs().slice(0, limit);
  }

  const q = query.toLowerCase().trim();
  const all = getAllSongs();

  return all.filter(s => {
    return (
      s.titleEn.toLowerCase().includes(q) ||
      s.titleSi.includes(q) ||
      s.slug.includes(q) ||
      matchesPhonetically(s.titleSi, q) ||
      matchesPhonetically(s.titleEn, q) ||
      s.artists.some(a => 
        a.nameEn.toLowerCase().includes(q) || 
        a.nameSi.includes(q) || 
        matchesPhonetically(a.nameSi, q)
      ) ||
      s.genre.toLowerCase().includes(q) ||
      s.lyrics.sinhala.includes(q) ||
      s.lyrics.romanized.toLowerCase().includes(q)
    );
  }).slice(0, limit);
}

export interface SemanticSearchResult {
  songs: Song[];
  matchedSignals: string[];
  eraFilter: string | null;
  keyFilter: string | null;
}

const MOOD_SYNONYMS: Record<string, string[]> = {
  sad: ['sad', 'sorrow', 'pain', 'tears', 'melanchol', 'lonely', 'heartbreak', 'duk', 'kandulu', 'විරහ', 'දුක', 'කඳුළු'],
  romantic: ['romantic', 'love', 'heart', 'adore', 'aadara', 'pem', 'ආදර', 'පෙම්', 'හද'],
  rain: ['rain', 'monsoon', 'wassa', 'wahi', 'වැස්ස', 'වැහි', 'මේඝ'],
  classic: ['classic', 'golden', 'sarala', 'amaradeva', 'victor', 'jothipala', 'sekara', 'සරල'],
  acoustic: ['acoustic', 'guitar', 'chords', 'unplugged', 'ballad', 'folk'],
};

export function semanticSearchSongs(query: string, limit = 8): SemanticSearchResult {
  const all = getAllSongs();
  const q = (query || '').toLowerCase().trim();
  if (!q) {
    return { songs: all.slice(0, limit), matchedSignals: [], eraFilter: null, keyFilter: null };
  }

  const signals: string[] = [];
  let eraFilter: string | null = null;
  let eraMin = 0;
  let eraMax = 9999;

  if (/\b(60s|70s|golden|old|classic)\b/i.test(q)) {
    eraFilter = 'Golden Era (pre-1980)';
    eraMax = 1979;
    signals.push(eraFilter);
  } else if (/\b(80s|90s|retro)\b/i.test(q)) {
    eraFilter = '80s–90s Renaissance';
    eraMin = 1980;
    eraMax = 1999;
    signals.push(eraFilter);
  } else if (/\b(2000s|2010s)\b/i.test(q)) {
    eraFilter = '2000s–2010s Revival';
    eraMin = 2000;
    eraMax = 2014;
    signals.push(eraFilter);
  } else if (/\b(202[0-6]|modern|new|latest|indie)\b/i.test(q)) {
    eraFilter = 'Modern Era (2015–2026)';
    eraMin = 2015;
    signals.push(eraFilter);
  }

  let keyFilter: string | null = null;
  const keyMatch =
    q.match(/\b(?:in|key|chord|scale)\s+([a-g][#b]?m?)\b/i) ||
    q.match(/\b([a-g][#b]?m?)\s+(?:key|chord|scale|major|minor)\b/i);
  if (keyMatch && keyMatch[1]) {
    keyFilter = keyMatch[1].charAt(0).toUpperCase() + keyMatch[1].slice(1);
    signals.push(`Key: ${keyFilter}`);
  }

  const activeMoods: string[] = [];
  for (const [mood, words] of Object.entries(MOOD_SYNONYMS)) {
    if (words.some((w) => q.includes(w))) {
      activeMoods.push(mood);
      signals.push(`Theme: ${mood}`);
    }
  }

  const stopWords = new Set(['show', 'me', 'songs', 'song', 'about', 'with', 'by', 'from', 'in', 'the', 'and', 'for', 'find', 'give', 'key', 'chords', 'sinhala']);
  const tokens = q.split(/\s+/).filter((t) => t.length > 1 && !stopWords.has(t));

  const scored = all.map((song) => {
    let score = 0;
    const haystack = [
      song.titleEn,
      song.titleSi,
      song.genre,
      ...(song.moods || []),
      song.storyBehind,
      song.lyrics.sinhala,
      song.lyrics.romanized,
      ...song.artists.map((a) => `${a.nameEn} ${a.nameSi}`),
      ...song.composers.map((c) => `${c.nameEn} ${c.nameSi}`),
    ]
      .join(' ')
      .toLowerCase();

    if (eraFilter && song.releaseYear >= eraMin && song.releaseYear <= eraMax) {
      score += 4;
    }
    if (keyFilter && song.keySignature.toLowerCase() === keyFilter.toLowerCase()) {
      score += 4;
    }
    for (const mood of activeMoods) {
      if (MOOD_SYNONYMS[mood].some((w) => haystack.includes(w))) {
        score += 3;
      }
    }
    for (const tok of tokens) {
      if (song.titleEn.toLowerCase().includes(tok) || song.titleSi.includes(tok)) score += 6;
      else if (song.artists.some((a) => a.nameEn.toLowerCase().includes(tok) || a.nameSi.includes(tok))) score += 6;
      else if (matchesPhonetically(song.titleSi, tok) || song.artists.some((a) => matchesPhonetically(a.nameSi, tok))) score += 5;
      else if (haystack.includes(tok)) score += 2;
    }
    if (song.audioUrl) score += 0.5;
    return { song, score };
  });

  const matched = scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.song);

  return {
    songs: matched.length > 0 ? matched : all.slice(0, limit),
    matchedSignals: signals,
    eraFilter,
    keyFilter,
  };
}
