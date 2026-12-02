'use client';

import { useState } from 'react';
import { MotionWeddingImage } from './WeddingImage';

export function GalleryImageLoader() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
      <MotionWeddingImage src="/image/93.png" className="h-auto w-10 motion-safe:animate-pulse sm:w-12" />
    </span>
  );
}

export function GalleryImage({ src, alt, className, loading, fallbackSrc, showError = true }: {
  src: string;
  alt: string;
  className: string;
  loading?: 'lazy' | 'eager';
  fallbackSrc?: string;
  showError?: boolean;
}) {
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const url = failed[src] && fallbackSrc ? fallbackSrc : src;
  const ready = loaded === url;
  const error = failed[url];

  return (
    <>
      {!ready && !error && <GalleryImageLoader />}
      {error && showError && <span className="pointer-events-none absolute inset-0 grid place-items-center px-2 text-center text-xs">Gambar tak dapat dimuatkan.</span>}
      <img
        key={url}
        src={url}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(url)}
        onError={() => setFailed((current) => ({ ...current, [url]: true }))}
        className={`${className} transition-opacity duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  );
}
