-- Keep existing comments when switching from per-page to per-album threads.
UPDATE public.gallery_comments
SET media_id = 'wedding-album'
WHERE starts_with(media_id, 'drive-album-');

UPDATE public.gallery_comments
SET media_id = 'photobooth-album'
WHERE starts_with(media_id, 'drive-photobooth-album-');
