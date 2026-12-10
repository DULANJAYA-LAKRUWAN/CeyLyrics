import fs from 'fs';
import path from 'path';
import type { MetadataRoute } from 'next';
import { getAllSongs } from '@/lib/songs';
import { MOCK_ARTISTS, MOCK_ARTICLES } from '@/data/mockData';

const CANONICAL_ARTIST_SLUG: Record<string, string> = {
  'wd-amaradeva': 'pandith-w-d-amaradeva',
  'victor-rathnayake': 'victor-ratnayake',
};

function getCatalogLastModified(): Date {
  try {
    const filePath = path.join(process.cwd(), 'src', 'data', 'collectedSongs.json');
    const stat = fs.statSync(filePath);
    return stat.mtime;
  } catch {
    return new Date('2026-01-01T00:00:00.000Z');
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ceylyrics.com';
  const catalogMtime = getCatalogLastModified();

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/songs',
    '/artists',
    '/genres',
    '/chords',
    '/karaoke',
    '/encyclopedia',
    '/ai-assistant',
    '/pricing',
    '/submit',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: catalogMtime,
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const allSongs = getAllSongs();
  const songRoutes: MetadataRoute.Sitemap = allSongs.map((song) => ({
    url: `${baseUrl}/songs/${song.slug}`,
    lastModified: catalogMtime,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const artistSlugSet = new Set<string>(MOCK_ARTISTS.map((a) => a.slug));
  allSongs.forEach((song) => {
    song.artists.forEach((a) => {
      if (a.slug) {
        artistSlugSet.add(CANONICAL_ARTIST_SLUG[a.slug] ?? a.slug);
      }
    });
  });

  const artistRoutes: MetadataRoute.Sitemap = Array.from(artistSlugSet).map((slug) => ({
    url: `${baseUrl}/artists/${slug}`,
    lastModified: catalogMtime,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const articleRoutes: MetadataRoute.Sitemap = MOCK_ARTICLES.map((article) => ({
    url: `${baseUrl}/encyclopedia/${article.slug}`,
    lastModified: new Date(article.publishedDate || catalogMtime),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...staticRoutes, ...songRoutes, ...artistRoutes, ...articleRoutes];
}
