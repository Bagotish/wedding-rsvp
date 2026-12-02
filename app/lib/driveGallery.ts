import { unstable_cache } from 'next/cache';

const DRIVE_FOLDERS = {
  photobooth: process.env.GOOGLE_DRIVE_PHOTOBOOTH_FOLDER_ID || '12_dtKLFui0ffSN0RZFlpOERXgmogvK94',
  nikah: process.env.GOOGLE_DRIVE_NIKAH_FOLDER_ID || '1Uf8DMK8JrfKAitmUhj0SdQO7hf8GV9dW',
  sanding: process.env.GOOGLE_DRIVE_SANDING_FOLDER_ID || '1XrZQcC6iIsvXBFdKeRJ6pNuzlO3lF6WS',
  prewedding: process.env.GOOGLE_DRIVE_PREWEDDING_FOLDER_ID || '1XZSsSDyIpSUw2SF4YdJadzsxg5H7ctuN',
  album: process.env.GOOGLE_DRIVE_ALBUM_FOLDER_ID || '1szd77QeWfw8Bod84K53Lkeyc8jGIalf9',
  'photobooth-album': process.env.GOOGLE_DRIVE_PHOTOBOOTH_ALBUM_FOLDER_ID || '1HY5BqloKrHR9Eve5p8rCxBKVm5w5eHbV',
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
  session?: { id: string; name: string };
}

async function listFiles(
  folderIds: string[],
  category: GalleryCategory,
  apiKey: string
): Promise<DriveFile[]> {
  if (!folderIds.length) return [];

  const files: DriveFile[] = [];
  const mimePrefix = category === 'video' ? 'video/' : 'image/';
  const parents = folderIds.map((id) => `'${id}' in parents`).join(' or ');
  const mimeFilter = category === 'photobooth'
    ? "(mimeType contains 'image/' or mimeType contains 'video/' or mimeType = 'application/vnd.google-apps.folder')"
    : `mimeType contains '${mimePrefix}'`;
  let pageToken: string | undefined;
  do {
    const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.search = new URLSearchParams({
      q: `(${parents}) and trashed = false and ${mimeFilter}`,
      fields: 'nextPageToken,files(id,name,mimeType,thumbnailLink)',
      pageSize: '1000',
      orderBy: category === 'album' || category === 'photobooth-album' ? 'name_natural' : 'name',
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
  return files;
}

async function fetchFolderFiles(folderId: string, category: GalleryCategory, apiKey: string) {
  if (!folderId) return [];
  const files = await listFiles([folderId], category, apiKey);
  if (category === 'photobooth') {
    const visited = new Set([folderId]);
    let folders = files.filter((file) => file.mimeType === 'application/vnd.google-apps.folder');
    while (folders.length > 0) {
      const pending = [...new Map(folders.map((file) => [file.id, file])).values()].filter((file) => !visited.has(file.id));
      folders = [];
      for (let start = 0; start < pending.length; start += 12) {
        const batch = pending.slice(start, start + 12);
        batch.forEach(({ id }) => visited.add(id));
        const results = await Promise.all(batch.map(async (folder) => {
          const session = folder.session ?? { id: folder.id, name: folder.name };
          return (await listFiles([folder.id], category, apiKey)).map((file) => ({ ...file, session }));
        }));
        const children = results.flat();
        for (const file of children) {
          if (file.mimeType === 'application/vnd.google-apps.folder') folders.push(file);
          else files.push(file);
        }
      }
    }
    const natural = new Intl.Collator('en', { numeric: true });
    files.sort((a, b) => {
      if (!a.session && b.session) return 1;
      if (a.session && !b.session) return -1;
      return natural.compare(a.session?.name ?? '', b.session?.name ?? '')
        || natural.compare(a.session?.id ?? '', b.session?.id ?? '')
        || natural.compare(a.name, b.name);
    });
  }

  if (category === 'album' || category === 'photobooth-album') {
    const pageNumber = (name: string) => /window cover|^frontcover\./i.test(name)
      ? 0
      : /^backcover\./i.test(name) ? Number.MAX_SAFE_INTEGER : Number(name.match(/(\d+)\.[^.]+$/)?.[1] ?? Number.MAX_SAFE_INTEGER - 1);
    files.sort((a, b) => pageNumber(a.name) - pageNumber(b.name));
  }

  return files
    .filter((file) => {
      if (category === 'photobooth') return file.mimeType?.startsWith('image/') || file.mimeType?.startsWith('video/');
      if (category === 'video') {
        return file.mimeType?.startsWith('video/') ?? true;
      }
      return file.mimeType?.startsWith('image/') ?? true;
    })
    .map((file) => ({
      id: `drive-${category}-${file.id}`,
      category,
      mediaType: file.mimeType?.startsWith('video/') ? 'video' : 'image',
      session: file.session,
      title: file.name.replace(/\.[^/.]+$/, ''),
      src:
         file.mimeType?.startsWith('video/')
          ? `https://drive.google.com/file/d/${file.id}/preview`
          : `https://lh3.googleusercontent.com/d/${file.id}`,
      thumbnail: file.thumbnailLink
        ? file.thumbnailLink.replace(/=s\d+$/, '=s600')
         : file.mimeType?.startsWith('video/')
        ? `https://drive.google.com/thumbnail?id=${file.id}&sz=w600`
        : undefined,
      // Keep image_url for backward compatibility with /gallery page
      image_url: `https://lh3.googleusercontent.com/d/${file.id}`,
      name: file.name,
    }));
}

export async function getGalleryItems() {
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) return [];
  const categories = Object.keys(DRIVE_FOLDERS) as GalleryCategory[];
  const results = await Promise.all(categories.map((category) => fetchFolderFiles(DRIVE_FOLDERS[category], category, apiKey)));
  return results.flat();
}

const getGalleryVideoIds = unstable_cache(async (category: 'video' | 'photobooth') => {
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) return [];
  const items = await fetchFolderFiles(DRIVE_FOLDERS[category], category, apiKey);
  return items.filter((item) => item.mediaType === 'video').map((item) => item.id);
}, ['gallery-video-ids'], { revalidate: 300 });

export async function isGalleryDriveVideo(id: string, category: 'video' | 'photobooth') {
  return (await getGalleryVideoIds(category)).includes(`drive-${category}-${id}`);
}
