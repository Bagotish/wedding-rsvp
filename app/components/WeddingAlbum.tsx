'use client';

import { useEffect, useId, useRef, useState, type TouchEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryMediaItem } from '../data/postWeddingGallery';

export function WeddingAlbum({ pages, onClose }: { pages: GalleryMediaItem[]; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const [reader, setReader] = useState({ index: 0, direction: 1 });
  const page = pages[reader.index];
  const pageLabel = reader.index === 0 ? 'Cover' : `Page ${reader.index} / ${pages.length - 1}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function turn(direction: number) {
    setReader((current) => {
      const index = Math.min(pages.length - 1, Math.max(0, current.index + direction));
      return index === current.index ? current : { index, direction };
    });
  }

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const dx = end.clientX - start.x;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.y)) turn(dx < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          turn(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-[#181411] p-0 text-[#F8F1E7] backdrop:bg-[#181411]"
    >
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8">
        <header className="flex shrink-0 items-center justify-between gap-4 pb-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#D8BD98]">Aimi &amp; Zulhilmi</p>
            <h2 id={titleId} className="font-serif text-xl sm:text-2xl">Wedding Album</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close album" className="grid size-11 shrink-0 place-items-center rounded-full border border-white/20 hover:bg-white/10 focus-visible:outline-2">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div
          className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center overflow-hidden [perspective:1400px]"
          onTouchStart={(event) => { const finger = event.touches[0]; touchStart.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null; }}
          onTouchEnd={finishSwipe}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          <AnimatePresence initial={false} custom={reader.direction}>
            {page && (
              <motion.img
                key={page.id}
                src={page.src}
                alt={reader.index === 0 ? 'Wedding album cover' : `Wedding album page ${reader.index}`}
                draggable={false}
                variants={{
                  enter: (direction: number) => ({ opacity: 0, rotateY: reduceMotion ? 0 : direction * 35 }),
                  open: { opacity: 1, rotateY: 0 },
                  leave: (direction: number) => ({ opacity: 0, rotateY: reduceMotion ? 0 : direction * -28 }),
                }}
                initial="enter"
                animate="open"
                exit="leave"
                transition={{ duration: reduceMotion ? 0 : 0.3 }}
                className="absolute inset-0 m-auto block h-full w-full select-none object-contain"
              />
            )}
          </AnimatePresence>
        </div>

        <footer className="flex shrink-0 items-center justify-center gap-4 pt-3">
          <button type="button" aria-label="Previous page" disabled={reader.index === 0} onClick={() => turn(-1)} className="grid size-11 place-items-center rounded-full border border-white/20 hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30">
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <span aria-live="polite" className="min-w-24 text-center text-xs font-semibold tabular-nums text-[#E3D3BF]">{pageLabel}</span>
          <button type="button" aria-label="Next page" disabled={reader.index >= pages.length - 1} onClick={() => turn(1)} className="grid size-11 place-items-center rounded-full border border-white/20 hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30">
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
