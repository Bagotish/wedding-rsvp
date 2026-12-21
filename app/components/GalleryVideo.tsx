'use client';

import type { GalleryMediaItem } from '../data/postWeddingGallery';
import { QuickTimeVideo } from './QuickTimeVideo';
import { useLanguage } from './LanguageProvider';

export function getDriveVideoId(src: string) {
  return src.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)(?:[/?#]|$)/)?.[1];
}

export function GalleryVideo({ item, className, customFullscreen = false, autoPlay = false }: {
  item: GalleryMediaItem;
  className: string;
  customFullscreen?: boolean;
  autoPlay?: boolean;
}) {
  const { t, text } = useLanguage();
  const driveId = getDriveVideoId(item.src);
  const driveView = driveId && `https://drive.google.com/file/d/${driveId}/view`;
  const youtubeId = item.src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1];
  const isDriveGalleryItem = driveId && (item.category === 'video' || item.category === 'photobooth')
    && item.id === `drive-${item.category}-${driveId}`;

  if (youtubeId || (driveId && !isDriveGalleryItem)) {
    return <div className={`${className} flex flex-col bg-black text-white`}>
      <iframe
        src={youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : `https://drive.google.com/file/d/${driveId}/preview`}
        title={item.title || 'Video'} className="min-h-0 w-full flex-1"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
      />
      <div className="shrink-0 px-3 text-center text-xs">
        <a href={driveView || `https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {driveView ? t('openDrive') : text('Buka di YouTube', 'Open on YouTube')}
        </a>
      </div>
    </div>;
  }

  return <QuickTimeVideo
    src={item.src}
    poster={item.thumbnail}
    aria-label={item.title || 'Video'}
    controlsList={customFullscreen ? 'nofullscreen' : undefined}
    playsInline
    autoPlay={autoPlay}
    preload="metadata"
    className={className}
  />;
}
