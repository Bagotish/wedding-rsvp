// One-off migration: copy the Drive gallery assets into Cloudinary, mirroring folders.
//
// Folders in Cloudinary: nikah/, sanding/, prewedding/, album/, photobooth/<session>/,
// photobooth-album/, video/ — matching the Google Drive structure.
//
// Usage:
//   node --env-file=.env.local scripts/migrate-drive-to-cloudinary.mjs [--dry-run] [--cached-only] [--only=nikah,photobooth]
//
// Safe to re-run: downloaded files are cached in .migration-cache/ and already-uploaded
// assets are skipped (overwrite:false reports "already exists").
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, openAsBlob } from 'node:fs';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

const KEY = process.env.GOOGLE_DRIVE_API_KEY;
const CLOUD = process.env.CLOUDINARY_CLOUD_NAME;
const CAPI = process.env.CLOUDINARY_API_KEY;
const CSECRET = process.env.CLOUDINARY_API_SECRET;
if (!KEY || !CLOUD || !CAPI || !CSECRET) throw new Error('Missing Drive or Cloudinary credentials in env');

const DRIVE_FOLDERS = {
  video: process.env.GOOGLE_DRIVE_VIDEO_FOLDER_ID || '1t6XiFcqnr0HCUSd2G6AdfgaLfAaw7NAK',
  nikah: process.env.GOOGLE_DRIVE_NIKAH_FOLDER_ID || '1Uf8DMK8JrfKAitmUhj0SdQO7hf8GV9dW',
  sanding: process.env.GOOGLE_DRIVE_SANDING_FOLDER_ID || '1XrZQcC6iIsvXBFdKeRJ6pNuzlO3lF6WS',
  prewedding: process.env.GOOGLE_DRIVE_PREWEDDING_FOLDER_ID || '1XZSsSDyIpSUw2SF4YdJadzsxg5H7ctuN',
  album: process.env.GOOGLE_DRIVE_ALBUM_FOLDER_ID || '1szd77QeWfw8Bod84K53Lkeyc8jGIalf9',
  photobooth: process.env.GOOGLE_DRIVE_PHOTOBOOTH_FOLDER_ID || '12_dtKLFui0ffSN0RZFlpOERXgmogvK94',
  'photobooth-album': process.env.GOOGLE_DRIVE_PHOTOBOOTH_ALBUM_FOLDER_ID || '1HY5BqloKrHR9Eve5p8rCxBKVm5w5eHbV',
};
const ORDER = ['video', 'nikah', 'sanding', 'prewedding', 'album', 'photobooth', 'photobooth-album'];
const FOLDER = 'application/vnd.google-apps.folder';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const CACHED_ONLY = args.includes('--cached-only');
const LIMIT = Number(args.find((arg) => arg.startsWith('--limit='))?.slice(8) ?? Infinity);
const ONLY = new Set(args.filter((a) => a.startsWith('--only=')).flatMap((a) => a.slice(7).split(',')));
const CACHE_DIR = '.migration-cache';
const STATE_FILE = path.join(CACHE_DIR, 'state.json');

const auth = 'Basic ' + Buffer.from(`${CAPI}:${CSECRET}`).toString('base64');

const log = (...m) => console.log(`[${new Date().toISOString().slice(11, 19)}]`, ...m);
const gb = (n) => `${(n / 1e9).toFixed(2)} GB`;

function signCloudinary(params) {
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&');
  return createHash('sha1').update(toSign + CSECRET).digest('hex');
}

