'use client';

import { useEffect, useState } from 'react';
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

export function GalleryImage({ src, alt, className = '', loading, fallbackSrc, watermark, fitToFrame = false }: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackSrc?: string;
  watermark?: boolean | WatermarkOptions;
  fitToFrame?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
  }, [src]);
  const image = <>
    {!loaded && <GalleryImageLoader />}
    <img
      src={src}
      alt={alt}
      loading={loading}
      onLoad={() => setLoaded(true)}
      onError={(event) => {
        if (fallbackSrc && event.currentTarget.src !== fallbackSrc) event.currentTarget.src = fallbackSrc;
      }}
      className={`${fitToFrame ? 'block h-auto w-auto max-h-[100cqh] max-w-[100cqw] object-contain ' : ''}${className} transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
    {loaded && watermark && <MediaWatermark {...(typeof watermark === 'object' ? watermark : {})} />}
  </>;
  if (fitToFrame) {
    return (
      <span className="absolute inset-0 grid place-items-center overflow-hidden [container-type:size]">
        <span className="relative block max-h-full max-w-full overflow-hidden">
          {image}
        </span>
      </span>
    );
  }
  return image;
}
