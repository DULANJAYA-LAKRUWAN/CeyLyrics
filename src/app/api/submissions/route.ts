import { NextRequest, NextResponse } from 'next/server';
import { addModerationSubmission } from '@/lib/moderationStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const artist = typeof body?.artist === 'string' ? body.artist.trim() : '';
    const submittedBy = typeof body?.submittedBy === 'string' && body.submittedBy.trim() ? body.submittedBy.trim() : 'community_user';
    const type = typeof body?.type === 'string' && body.type.trim() ? body.type.trim() : 'Lyrics Submission';

    if (!title || !artist) {
      return NextResponse.json(
        { success: false, error: 'Song title and artist name are required.' },
        { status: 400 }
      );
    }

    const item = addModerationSubmission({
      title,
      titleSi: typeof body?.titleSi === 'string' ? body.titleSi.trim() : undefined,
      artist,
      genre: typeof body?.genre === 'string' ? body.genre.trim() : 'Sarala Gee',
      keySignature: typeof body?.keySignature === 'string' ? body.keySignature.trim() : 'Am',
      sinhalaLyrics: typeof body?.sinhalaLyrics === 'string' ? body.sinhalaLyrics.trim() : undefined,
      romanizedLyrics: typeof body?.romanizedLyrics === 'string' ? body.romanizedLyrics.trim() : undefined,
      chordPro: typeof body?.chordPro === 'string' ? body.chordPro.trim() : undefined,
      submittedBy,
      type,
    });

    return NextResponse.json({ success: true, submission: item }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid submission payload.' }, { status: 400 });
  }
}
