import { readdir } from 'node:fs/promises';
import path from 'node:path';
import cloudinary from 'cloudinary';

const source = process.argv[2];
const folder = process.argv[3] || 'album';
if (!source) throw new Error('Usage: node --env-file=.env.local scripts/upload-local-folder-to-cloudinary.mjs <folder> [cloudinary-folder]');

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const files = (await readdir(source, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp|heic|avif)$/i.test(entry.name))
  .map((entry) => entry.name)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

const safeName = (name) => name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]+/g, '_');
let uploaded = 0;
let skipped = 0;
let failed = 0;

for (const name of files) {
  const publicId = `${folder}/${safeName(name)}`;
  try {
    const result = await cloudinary.v2.uploader.upload(path.join(source, name), {
      folder,
      public_id: safeName(name),
      resource_type: 'image',
      overwrite: false,
      use_filename: false,
      unique_filename: false,
      invalidate: false,
    });
    uploaded += 1;
    console.log(`[${uploaded + skipped}/${files.length}] uploaded ${name} -> ${result.public_id}`);
  } catch (error) {
    if (String(error?.error?.message || error?.message).includes('already exists')) {
      skipped += 1;
      console.log(`[${uploaded + skipped}/${files.length}] exists ${publicId}`);
    } else {
      failed += 1;
      console.error(`FAILED ${name}:`, error?.error?.message || error?.message || error);
    }
  }
}

console.log(`Finished: ${uploaded} uploaded, ${skipped} already existed, ${failed} failed, ${files.length} total`);
if (failed) process.exitCode = 1;
