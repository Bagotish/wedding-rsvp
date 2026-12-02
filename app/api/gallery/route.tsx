import { NextResponse } from 'next/server';

const DRIVE_FOLDERS = {
  photobooth: process.env.GOOGLE_DRIVE_PHOTOBOOTH_FOLDER_ID || '',
  nikah: process.env.GOOGLE_DRIVE_NIKAH_FOLDER_ID || '1Uf8DMK8JrfKAitmUhj0SdQO7hf8GV9dW',
  sanding: process.env.GOOGLE_DRIVE_SANDING_FOLDER_ID || '1XrZQcC6iIsvXBFdKeRJ6pNuzlO3lF6WS',
  prewedding: process.env.GOOGLE_DRIVE_PREWEDDING_FOLDER_ID || '1XZSsSDyIpSUw2SF4YdJadzsxg5H7ctuN',
  album: process.env.GOOGLE_DRIVE_ALBUM_FOLDER_ID || '1szd77QeWfw8Bod84K53Lkeyc8jGIalf9',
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

  const files: DriveFile[] = [];
  const mimePrefix = category === 'video' ? 'video/' : 'image/';
  let pageToken: string | undefined;
  do {
    const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.search = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false and mimeType contains '${mimePrefix}'`,
      fields: 'nextPageToken,files(id,name,mimeType,thumbnailLink)',
      pageSize: '1000',
      orderBy: category === 'album' ? 'name_natural' : 'name',
      key: apiKey,
    }).toString();
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const response = await fetch(url, { next: { revalidate: 300 } });
    if (!response.ok) {
      console.warn(`[gallery] Drive request for ${category} failed (${response.status})`);
      break;
    }
    const data = await response.json();
    if (Array.isArray(data.files)) files.push(...data.files);
    pageToken = data.nextPageToken;
  } while (pageToken);

  if (category === 'album') {
    const pageNumber = (name: string) => /window cover/i.test(name)
      ? 0
      : Number(name.match(/_(\d+)\.[^.]+$/)?.[1] ?? Number.MAX_SAFE_INTEGER);
    files.sort((a, b) => pageNumber(a.name) - pageNumber(b.name));
  }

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
