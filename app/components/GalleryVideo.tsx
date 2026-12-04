'use client';

import { useState } from 'react';
import type { GalleryMediaItem } from '../data/postWeddingGallery';
import { QuickTimeVideo } from './QuickTimeVideo';

export function getDriveVideoId(src: string) {
  return src.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)(?:[/?#]|$)/)?.[1];
}

export function GalleryVideo({ item, className, customFullscreen = false }: {
  item: GalleryMediaItem;
  className: string;
  customFullscreen?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [useDrivePlayer, setUseDrivePlayer] = useState(false);
  const driveId = getDriveVideoId(item.src);
  const driveView = driveId && `https://drive.google.com/file/d/${driveId}/view`;
  const youtubeId = item.src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1];
  const isDriveGalleryItem = driveId && (item.category === 'video' || item.category === 'photobooth')
    && item.id === `drive-${item.category}-${driveId}`;

  if (youtubeId || (driveId && (!isDriveGalleryItem || useDrivePlayer))) {
    return <iframe
      src={youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : `https://drive.google.com/file/d/${driveId}/preview`}
      title={item.title || 'Video'} className={className}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
    />;
  }

  if (failed) {
    return <div role="status" className={`${className} grid place-content-center gap-3 bg-black px-4 text-center text-sm text-white`}>
      <p>Video playback couldn’t start.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => setFailed(false)} className="min-h-11 rounded-full bg-white/15 px-4">Try again</button>
        {driveView && <>
          <button type="button" onClick={() => setUseDrivePlayer(true)} className="min-h-11 rounded-full bg-white/15 px-4">Try Drive player</button>
          <a href={driveView} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-white/15 px-4">Open in Google Drive</a>
        </>}
      </div>
    </div>;
  }

  return <QuickTimeVideo
    src={isDriveGalleryItem ? `/api/gallery-video/${item.category}/${driveId}` : item.src}
    poster={item.thumbnail}
    aria-label={item.title || 'Video'}
    controlsList={customFullscreen ? 'nofullscreen' : undefined}
    playsInline
    preload="metadata"
    onError={() => setFailed(true)}
    className={className}
  />;
}
