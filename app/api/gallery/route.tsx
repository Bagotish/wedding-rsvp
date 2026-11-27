import { NextResponse } from 'next/server';

const DRIVE_FOLDERS = {
  photobooth: process.env.GOOGLE_DRIVE_PHOTOBOOTH_FOLDER_ID || '',
  photoshoot: process.env.GOOGLE_DRIVE_PHOTOSHOOT_FOLDER_ID || '',
  video:
    process.env.GOOGLE_DRIVE_VIDEO_FOLDER_ID ||
    '1t6XiFcqnr0HCUSd2G6AdfgaLfAaw7NAK',
} as const;

type GalleryCategory = keyof typeof DRIVE_FOLDERS;

interface DriveFile {
  id: string;
  name: string;
  mimeType?: string;
  thumbnailLink?: string;
}

async function fetchFolderFiles(
  folderId: string,
  category: GalleryCategory,
  apiKey: string
) {
  if (!folderId) return [];

  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent('files(id,name,mimeType,thumbnailLink)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=100&orderBy=name&key=${apiKey}`;

  const response = await fetch(url, { next: { revalidate: 300 } });
  if (!response.ok) return [];

  const data = await response.json();
  const files: DriveFile[] = Array.isArray(data.files) ? data.files : [];

  return files
    .filter((file) => {
      if (category === 'video') {
        return file.mimeType?.startsWith('video/') ?? true;
      }
      return file.mimeType?.startsWith('image/') ?? true;
    })
    .map((file) => ({
      id: `drive-${category}-${file.id}`,
      category,
      title: file.name.replace(/\.[^/.]+$/, ''),
      src:
        category === 'video'
          ? `https://drive.google.com/file/d/${file.id}/preview`
          : `https://lh3.googleusercontent.com/d/${file.id}`,
      thumbnail: file.thumbnailLink
        ? file.thumbnailLink.replace(/=s\d+$/, '=s600')
        : category === 'video'
        ? `https://drive.google.com/thumbnail?id=${file.id}&sz=w600`
        : undefined,
      // Keep image_url for backward compatibility with /gallery page
      image_url: `https://lh3.googleusercontent.com/d/${file.id}`,
      name: file.name,
    }));
}

export async function GET() {
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) {
    return NextResponse.json([]);
  }

  try {
    const categories = Object.keys(DRIVE_FOLDERS) as GalleryCategory[];
    const results = await Promise.all(
      categories.map((cat) => fetchFolderFiles(DRIVE_FOLDERS[cat], cat, apiKey))
    );
    return NextResponse.json(results.flat());
  } catch {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}
