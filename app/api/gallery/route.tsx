import { NextResponse } from 'next/server';
import { getGalleryItems } from '../../lib/driveGallery';
import { getCloudinaryGalleryItems } from '../../lib/cloudinaryGallery';
import type { GalleryCategory } from '../../data/postWeddingGallery';

export async function GET() {
  try {
    const source = process.env.GALLERY_MEDIA_SOURCE;
    if (source === 'drive') return NextResponse.json(await getGalleryItems());

    // Albums moved to Cloudinary first; the remaining categories stay on Drive
    // until their migration is explicitly requested.
    const cloudinaryCategories: GalleryCategory[] = ['album', 'photobooth-album'];
    const [cloudinaryItems, driveItems] = await Promise.all([
      getCloudinaryGalleryItems(cloudinaryCategories),
      getGalleryItems(),
    ]);
    const driveFallback = driveItems.filter(
      (item) => !cloudinaryCategories.includes(item.category)
    );
    const visibleCloudinaryItems = cloudinaryItems.filter(
      (item) => !(item.category === 'album' && /_59(?:\.|$)/i.test(item.title || ''))
    );
    return NextResponse.json([...visibleCloudinaryItems, ...driveFallback]);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}
