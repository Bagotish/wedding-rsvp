import { NextResponse } from 'next/server';
import { getGalleryItems } from '../../lib/driveGallery';

export async function GET() {
  try {
    return NextResponse.json(await getGalleryItems());
  } catch {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}
