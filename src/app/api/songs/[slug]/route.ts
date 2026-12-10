import { NextRequest, NextResponse } from 'next/server';
import { getSongBySlug } from '@/lib/songs';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { slug } = await params;
  const song = getSongBySlug(slug);

  if (!song) {
    return NextResponse.json(
      { success: false, error: `Song with slug '${slug}' not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      song,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
  );
}
