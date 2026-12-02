export type GalleryCategory = 'photobooth' | 'nikah' | 'sanding' | 'prewedding' | 'video' | 'album';

export interface GalleryMediaItem {
  id: string;
  category: GalleryCategory;
  title?: string;
  /** Local path (e.g. '/gallery/photobooth/01.jpg') or external URL (Cloudinary, Google Drive, YouTube, etc.) */
  src: string;
  /** Optional thumbnail URL for videos */
  thumbnail?: string;
  /** Optional date or note */
  caption?: string;
}

/**
 * Add your post-wedding media here (or drop files into:
 * - public/gallery/photobooth/
 * - public/gallery/nikah/
 * - public/gallery/sanding/
 * - public/gallery/prewedding/
 * - public/gallery/video/
 * and reference them as '/gallery/photobooth/filename.jpg').
 */
export const POST_WEDDING_MEDIA: GalleryMediaItem[] = [
  // Example Photobooth:
  // {
  //   id: 'pb-1',
  //   category: 'photobooth',
  //   title: 'Photobooth #1',
  //   src: '/gallery/photobooth/01.jpg',
  // },
  //
  // Example Nikah:
  // {
  //   id: 'ps-1',
  //   category: 'nikah',
  //   title: 'Outdoor Portrait',
  //   src: '/gallery/nikah/01.jpg',
  // },
  //
  // Example Video (MP4 or YouTube/Google Drive URL):
  // {
  //   id: 'vid-1',
  //   category: 'video',
  //   title: 'Wedding Highlight',
  //   src: '/gallery/video/highlight.mp4',
  //   thumbnail: '/gallery/nikah/01.jpg',
  // },
];
