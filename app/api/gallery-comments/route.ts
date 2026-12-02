import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

export async function GET(request: Request) {
  const mediaId = new URL(request.url).searchParams.get('media_id');
  if (!mediaId || mediaId.length > 160) return NextResponse.json({ error: 'Invalid media ID' }, { status: 400 });
  const { data, error } = await supabase
    .from('gallery_comments')
    .select('id, media_id, name, message, created_at')
    .eq('media_id', mediaId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) {
    console.error('[gallery-comments] Read failed:', error.code);
    return NextResponse.json({ error: 'Comments unavailable' }, { status: 503 });
  }
  return NextResponse.json(data ?? [], { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    const mediaId = typeof body.media_id === 'string' ? body.media_id.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 280) : '';
    if (!mediaId || mediaId.length > 160 || !name || !message) return NextResponse.json({ error: 'Invalid comment' }, { status: 400 });
    const { data, error } = await supabase
      .from('gallery_comments')
      .insert({ media_id: mediaId, name, message })
      .select('id, media_id, name, message, created_at')
      .single();
    if (error) {
      console.error('[gallery-comments] Insert failed:', error.code);
      return NextResponse.json({ error: 'Comments unavailable' }, { status: 503 });
    }
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
