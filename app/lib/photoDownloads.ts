import type { GalleryMediaItem } from '../data/postWeddingGallery';

type ShouldWatermark = (item: GalleryMediaItem, index: number) => boolean;

let logoPromise: Promise<HTMLImageElement> | undefined;

function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

async function addWatermark(photo: Blob) {
  const url = URL.createObjectURL(photo);
  const canvas = document.createElement('canvas');
  try {
    const [image, logo] = await Promise.all([
      loadImage(url),
      logoPromise ??= loadImage('/image/93.png').catch((error) => {
        logoPromise = undefined;
        throw error;
      }),
    ]);
    const { naturalWidth: width, naturalHeight: height } = image;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Watermark canvas unavailable');
    context.drawImage(image, 0, 0);

    const shortSide = Math.min(width, height);
    const inset = Math.round(shortSide * 0.025);
    const mark = document.createElement('canvas');
    mark.width = Math.max(1, Math.round(shortSide * 0.12));
    mark.height = Math.max(1, Math.round(mark.width * logo.naturalHeight / logo.naturalWidth));
    const ink = mark.getContext('2d');
    if (!ink) throw new Error('Watermark canvas unavailable');
    ink.drawImage(logo, 0, 0, mark.width, mark.height);
    ink.globalCompositeOperation = 'source-in';
    ink.fillStyle = '#fff';
    ink.fillRect(0, 0, mark.width, mark.height);

    context.globalAlpha = 0.75;
    context.shadowColor = 'rgba(0, 0, 0, 0.65)';
    context.shadowBlur = Math.max(1, mark.width * 0.05);
    context.drawImage(mark, width - mark.width - inset, height - mark.height - inset);

    const type = photo.type === 'image/jpeg' || photo.type === 'image/webp' ? photo.type : 'image/png';
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Watermarked photo export failed')), type, 0.95);
    });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    URL.revokeObjectURL(url);
  }
}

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

async function getPhoto(item: GalleryMediaItem, bulk: boolean, watermark: boolean) {
  const url = item.src.startsWith('https://lh3.googleusercontent.com/d/')
    ? `${item.src}=${bulk ? 's1600' : 's0'}`
    : item.src;
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error('Photo download failed');
  const original = await response.blob();
  if (!original.type.startsWith('image/')) throw new Error('Invalid photo');
  const blob = watermark ? await addWatermark(original) : original;
  const type = blob.type.split('/')[1];
  const name = (item.title || item.id).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').trim().slice(0, 120) || 'photo';
  return { blob, filename: `${name}.${type === 'jpeg' ? 'jpg' : type === 'svg+xml' ? 'svg' : type}` };
}

export async function downloadPhoto(item: GalleryMediaItem, watermark = true) {
  const { blob, filename } = await getPhoto(item, false, watermark);
  save(blob, filename);
}

export async function downloadPhotoZip(items: GalleryMediaItem[], album: string, onProgress: (done: number) => void, shouldWatermark: ShouldWatermark = () => true) {
  const { Zip, ZipPassThrough } = await import('fflate');
  const parts: ArrayBuffer[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    parts.push(new Uint8Array(chunk).buffer);
  });
  let failed = 0;
  // Limit concurrent canvases to keep memory down on phones.
  const batchSize = 2;
  for (let start = 0; start < items.length; start += batchSize) {
    const batch = await Promise.allSettled(items.slice(start, start + batchSize).map((item, offset) => getPhoto(item, true, shouldWatermark(item, start + offset))));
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
