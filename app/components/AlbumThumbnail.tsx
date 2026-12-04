'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Images } from 'lucide-react';
import type { GalleryMediaItem } from '../data/postWeddingGallery';
import { GalleryImageLoader } from './GalleryImage';
import { MediaWatermark } from './MediaWatermark';

function samplePhotos(photos: GalleryMediaItem[], maxSlides: number) {
  const count = Math.min(maxSlides, photos.length);
  return Array.from({ length: count }, (_, i) => photos[count === 1 ? 0 : Math.round(i * (photos.length - 1) / (count - 1))]);
}

function getSources(photo: GalleryMediaItem) {
  const preview = /^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(photo.src) ? `${photo.src}=s600` : undefined;
  return [preview, photo.thumbnail, photo.src];
}

export function AlbumThumbnail({ photos, fallbackPhotos = [], interval = 4200, maxSlides = 5 }: {
  photos: GalleryMediaItem[];
  fallbackPhotos?: GalleryMediaItem[];
  interval?: number;
  maxSlides?: number;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [currentId, setCurrentId] = useState<string>();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const retried = useRef(false);
  function availableSlides(items: GalleryMediaItem[], limit: number) {
    return samplePhotos(items, limit).flatMap((photo) => {
      const src = getSources(photo).find((url) => url && !broken[url]);
      return src ? [{ id: photo.id, src }] : [];
    });
  }

  const preferred = availableSlides(photos, maxSlides);
  const slides = preferred.length ? preferred : availableSlides(fallbackPhotos, 5);
  const index = Math.max(0, slides.findIndex(({ id }) => id === currentId));
  const current = slides[index];
  const next = slides.length > 1 ? slides[(index + 1) % slides.length] : undefined;
  const nextSrc = next?.src;
  const nextId = next?.id;

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const hasPhotos = photos.length > 0 || fallbackPhotos.length > 0;
  const hasSource = current !== undefined;
  useEffect(() => {
    if (!visible || !hasPhotos || hasSource || retried.current) return;
    const timer = window.setTimeout(() => {
      retried.current = true;
      setBroken({});
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [hasPhotos, hasSource, visible]);

  useEffect(() => {
    if (!visible || reducedMotion || !nextSrc || !nextId || slides.length < 2) return;
    let active = true;
    const timer = window.setTimeout(() => {
      const image = new window.Image();
      image.src = nextSrc;
      void image.decode().then(() => {
        if (active) setCurrentId(nextId);
      }).catch(() => {
        if (active) setBroken((value) => ({ ...value, [nextSrc]: true }));
      });
    }, interval);
    return () => { active = false; window.clearTimeout(timer); };
  }, [current?.id, interval, nextId, nextSrc, reducedMotion, slides.length, visible]);

  return (
    <span ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 isolate block overflow-hidden">
      {current && !hasLoaded && <GalleryImageLoader />}
      <AnimatePresence initial={false}>
        {current && (
          <motion.img
            key={current.id}
            src={current.src}
            alt=""
            loading={currentId === undefined ? 'lazy' : 'eager'}
            onLoad={() => setHasLoaded(true)}
            onError={() => setBroken((value) => ({ ...value, [current.src]: true }))}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 1, zIndex: -1 }}
            transition={{ duration: reducedMotion ? 0 : 0.65 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </AnimatePresence>
      {current && hasLoaded && <MediaWatermark compact />}
      {!current && <Images size={32} strokeWidth={1.3} className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 text-white/65" />}
    </span>
  );
}
