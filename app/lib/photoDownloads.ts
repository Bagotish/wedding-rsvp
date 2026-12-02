import type { GalleryMediaItem } from '../data/postWeddingGallery';

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function getPhoto(item: GalleryMediaItem, bulk: boolean) {
  const url = item.src.startsWith('https://lh3.googleusercontent.com/d/')
    ? `${item.src}=${bulk ? 's1600' : 's0'}`
    : item.src;
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error('Photo download failed');
  const blob = await response.blob();
  const type = blob.type.split('/')[1];
  if (!blob.type.startsWith('image/')) throw new Error('Invalid photo');
  const name = (item.title || item.id).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').trim().slice(0, 120) || 'photo';
  return { blob, filename: `${name}.${type === 'jpeg' ? 'jpg' : type === 'svg+xml' ? 'svg' : type}` };
}

export async function downloadPhoto(item: GalleryMediaItem) {
  const { blob, filename } = await getPhoto(item, false);
  save(blob, filename);
}

export async function downloadPhotoZip(items: GalleryMediaItem[], album: string, onProgress: (done: number) => void) {
  const { Zip, ZipPassThrough } = await import('fflate');
  const parts: ArrayBuffer[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    parts.push(new Uint8Array(chunk).buffer);
  });
  let failed = 0;
  for (let start = 0; start < items.length; start += 5) {
    const batch = await Promise.allSettled(items.slice(start, start + 5).map((item) => getPhoto(item, true)));
    for (const [offset, result] of batch.entries()) {
      if (result.status === 'rejected') {
        failed++;
        continue;
      }
      const { blob, filename } = result.value;
      const entry = new ZipPassThrough(`${String(start + offset + 1).padStart(3, '0')}-${filename}`);
      zip.add(entry);
      entry.push(new Uint8Array(await blob.arrayBuffer()), true);
    }
    onProgress(Math.min(start + batch.length, items.length));
  }
  if (failed === items.length) throw new Error('No photos downloaded');
  zip.end();
  save(new Blob(parts, { type: 'application/zip' }), `${album}-photos.zip`);
  return failed;
}
