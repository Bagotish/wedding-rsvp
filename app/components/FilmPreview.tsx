'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export function FilmPreview({ src }: { src: string }) {
  const container = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!container.current || reduceMotion || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.65) setPlaying(false);
      setVisible(entry.intersectionRatio >= 0.65);
    }, { threshold: 0.65 });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <span ref={container} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {visible && !reduceMotion && (
        <video
          src={src}
          autoPlay
          muted
          playsInline
          loop
          onPlaying={() => setPlaying(true)}
          onError={() => setPlaying(false)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${playing ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </span>
  );
}
