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
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const songRoutes: MetadataRoute.Sitemap = getAllSongs().map((song) => ({
    url: `${baseUrl}/songs/${song.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const artistRoutes: MetadataRoute.Sitemap = MOCK_ARTISTS.map((artist) => ({
    url: `${baseUrl}/artists/${artist.slug}`,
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
