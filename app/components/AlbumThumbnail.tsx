'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Images } from 'lucide-react';
import type { GalleryMediaItem } from '../data/postWeddingGallery';
import { GalleryImageLoader } from './GalleryImage';

export function AlbumThumbnail({ photos, interval = 4200 }: { photos: GalleryMediaItem[]; interval?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const sampleCount = Math.min(5, photos.length);
  const slides = Array.from({ length: sampleCount }, (_, i) =>
    photos[sampleCount === 1 ? 0 : Math.round(i * (photos.length - 1) / (sampleCount - 1))]
  ).filter(({ id }) => !broken[id]);
  const current = slides[index % slides.length];
  const next = slides[(index + 1) % slides.length];
  const nextSrc = next?.thumbnail || next?.src;
  const nextId = next?.id;

  useEffect(() => {
    if (!root.current || reducedMotion) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (!visible || reducedMotion || !nextSrc || !nextId || slides.length < 2) return;
    let active = true;
    const timer = window.setTimeout(() => {
      const image = new window.Image();
      image.src = nextSrc;
      void image.decode().then(() => {
        if (active) setIndex((value) => value + 1);
      }).catch(() => {
        if (active) setBroken((value) => ({ ...value, [nextId]: true }));
      });
    }, interval);
    return () => { active = false; window.clearTimeout(timer); };
  }, [index, interval, nextId, nextSrc, reducedMotion, slides.length, visible]);

  return (
    <span ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 isolate block overflow-hidden">
      {current && !hasLoaded && <GalleryImageLoader />}
      <AnimatePresence initial={false}>
        {current && (
          <motion.img
            key={current.id}
            src={current.thumbnail || current.src}
            alt=""
            loading={index === 0 ? 'lazy' : 'eager'}
            onLoad={() => setHasLoaded(true)}
            onError={() => setBroken((value) => ({ ...value, [current.id]: true }))}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 1, zIndex: -1 }}
            transition={{ duration: reducedMotion ? 0 : 0.65 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </AnimatePresence>
      {!current && <Images size={32} strokeWidth={1.3} className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 text-white/65" />}
    </span>
  );
}