async function upload({ resourceType, local, file, publicId, folder }) {
  const blob = await openAsBlob(local, { type: file.mimeType });
  const size = Number(file.size);
  const chunkSize = size > 100_000_000 ? 20_000_000 : size;
  let body;
  for (let offset = 0; offset < size; offset += chunkSize) {
    const end = Math.min(offset + chunkSize, size);
    const params = { public_id: publicId, asset_folder: folder, display_name: stripExt(file.name), timestamp: String(Math.floor(Date.now() / 1000)), overwrite: 'false' };
    const form = new FormData();
    form.set('file', blob.slice(offset, end, file.mimeType), path.basename(file.name));
    form.set('api_key', CAPI);
    for (const [key, value] of Object.entries(params)) form.set(key, value);
    form.set('signature', signCloudinary(params));
    const headers = chunkSize < size ? { 'X-Unique-Upload-Id': `${file.id}-${process.pid}`, 'Content-Range': `bytes ${offset}-${end - 1}/${size}` } : {};
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/${resourceType}/upload`, { method: 'POST', headers, body: form, signal: AbortSignal.timeout(120_000) });
    body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Cloudinary ${res.status}: ${body.error?.message ?? 'upload rejected'}`);
  }
  if (body?.done === false || body?.public_id !== publicId || body?.asset_folder !== folder || body?.bytes !== size) {
    throw new Error('Cloudinary did not confirm matching ID, folder and byte count');
  }
  return body.asset_id;
}

async function createFolder(folder) {
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/folders/${folder}`, { method: 'POST', headers: { Authorization: auth } });
  if (!res.ok) throw new Error(`Could not create Cloudinary folder ${folder}: ${res.status}`);
}

async function driveList(folderId) {
  const out = [];
  let token;
  do {
    const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.search = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      fields: 'nextPageToken,files(id,name,mimeType,size,md5Checksum,shortcutDetails)',
      pageSize: '1000',
      key: KEY,
    });
    if (token) url.searchParams.set('pageToken', token);
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`Drive list failed ${res.status} for ${folderId}`);
    const data = await res.json();
    out.push(...(data.files ?? []));
    token = data.nextPageToken;
  } while (token);
  return out;
}

function isFolder(f) {
  return f.mimeType === FOLDER || f.shortcutDetails?.targetMimeType === FOLDER;
}

async function listAssets(category) {
  const files = await driveList(DRIVE_FOLDERS[category]);
  const media = files.filter((f) => !isFolder(f));
  if (category !== 'photobooth') return media.map((f) => ({ ...f, session: undefined }));
  const out = media.map((f) => ({ ...f, session: undefined }));
  for (const folder of files.filter(isFolder)) {
    for (const child of await driveList(folder.shortcutDetails?.targetId ?? folder.id)) {
      if (isFolder(child)) continue;
      out.push({ ...child, session: { id: folder.id, name: folder.name } });
    }
  }
  return out;
}

async function loadState() {
  try {
    return JSON.parse(await readFile(STATE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

async function saveState(state) {
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(`${STATE_FILE}.tmp`, JSON.stringify(state, null, 1));
  await rename(`${STATE_FILE}.tmp`, STATE_FILE);
}

const cachePath = (file) => path.join(CACHE_DIR, `${file.id}${path.extname(file.name) || ''}`);

async function validCopy(file, filePath) {
  if ((await stat(filePath).catch(() => null))?.size !== Number(file.size)) return false;
  if (!file.md5Checksum) return true;
  const hash = createHash('md5');
  for await (const chunk of createReadStream(filePath)) hash.update(chunk);
  return hash.digest('hex') === file.md5Checksum;
}

async function download(file) {
  const filePath = cachePath(file);
  if (await validCopy(file, filePath)) return filePath;
  if (CACHED_ONLY) return null;
  const url = `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media&key=${encodeURIComponent(KEY)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(300_000) });
  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`Drive download ${res.status}`);
  }
  const partial = `${filePath}.partial`;
  await pipeline(res.body, createWriteStream(partial, { mode: 0o600 }));
  if (!(await validCopy(file, partial))) throw new Error('Drive download size/checksum mismatch');
  await rename(partial, filePath);
  return filePath;
}

const safe = (s) => s.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '') || 'untitled';
const stripExt = (name) => name.replace(/\.[^/.]+$/, '');

