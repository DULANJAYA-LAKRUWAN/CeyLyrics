import { NextRequest, NextResponse } from 'next/server';
import { addModerationSubmission } from '@/lib/moderationStore';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const MAX_SHORT_FIELD = 160;
const MAX_LYRICS_FIELD = 20000;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`public:submissions:${ip}`, 15, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: 'Submission rate limit exceeded. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await request.json();
    const title = typeof body?.title === 'string' ? body.title.trim().slice(0, MAX_SHORT_FIELD) : '';
    const artist = typeof body?.artist === 'string' ? body.artist.trim().slice(0, MAX_SHORT_FIELD) : '';
    const submittedBy =
      typeof body?.submittedBy === 'string' && body.submittedBy.trim()
        ? body.submittedBy.trim().slice(0, 80)
        : 'community_user';
    const type =
      typeof body?.type === 'string' && body.type.trim()
        ? body.type.trim().slice(0, 60)
        : 'Lyrics Submission';

    if (!title || !artist) {
      return NextResponse.json(
        { success: false, error: 'Song title and artist name are required.' },
        { status: 400 }
      );
    }

    const sinhalaLyrics = typeof body?.sinhalaLyrics === 'string' ? body.sinhalaLyrics.trim() : undefined;
    const romanizedLyrics = typeof body?.romanizedLyrics === 'string' ? body.romanizedLyrics.trim() : undefined;
    const chordPro = typeof body?.chordPro === 'string' ? body.chordPro.trim() : undefined;

    if (
      (sinhalaLyrics && sinhalaLyrics.length > MAX_LYRICS_FIELD) ||
      (romanizedLyrics && romanizedLyrics.length > MAX_LYRICS_FIELD) ||
      (chordPro && chordPro.length > MAX_LYRICS_FIELD)
    ) {
      return NextResponse.json(
        { success: false, error: `Lyrics and chord fields must not exceed ${MAX_LYRICS_FIELD} characters.` },
        { status: 413 }
      );
    }

    const item = addModerationSubmission({
      title,
      titleSi: typeof body?.titleSi === 'string' ? body.titleSi.trim().slice(0, MAX_SHORT_FIELD) : undefined,
      artist,
      genre: typeof body?.genre === 'string' ? body.genre.trim().slice(0, 60) : 'Sarala Gee',
      keySignature: typeof body?.keySignature === 'string' ? body.keySignature.trim().slice(0, 20) : 'Am',
      sinhalaLyrics,
      romanizedLyrics,
      chordPro,
      submittedBy,
      type,
    });

    return NextResponse.json({ success: true, submission: item }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid submission payload.' }, { status: 400 });
  }
}
