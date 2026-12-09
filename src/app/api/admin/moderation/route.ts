import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';

interface ModerationItem {
  id: string;
  title: string;
  artist: string;
  submittedBy: string;
  type: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
}

const moderationStore: ModerationItem[] = [
  { id: 'item-1', title: 'Aadara Hasakemi', artist: 'H. R. Jothipala', submittedBy: 'kamal_perera', type: 'Chords Submission', status: 'PENDING' },
  { id: 'item-2', title: 'Sanda Mithuri', artist: 'Sunil Santha', submittedBy: 'nuwan_d', type: 'Tamil Translation', status: 'PENDING' },
  { id: 'item-3', title: 'Ran Kenden', artist: 'Nanda Malini', submittedBy: 'sunil_lk', type: 'Metadata Edit', status: 'PENDING' },
];

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    items: moderationStore.filter((i) => i.status === 'PENDING'),
    historyCount: moderationStore.filter((i) => i.status !== 'PENDING').length,
  });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id : '';
    const decision = body?.decision === 'APPROVED' || body?.decision === 'REJECTED' ? body.decision : null;

    if (!id || !decision) {
      return NextResponse.json({ success: false, error: 'Invalid id or decision.' }, { status: 400 });
    }

    const item = moderationStore.find((i) => i.id === id);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Moderation item not found.' }, { status: 404 });
    }

    item.status = decision;
    item.reviewedBy = session.email;

    return NextResponse.json({
      success: true,
      item,
      remaining: moderationStore.filter((i) => i.status === 'PENDING'),
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }
}
