'use client';

import { useEffect, useId, useRef, useState, type TouchEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import type { GalleryMediaItem } from '../data/postWeddingGallery';
import { downloadPhoto, downloadPhotoZip } from '../lib/photoDownloads';
import { GalleryImage } from './GalleryImage';
import { GalleryComments } from './GalleryComments';

export function WeddingAlbum({ pages, onClose, commentThreadId, title = 'Wedding Album', musicControlRef }: {
  pages: GalleryMediaItem[];
  onClose: () => void;
  commentThreadId: 'wedding-album' | 'photobooth-album';
  title?: string;
  musicControlRef?: (element: HTMLDivElement | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const [reader, setReader] = useState<{ index: number; from: number | null }>({ index: 0, from: null });
  const [showDownloads, setShowDownloads] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');
  const downloadMenuId = useId();
  const page = pages[reader.index];
  const isBackCover = /^backcover$/i.test(page?.title ?? '');
  const pageLabel = reader.index === 0 ? 'Cover' : isBackCover ? 'Back cover' : `Page ${reader.index} / ${pages.length - 1}`;
  const forward = reader.from !== null && reader.index > reader.from;
  const turningPage = reader.from === null ? undefined : forward ? pages[reader.from] : page;
  const stillPage = reader.from !== null && !forward ? pages[reader.from] : page;
  const previousSrc = pages[reader.index - 1]?.src;
  const nextSrc = pages[reader.index + 1]?.src;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    for (const src of [previousSrc, nextSrc]) {
      if (src) new window.Image().src = src;
    }
  }, [previousSrc, nextSrc]);

  function turn(direction: number) {
    setReader((current) => {
      if (current.from !== null || !pages.length) return current;
      const index = Math.min(pages.length - 1, Math.max(0, current.index + direction));
      return index === current.index ? current : { index, from: reduceMotion ? null : current.index };
    });
  }

  async function saveAlbum(entireAlbum: boolean) {
    if (!page || downloading) return;
    setDownloading(true);
    setDownloadStatus(entireAlbum ? `Preparing ZIP (0/${pages.length})…` : 'Downloading page…');
    try {
      if (entireAlbum) {
        const filename = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const failed = await downloadPhotoZip(pages, filename, (done) => setDownloadStatus(`Preparing ZIP (${done}/${pages.length})…`));
        setDownloadStatus(failed ? `${failed} pages couldn’t be downloaded. The remaining pages are in the ZIP.` : 'Album download started.');
      } else {
        await downloadPhoto(page);
        setDownloadStatus('Page download started.');
      }
    } catch {
      setDownloadStatus('Download failed. Please try again.');
    } finally {
      setDownloading(false);
    }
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
      onCancel={(event) => { if (event.target === event.currentTarget) { event.preventDefault(); onClose(); } }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          turn(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-[#141414] p-0 text-white backdrop:bg-[#141414]"
    >
      <div className="flex h-full flex-col pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))]">
        <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-white/10 px-4 pb-2">
          <button type="button" onClick={onClose} aria-label="Close album" className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2">
            <X size={22} aria-hidden="true" />
          </button>
          <h2 id={titleId} className="text-sm font-medium">{title}</h2>
          <div className="relative z-20 justify-self-end">
            <button type="button" aria-label="Album download options" aria-expanded={showDownloads} aria-controls={showDownloads ? downloadMenuId : undefined} onClick={() => setShowDownloads((open) => !open)} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2">
              <Download size={20} aria-hidden="true" />
            </button>
            {showDownloads && <div id={downloadMenuId} className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-white/15 bg-[#252525] p-1 text-sm shadow-lg">
              <button type="button" disabled={!page || downloading} onClick={() => void saveAlbum(false)} className="block min-h-11 w-full rounded-md px-3 text-left hover:bg-white/10 focus-visible:outline-2 disabled:opacity-50">Download page</button>
              <button type="button" disabled={!page || downloading} onClick={() => void saveAlbum(true)} className="block min-h-11 w-full rounded-md px-3 text-left hover:bg-white/10 focus-visible:outline-2 disabled:opacity-50">Download album (ZIP)</button>
            </div>}
          </div>
        </header>
        {musicControlRef && <div ref={musicControlRef} className="flex min-h-12 shrink-0 items-center px-4 py-1" />}

        <div
          className="relative min-h-0 flex-1 touch-pan-y overflow-hidden [container-type:size]"
          onTouchStart={(event) => { const finger = event.touches[0]; touchStart.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null; }}
          onTouchEnd={finishSwipe}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          {[stillPage, turningPage].map((artwork, layer) => {
            if (!artwork) return null;
            const flipping = layer === 1;
            return (
              <div key={artwork.id} className="pointer-events-none absolute inset-0 grid place-items-center select-none [perspective:1200px]" aria-hidden={artwork.id !== page?.id}>
                <motion.div
                  initial={flipping && !forward ? { rotateY: -92 } : false}
                  animate={{ rotateY: flipping && forward ? -92 : 0 }}
                  transition={{ duration: flipping && !reduceMotion ? 0.58 : 0, ease: [0.42, 0, 0.28, 1] }}
                  onAnimationComplete={flipping ? () => setReader((current) => ({ ...current, from: null })) : undefined}
                  className="relative min-h-10 min-w-10 origin-left bg-[#24211e] [backface-visibility:hidden]"
                >
                  <GalleryImage src={artwork.src} alt={artwork.id === page?.id ? `${title}: ${pageLabel}` : ''} className="block h-auto max-h-[100cqh] w-auto max-w-[100cqw] object-contain" />
                  {turningPage && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: flipping ? (forward ? 0 : 0.55) : (forward ? 0.45 : 0) }}
                      animate={{ opacity: flipping ? (forward ? 0.65 : 0) : (forward ? 0 : 0.45) }}
                      transition={{ duration: 0.58 }}
                      className="absolute inset-0 bg-linear-to-r from-black/75 via-black/30 to-transparent"
                    />
                  )}
                </motion.div>
              </div>
            );
          })}
        </div>

        <footer className="mx-auto flex w-full max-w-lg shrink-0 items-center justify-between px-4">
          <button type="button" aria-label="Previous page" disabled={reader.index === 0} onClick={() => turn(-1)} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30">
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <span aria-live="polite" className="min-w-24 text-center text-xs tabular-nums text-white/70">{pageLabel}</span>
          <button type="button" aria-label="Next page" disabled={reader.index >= pages.length - 1} onClick={() => turn(1)} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30">
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </footer>
        {downloadStatus && <p role="status" className="px-4 pb-2 text-center text-xs text-white/75">{downloadStatus}</p>}
        {pages.length > 0 && <GalleryComments key={commentThreadId} mediaId={commentThreadId} />}
      </div>
    </dialog>
  );
}
