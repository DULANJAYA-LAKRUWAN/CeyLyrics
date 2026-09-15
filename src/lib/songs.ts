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
