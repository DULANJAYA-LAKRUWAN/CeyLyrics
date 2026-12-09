import type { MetadataRoute } from 'next';
import { getAllSongs } from '@/lib/songs';
import { MOCK_ARTISTS, MOCK_ARTICLES } from '@/data/mockData';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ceylyrics.com';
  const now = new Date();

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
    lastModified: now,
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const allSongs = getAllSongs();
  const songRoutes: MetadataRoute.Sitemap = allSongs.map((song) => ({
    url: `${baseUrl}/songs/${song.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const artistSlugSet = new Set<string>(MOCK_ARTISTS.map((a) => a.slug));
  allSongs.forEach((song) => {
    song.artists.forEach((a) => {
      if (a.slug) artistSlugSet.add(a.slug);
    });
  });

  const artistRoutes: MetadataRoute.Sitemap = Array.from(artistSlugSet).map((slug) => ({
    url: `${baseUrl}/artists/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const articleRoutes: MetadataRoute.Sitemap = MOCK_ARTICLES.map((article) => ({
    url: `${baseUrl}/encyclopedia/${article.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...staticRoutes, ...songRoutes, ...artistRoutes, ...articleRoutes];
}
