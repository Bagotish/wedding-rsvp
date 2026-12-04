'use client';

import { useState } from 'react';
import { MotionWeddingImage } from './WeddingImage';
import { MediaWatermark } from './MediaWatermark';

type WatermarkOptions = {
  compact?: boolean;
  tone?: 'dark' | 'light';
  positionClass?: string;
};

export function GalleryImageLoader() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
      <MotionWeddingImage src="/image/93.png" className="h-auto w-10 motion-safe:animate-pulse sm:w-12" />
    </span>
  );
}

export function GalleryImage({ src, alt, className = '', loading, fallbackSrc, showError = true, watermark, fitToFrame = false }: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackSrc?: string;
  showError?: boolean;
  watermark?: boolean | WatermarkOptions;
  fitToFrame?: boolean;
}) {
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const url = failed[src] && fallbackSrc ? fallbackSrc : src;
  const error = failed[url];
  const ready = loaded === url && !error;

  const image = (
    <>
      {!ready && !error && <GalleryImageLoader />}
      {error && showError && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
          <MotionWeddingImage src="/image/93.png" alt="Gambar tak dapat dimuatkan" width={833} height={637} className="h-auto w-10 opacity-60 sm:w-12" />
        </span>
      )}
      <img
        key={url}
        src={url}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(url)}
        onError={() => setFailed((current) => ({ ...current, [url]: true }))}
        className={`${fitToFrame ? 'block h-auto w-auto max-h-[100cqh] max-w-[100cqw] object-contain ' : ''}${className} transition-opacity duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      {ready && watermark && <MediaWatermark {...(typeof watermark === 'object' ? watermark : {})} />}
    </>
  );
  if (fitToFrame) {
    return (
      <span className="absolute inset-0 grid place-items-center overflow-hidden [container-type:size]">
        <span className={`relative block max-h-full max-w-full overflow-hidden ${ready ? 'min-h-0 min-w-0' : 'min-h-12 min-w-12'}`}>
          {image}
        </span>
      </span>
    );
  }
  return image;
}
