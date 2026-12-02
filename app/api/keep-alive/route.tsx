import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

export const dynamic = 'force-dynamic';

// Keep-alive ping to prevent Supabase free tier from pausing after 7 idle days.
// Triggered daily by the Vercel cron defined in vercel.json.
export async function GET() {
  try {
    const { error } = await supabase.from('guests').select('id').limit(1);
    if (error) {
      console.error('[keep-alive] Supabase query failed:', error.message);
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, at: new Date().toISOString() });
  } catch (err) {
    console.error('[keep-alive] Unexpected error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
