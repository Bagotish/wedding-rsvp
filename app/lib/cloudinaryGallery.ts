import cloudinary from 'cloudinary';
import type { GalleryMediaItem, GalleryCategory } from '../data/postWeddingGallery';

const categories: GalleryCategory[] = [
  'video',
  'nikah',
  'sanding',
  'prewedding',
  'album',
  'photobooth',
  'photobooth-album',
  'tunang',
  'photobooth-2',
];

// The cloud name is intentionally public and existing deployments configure it
// as NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME. Keep accepting the server-side name too,
// so the gallery does not fail solely because the public variable is used.
const cloudName = () =>
  process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

function configured() {
  return Boolean(
    cloudName() &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function setup() {
  cloudinary.v2.config({
    cloud_name: cloudName(),
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

async function resources(resourceType: 'image' | 'video', prefix: string) {
  const result: Array<Record<string, unknown>> = [];
  let nextCursor: string | undefined;

  do {
    const page = await cloudinary.v2.api.resources({
      type: 'upload',
      resource_type: resourceType,
      prefix,
      max_results: 500,
      ...(nextCursor ? { next_cursor: nextCursor } : {}),
    });
    result.push(...(page.resources ?? []).filter((resource: Record<string, unknown>) => resource.resource_type === resourceType));
    nextCursor = page.next_cursor;
  } while (nextCursor);

  // Cloudinary's dynamic-folder uploads keep the folder in asset_folder while
  // the public ID stays at the account root. Include those assets as well as
  // the older uploads whose public IDs contain the folder prefix.
  if (result.length === 0) {
    const assetFolder = prefix.replace(/\/$/, '');
    let assetFolderCursor: string | undefined;
    do {
      const page = await cloudinary.v2.api.resources_by_asset_folder(assetFolder, {
        resource_type: resourceType,
        max_results: 500,
        ...(assetFolderCursor ? { next_cursor: assetFolderCursor } : {}),
      });
      result.push(...(page.resources ?? []).filter((resource: Record<string, unknown>) => resource.resource_type === resourceType));
      assetFolderCursor = page.next_cursor;
    } while (assetFolderCursor);
  }

  return result;
}

function toItem(resource: Record<string, unknown>, resourceType: 'image' | 'video', category: GalleryCategory): GalleryMediaItem {
  const publicId = String(resource.public_id);
  const parts = publicId.split('/');
  const sessionName = category === 'photobooth' && parts.length > 2 ? parts[1] : undefined;
  const title = String(resource.display_name || parts.at(-1) || publicId);
  const source = String(resource.secure_url);
  const thumbnail = resourceType === 'video'
    ? cloudinary.v2.url(publicId, {
        resource_type: 'video',
        secure: true,
        format: 'jpg',
        transformation: [{ width: 900, height: 900, crop: 'fill', quality: 'auto' }],
      })
    : cloudinary.v2.url(publicId, {
        secure: true,
        transformation: [{ width: 900, height: 900, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      });

  return {
    id: `cloudinary-${resourceType}-${publicId}`,
    category,
    mediaType: resourceType,
    session: sessionName ? { id: sessionName, name: sessionName } : undefined,
    title,
    src: source,
    thumbnail: String(thumbnail),
    image_url: source,
  } as GalleryMediaItem & { image_url: string; name: string };
}

export async function getCloudinaryGalleryItems(
  requestedCategories: GalleryCategory[] = categories
): Promise<GalleryMediaItem[]> {
  if (!configured()) return [];
  setup();

  const output: GalleryMediaItem[] = [];
  for (const category of requestedCategories) {
    const [images, videos] = await Promise.all([
      resources('image', `${category}/`),
      resources('video', `${category}/`),
    ]);
    output.push(
      ...images.map((item) => toItem(item, 'image', category)),
      ...videos.map((item) => toItem(item, 'video', category)),
    );
  }

  const unique = [...new Map(output.map((item) => [item.id, item])).values()];
  return unique.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}
