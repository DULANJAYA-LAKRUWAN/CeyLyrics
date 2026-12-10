import { NextRequest, NextResponse } from 'next/server';
import { requireSessionRole } from '@/lib/auth';
import {
  getModerationHistoryCount,
  getPendingModerationItems,
  reviewModerationItem,
} from '@/lib/moderationStore';
import { addSongToCatalog, getSongBySlug } from '@/lib/songs';
import { sinhalaToSinglish } from '@/lib/transliterate';
import type { Song } from '@/data/mockData';

function buildSafeSlug(input: string, fallbackPrefix: string): string {
  const ascii = sinhalaToSinglish(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return ascii || `${fallbackPrefix}-${Date.now()}`;
}

export async function GET() {
  const session = await requireSessionRole(['ADMIN', 'MODERATOR']);
  if (!session) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  return NextResponse.json(
    {
      success: true,
      items: getPendingModerationItems(),
      historyCount: getModerationHistoryCount(),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: NextRequest) {
  const session = await requireSessionRole(['ADMIN', 'MODERATOR']);
  if (!session) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id : '';
    const decision = body?.decision === 'APPROVED' || body?.decision === 'REJECTED' ? body.decision : null;

    if (!id || !decision) {
      return NextResponse.json({ success: false, error: 'Invalid id or decision.' }, { status: 400 });
    }

    const item = reviewModerationItem(id, decision, session.email);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Moderation item not found.' }, { status: 404 });
    }

    // Auto-publish full lyrics submissions when approved
    let publishedSlug: string | null = null;
    if (decision === 'APPROVED' && item.sinhalaLyrics) {
      let slug = buildSafeSlug(`${item.title}-${item.artist}`, 'song');
      if (getSongBySlug(slug)) {
        slug = `${slug}-${Date.now().toString(36)}`;
      }
      const artistSlug = buildSafeSlug(item.artist, 'artist');
      const song: Song = {
        id: `song-${Date.now()}`,
        slug,
        titleEn: item.title,
        titleSi: item.titleSi || item.title,
        language: 'SINHALA',
        releaseYear: new Date().getFullYear(),
        durationSec: 240,
        keySignature: item.keySignature || 'Am',
        tempoBpm: 90,
        coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
        artists: [{ id: `artist-${artistSlug}`, nameEn: item.artist, nameSi: item.artist, role: 'PRIMARY', avatarUrl: '', slug: artistSlug }],
        composers: [],
        lyricists: [],
        genre: item.genre || 'Sarala Gee',
        moods: ['Community Verified'],
        storyBehind: `Community submission by @${item.submittedBy}, approved by ${session.email}.`,
        spotifyUrl: '',
        youtubeUrl: '',
        appleMusicUrl: '',
        viewsCount: 1,
        rating: 5.0,
        suggestedCapo: 0,
        lyrics: {
          sinhala: item.sinhalaLyrics,
          romanized: item.romanizedLyrics || item.sinhalaLyrics,
          english: '',
          meaningSummary: 'Community-contributed lyrics.',
        },
        chordPro: item.chordPro || `[${item.keySignature || 'Am'}] ${item.sinhalaLyrics.split('\n')[0] || ''}`,
        karaokeLines: item.sinhalaLyrics.split(/\r?\n/).filter(Boolean).map((line, idx) => ({
          timeMs: idx * 4000 + 1000,
          durationMs: 3600,
          textSi: line,
          textEn: (item.romanizedLyrics || '').split(/\r?\n/)[idx] || line,
        })),
        annotations: [],
      };
      addSongToCatalog(song);
      publishedSlug = slug;
    }

    return NextResponse.json({
      success: true,
      item,
      publishedSlug,
      remaining: getPendingModerationItems(),
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }
}
