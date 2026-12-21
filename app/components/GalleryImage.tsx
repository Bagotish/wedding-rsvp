'use client';

import { useState } from 'react';
import { MotionWeddingImage } from './WeddingImage';
import { MediaWatermark } from './MediaWatermark';
import { useLanguage } from './LanguageProvider';

type WatermarkOptions = {
  compact?: boolean;
  tone?: 'dark' | 'light';
  positionClass?: string;
};

export function GalleryImageLoader() {
  const { text } = useLanguage();
  return (
    <span role="status" aria-label={text('Memuatkan gambar', 'Loading image')} className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
      <MotionWeddingImage src="/image/93.png" className="h-auto w-10 motion-safe:animate-pulse sm:w-12" />
    </span>
  );
}

export function GalleryImage({ src, alt, className = '', loading, fallbackSrc, showError = true, watermark, fitToFrame = false, allowRetry = false }: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackSrc?: string;
  showError?: boolean;
  watermark?: boolean | WatermarkOptions;
  fitToFrame?: boolean;
  allowRetry?: boolean;
}) {
  const { t } = useLanguage();
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const [retryKey, setRetryKey] = useState(0);
  const url = failed[src] && fallbackSrc ? fallbackSrc : src;
  const error = failed[url];
  const ready = loaded === url && !error;

  const image = (
    <>
      {!ready && !error && <GalleryImageLoader />}
      {error && showError && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="pointer-events-none flex max-w-full flex-col items-center gap-2 rounded-lg bg-[#211C18] p-3 text-center text-xs text-white">
            <span role="status">{t('imageUnavailable')}</span>
          </span>
        </span>
      )}
      <img
        key={`${retryKey}:${url}`}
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
        <span className={`relative block max-h-full max-w-full overflow-hidden ${ready ? 'min-h-0 min-w-0' : error && showError ? 'h-full w-full' : 'min-h-12 min-w-12'}`}>
          {image}
        </span>
        {error && allowRetry && <button type="button" onClick={() => { setFailed({}); setLoaded(undefined); setRetryKey((current) => current + 1); }} className="absolute bottom-3 left-1/2 z-20 min-h-11 -translate-x-1/2 rounded-full bg-[#211C18]/90 px-4 text-xs font-semibold text-white focus-visible:outline-2">{t('tryAgain')}</button>}
      </span>
    );
  }
  return <span className="relative inline-grid">{image}{error && allowRetry && <button type="button" onClick={() => { setFailed({}); setLoaded(undefined); setRetryKey((current) => current + 1); }} className="absolute bottom-3 left-1/2 z-20 min-h-11 -translate-x-1/2 rounded-full bg-[#211C18]/90 px-4 text-xs font-semibold text-white focus-visible:outline-2">{t('tryAgain')}</button>}</span>;
}
