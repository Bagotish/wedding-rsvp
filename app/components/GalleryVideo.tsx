'use client';

import { useState } from 'react';
import type { GalleryMediaItem } from '../data/postWeddingGallery';
import { QuickTimeVideo } from './QuickTimeVideo';
import { useLanguage } from './LanguageProvider';

export function getDriveVideoId(src: string) {
  return src.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)(?:[/?#]|$)/)?.[1];
}

export function GalleryVideo({ item, className, customFullscreen = false, autoPlay = false, preferDrive = false }: {
  item: GalleryMediaItem;
  className: string;
  customFullscreen?: boolean;
  autoPlay?: boolean;
  preferDrive?: boolean;
}) {
  const { t, text } = useLanguage();
  const [failed, setFailed] = useState(false);
  const [useDrivePlayer, setUseDrivePlayer] = useState(preferDrive);
  const driveId = getDriveVideoId(item.src);
  const driveView = driveId && `https://drive.google.com/file/d/${driveId}/view`;
  const youtubeId = item.src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1];
  const isDriveGalleryItem = driveId && (item.category === 'video' || item.category === 'photobooth')
    && item.id === `drive-${item.category}-${driveId}`;

  if (!failed && (youtubeId || (driveId && (!isDriveGalleryItem || useDrivePlayer)))) {
    return <div className={`${className} flex flex-col bg-black text-white`}>
      <iframe
        src={youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : `https://drive.google.com/file/d/${driveId}/preview`}
        title={item.title || 'Video'} className="min-h-0 w-full flex-1"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
        onError={() => setFailed(true)}
      />
      <div className="shrink-0 px-3 text-center text-xs">
        <a href={driveView || `https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {driveView ? t('openDrive') : text('Buka di YouTube', 'Open on YouTube')}
        </a>
      </div>
    </div>;
  }

  if (failed) {
    return <div className={`${className} grid place-content-center gap-3 bg-black px-4 text-center text-sm text-white`}>
      <p role="status">{t('videoUnavailable')}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => { setFailed(false); if (useDrivePlayer) setUseDrivePlayer(false); }} className="min-h-11 rounded-full bg-white/15 px-4">{t('tryAgain')}</button>
        {driveView && <>
          {isDriveGalleryItem && !useDrivePlayer && <button type="button" onClick={() => { setUseDrivePlayer(true); setFailed(false); }} className="min-h-11 rounded-full bg-white/15 px-4">{t('tryDrive')}</button>}
          <a href={driveView} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-white/15 px-4">{t('openDrive')}</a>
        </>}
        {youtubeId && <a href={`https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-white/15 px-4">{text('Buka di YouTube', 'Open on YouTube')}</a>}
      </div>
    </div>;
  }

  return <QuickTimeVideo
    src={isDriveGalleryItem ? `/api/gallery-video/${item.category}/${driveId}` : item.src}
    poster={item.thumbnail}
    aria-label={item.title || 'Video'}
    controlsList={customFullscreen ? 'nofullscreen' : undefined}
    playsInline
    autoPlay={autoPlay}
    preload="metadata"
    onError={() => setFailed(true)}
    className={className}
  />;
}