function cloudinaryPath(category, file) {
  const base = stripExt(file.name);
  if (category === 'photobooth') {
    if (file.session) return { folder: `photobooth/${safe(file.session.name)}`, publicId: `photobooth/${safe(file.session.name)}/${safe(base)}` };
    return { folder: 'photobooth', publicId: `photobooth/${safe(base)}` };
  }
  return { folder: category, publicId: `${category}/${safe(base)}` };
}

async function run() {
  const state = await loadState();
  await mkdir(CACHE_DIR, { recursive: true });
  const planned = [];
  for (const category of ORDER) {
    if (ONLY.size && !ONLY.has(category)) continue;
    const assets = (await listAssets(category)).filter((f) => f.mimeType?.startsWith('image/') || f.mimeType?.startsWith('video/'));
    planned.push({ category, assets });
  }

  const totalBytes = planned.reduce((sum, c) => sum + c.assets.reduce((s, f) => s + (Number(f.size) || 0), 0), 0);
  log(`Planned: ${planned.reduce((s, c) => s + c.assets.length, 0)} assets, ${gb(totalBytes)}${DRY ? ' (dry run)' : ''}`);

  let mediaLimits = {};
  if (!DRY) {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/usage`, { headers: { Authorization: auth }, signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`Cloudinary usage ${res.status}`);
    mediaLimits = (await res.json()).media_limits ?? {};
  }

  const folders = new Set();
  const stats = { uploaded: 0, skipped: 0, missing: 0, oversized: 0, failed: 0, bytes: 0 };
  const failures = [];
  let driveBlocked = false;

  categories: for (const { category, assets } of planned) {
    log(`— ${category}: ${assets.length} assets`);
    for (const file of assets) {
      const { folder, publicId } = cloudinaryPath(category, file);
      const resourceType = file.mimeType?.startsWith('video/') ? 'video' : 'image';
      const key = `${CLOUD}:${resourceType}:${file.id}`;
      if (state[key]?.publicId === publicId && state[key]?.size === file.size) {
        stats.skipped += 1;
        continue;
      }
      if (DRY) {
        log(`  would upload ${file.name} -> ${publicId} (${folder})`);
        continue;
      }
      try {
        const max = mediaLimits[`${resourceType}_max_size_bytes`];
        if (max && Number(file.size) > max) {
          stats.oversized += 1;
          log(`  OVER LIMIT ${file.name}: ${file.size} bytes (max ${max})`);
          continue;
        }
        const local = driveBlocked ? (await validCopy(file, cachePath(file)) ? cachePath(file) : null) : await download(file);
        if (!local) {
          stats.missing += 1;
          continue;
        }
        if (!folders.has(folder)) {
          await createFolder(folder);
          folders.add(folder);
        }
        const assetId = await upload({ resourceType, local, file, publicId, folder });
        stats.uploaded += 1;
        stats.bytes += Number(file.size) || 0;
        state[key] = { assetId, publicId, size: file.size };
        await saveState(state);
        if (stats.uploaded === 1 || stats.uploaded % 10 === 0) log(`  verified ${stats.uploaded} uploads · ${stats.bytes} bytes`);
        if (stats.uploaded >= LIMIT) break categories;
      } catch (error) {
        if (error.message === 'Drive download 403') {
          driveBlocked = true;
          stats.missing += 1;
          log('Drive blocked downloads (403); continuing only with verified cached originals');
          continue;
        }
        stats.failed += 1;
        failures.push({ file: file.name, publicId, error: error.message });
        log(`  FAILED ${file.name}: ${error.message}`);
        if (stats.failed >= 3) break categories;
      }
    }
    await saveState(state);
  }

  await saveState(state);
  await writeFile(path.join(CACHE_DIR, 'failures.json'), JSON.stringify(failures, null, 1));
  log(`Finished: uploaded ${stats.uploaded}, previously verified ${stats.skipped}, unavailable ${stats.missing}, oversized ${stats.oversized}, failed ${stats.failed}, ${stats.bytes} bytes uploaded`);
  if (stats.failed || stats.missing || stats.oversized) process.exitCode = 1;
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

process.on('unhandledRejection', (error) => {
  console.error(error);
  process.exitCode = 1;
});
