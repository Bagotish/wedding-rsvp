'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronsUpDown, Download, Pause, Play, Presentation, RotateCw, X } from 'lucide-react';
import type { GalleryMediaItem } from '../data/postWeddingGallery';
import { downloadPhoto, downloadPhotoZip } from '../lib/photoDownloads';
import { GalleryImage } from './GalleryImage';
import { GalleryComments } from './GalleryComments';
import { useLanguage } from './LanguageProvider';

const AUTO_ADVANCE_MS = 6000;

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'landscape') => Promise<void>;
  unlock?: () => void;
};

type FullscreenTarget = HTMLElement & {
  webkitRequestFullscreen?: (options?: FullscreenOptions) => Promise<void> | void;
  webkitRequestFullScreen?: () => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

function screenOrientation() {
  return screen.orientation as LockableOrientation | undefined;
}

function currentFullscreenElement() {
  return document.fullscreenElement ?? (document as FullscreenDocument).webkitFullscreenElement ?? null;
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

async function requestFullscreen(target: FullscreenTarget) {
  if (target.requestFullscreen) {
    await target.requestFullscreen({ navigationUI: 'hide' });
    return true;
  }
  if (target.webkitRequestFullscreen) {
    await target.webkitRequestFullscreen();
    return true;
  }
  if (target.webkitRequestFullScreen) {
    await target.webkitRequestFullScreen();
    return true;
  }
  return false;
}

async function exitFullscreen() {
  if (document.exitFullscreen) {
    await document.exitFullscreen().catch(() => {});
    return;
  }
  await Promise.resolve((document as FullscreenDocument).webkitExitFullscreen?.()).catch(() => {});
}

export function WeddingAlbum({ pages, onClose, commentThreadId, title = 'Wedding Album', musicControlRef }: {
  pages: GalleryMediaItem[];
  onClose: () => void;
  commentThreadId: string;
  title?: string;
  musicControlRef?: (element: HTMLDivElement | null) => void;
}) {
  const { text } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const [reader, setReader] = useState<{ index: number; from: number | null }>({ index: 0, from: null });
  const [showPagePicker, setShowPagePicker] = useState(false);
  const [autoAdvancePaused, setAutoAdvancePaused] = useState(false);
  const pagePickerTrigger = useRef<HTMLButtonElement>(null);
  const currentPageOption = useRef<HTMLButtonElement>(null);
  const pagePickerId = useId();
  const [showDownloads, setShowDownloads] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');
  const [idleKey, setIdleKey] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const presentingRef = useRef(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const chromeTimer = useRef(0);
  const [autoLandscape, setAutoLandscape] = useState(false);
  const [rotateFallback, setRotateFallback] = useState(false);
  const [fullscreenHint, setFullscreenHint] = useState(false);
  const downloadMenuId = useId();
  const page = pages[reader.index];
  const isBackCover = /^backcover$/i.test(page?.title ?? '');
  const pageLabel = reader.index === 0 ? 'Cover' : isBackCover ? 'Back cover' : `Page ${reader.index} / ${pages.length - 1}`;
  // The wedding album has an opening title page immediately after its outer cover.
  const firstWatermarkedPage = commentThreadId === 'wedding-album' ? 2 : 1;
  const shouldWatermarkPage = (index: number) => index >= firstWatermarkedPage && index < pages.length - 1;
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

  useEffect(() => {
    if (autoAdvancePaused || showDownloads || showPagePicker || pages.length < 2) return;
    const timer = window.setTimeout(() => {
      setReader((current) => {
        if (current.from !== null) return current;
        const index = (current.index + 1) % pages.length;
        return { index, from: reduceMotion ? null : current.index };
      });
    }, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [autoAdvancePaused, idleKey, pages.length, reader.from, reader.index, reduceMotion, showDownloads, showPagePicker]);

  useEffect(() => {
    if (showPagePicker) currentPageOption.current?.focus();
  }, [showPagePicker]);

  useEffect(() => {
    function leavePresentation() {
      if (currentFullscreenElement()) {
        setFullscreenHint(false);
        return;
      }
      setPresenting(false);
      presentingRef.current = false;
      setAutoLandscape(false);
      setRotateFallback(false);
      setFullscreenHint(false);
      screenOrientation()?.unlock?.();
    }
    document.addEventListener('fullscreenchange', leavePresentation);
    document.addEventListener('webkitfullscreenchange', leavePresentation);
    return () => {
      document.removeEventListener('fullscreenchange', leavePresentation);
      document.removeEventListener('webkitfullscreenchange', leavePresentation);
    };
  }, []);

  useEffect(() => () => {
    screenOrientation()?.unlock?.();
    if (currentFullscreenElement()) void exitFullscreen();
  }, []);

  useEffect(() => {
    if (!presenting || !autoLandscape) return;
    function syncFallback() {
      setRotateFallback(window.innerHeight > window.innerWidth);
    }
    const orientation = screenOrientation();
    syncFallback();
    if (currentFullscreenElement() && orientation?.lock) {
      void orientation.lock('landscape').catch(() => {});
    }
    window.addEventListener('resize', syncFallback);
    window.addEventListener('orientationchange', syncFallback);
    return () => {
      orientation?.unlock?.();
      window.removeEventListener('resize', syncFallback);
      window.removeEventListener('orientationchange', syncFallback);
    };
  }, [presenting, autoLandscape]);

  function noteInteraction() {
    setIdleKey((key) => key + 1);
    if (presentingRef.current) showChrome();
  }

  function showChrome() {
    setChromeVisible(true);
    window.clearTimeout(chromeTimer.current);
    chromeTimer.current = window.setTimeout(() => setChromeVisible(false), 2600);
  }

  useEffect(() => {
    window.clearTimeout(chromeTimer.current);
    if (!presenting) {
      setChromeVisible(true);
      return;
    }
    showChrome();
    return () => window.clearTimeout(chromeTimer.current);
  }, [presenting]);

  async function tryFullscreen(target: FullscreenTarget | null, timeout = 1000) {
    if (!target) return false;
    try {
      const result = await Promise.race([
        requestFullscreen(target),
        new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), timeout)),
      ]);
      return result && !!currentFullscreenElement();
    } catch {
      return false;
    }
  }

  async function enterPresentation() {
    setPresenting(true);
    presentingRef.current = true;
    setFullscreenHint(false);
    const dialog = dialogRef.current;
    const primary = tryFullscreen(dialog);

    const requested = (await primary) || (await tryFullscreen(shellRef.current)) || (await tryFullscreen(document.documentElement as FullscreenTarget));
    if (!requested) {
      if (window.matchMedia('(pointer: coarse)').matches && !isStandalone()) setFullscreenHint(true);
      window.scrollTo(0, 1);
    } else {
      window.setTimeout(() => {
        if (window.matchMedia('(pointer: coarse)').matches && !isStandalone() && !currentFullscreenElement()) setFullscreenHint(true);
      }, 400);
    }
  }

  async function exitPresentation() {
    setPresenting(false);
    presentingRef.current = false;
    setAutoLandscape(false);
    setRotateFallback(false);
    setFullscreenHint(false);
    screenOrientation()?.unlock?.();
    if (currentFullscreenElement()) await exitFullscreen();
  }

  function togglePresentation() {
    noteInteraction();
    setShowPagePicker(false);
    if (presenting) void exitPresentation();
    else void enterPresentation();
  }

  function closePagePicker() {
    setShowPagePicker(false);
    pagePickerTrigger.current?.focus({ preventScroll: true });
    noteInteraction();
  }

  function jumpToPage(index: number) {
    setReader({ index, from: null });
    closePagePicker();
  }

  function toggleLandscape() {
    noteInteraction();
    if (autoLandscape) setRotateFallback(false);
    setAutoLandscape(!autoLandscape);
  }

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
        const failed = await downloadPhotoZip(
          pages,
          filename,
          (done) => setDownloadStatus(`Preparing ZIP (${done}/${pages.length})…`),
          (_, index) => shouldWatermarkPage(index),
        );
        setDownloadStatus(failed ? `${failed} pages couldn’t be downloaded. The remaining pages are in the ZIP.` : 'Album download started.');
      } else {
        await downloadPhoto(page, shouldWatermarkPage(reader.index));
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
    const dy = end.clientY - start.y;
    const horizontal = rotateFallback ? dy : dx;
    const vertical = rotateFallback ? dx : dy;
    if (Math.abs(horizontal) > 45 && Math.abs(horizontal) > Math.abs(vertical)) turn(horizontal < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (showPagePicker) closePagePicker();
        else if (presentingRef.current) void exitPresentation();
        else onClose();
      }}
      onClose={() => {
        if (!presentingRef.current) return;
        presentingRef.current = false;
        setPresenting(false);
        setAutoLandscape(false);
        setRotateFallback(false);
        setFullscreenHint(false);
        screenOrientation()?.unlock?.();
        window.setTimeout(() => {
          const dialog = dialogRef.current;
          if (dialog && !dialog.open) dialog.showModal();
        }, 0);
      }}
      onPointerDown={noteInteraction}
      onPointerMove={() => { if (presentingRef.current) showChrome(); }}
      onWheel={noteInteraction}
      onKeyDown={(event) => {
        noteInteraction();
        if (!showPagePicker && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault();
          turn(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-[#141414] p-0 text-white backdrop:bg-[#141414]"
    >
      <div
        ref={shellRef}
        className={`relative flex h-full flex-col pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))] ${presenting ? 'album-presentation-shell' : ''}`}
        style={rotateFallback ? ({
          position: 'fixed',
          left: '50%',
          top: '50%',
          width: '100dvh',
          height: '100dvw',
          transform: 'translate(-50%, -50%) rotate(90deg)',
        } satisfies CSSProperties) : undefined}
      >
        <header className={presenting ? 'pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center gap-1 px-3 pt-[max(0.25rem,env(safe-area-inset-top))]' : 'grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-x-2 px-4'}>
          <button type="button" onClick={onClose} aria-label={text('Tutup album', 'Close album')} className={`grid size-11 shrink-0 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 ${presenting ? `bg-black/55 transition-opacity duration-300 focus-visible:pointer-events-auto focus-visible:opacity-100 ${chromeVisible || showDownloads ? 'pointer-events-auto' : 'opacity-0'}` : ''}`}>
            <X size={22} aria-hidden="true" />
          </button>
          <h2 id={titleId} className={presenting ? `sr-only text-sm font-medium lg:not-sr-only lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:rounded-full lg:bg-black/55 lg:px-3 lg:py-1 lg:transition-opacity lg:duration-300 ${chromeVisible || showDownloads ? '' : 'opacity-0'}` : 'text-sm font-medium'}>{title}</h2>
          <div className={presenting ? `absolute right-3 top-[max(0.25rem,env(safe-area-inset-top))] z-20 flex items-center rounded-lg bg-black/55 transition-opacity duration-300 focus-within:pointer-events-auto focus-within:opacity-100 ${chromeVisible || showDownloads ? 'pointer-events-auto' : 'opacity-0'}` : 'relative z-20 flex items-center justify-self-end'}>
            {presenting && <button type="button" aria-label="Auto landscape" title={autoLandscape ? 'Turn off auto landscape' : 'Auto landscape'} aria-pressed={autoLandscape} onClick={toggleLandscape} className={`grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 ${autoLandscape ? 'bg-white/20 text-white' : ''}`}>
              <RotateCw size={20} aria-hidden="true" />
            </button>}
            <button type="button" aria-label={presenting ? 'Exit presentation mode' : 'Presentation mode'} aria-pressed={presenting} onClick={togglePresentation} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2">
              <Presentation size={20} aria-hidden="true" />
            </button>
            <div className="relative">
              <button type="button" aria-label="Album download options" aria-expanded={showDownloads} aria-controls={showDownloads ? downloadMenuId : undefined} onClick={() => setShowDownloads((open) => !open)} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2">
                <Download size={20} aria-hidden="true" />
              </button>
              {showDownloads && <div id={downloadMenuId} className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-white/15 bg-[#252525] p-1 text-sm shadow-lg">
                <button type="button" disabled={!page || downloading} onClick={() => void saveAlbum(false)} className="block min-h-11 w-full rounded-md px-3 text-left hover:bg-white/10 focus-visible:outline-2 disabled:opacity-50">{text('Muat turun halaman', 'Download page')}</button>
                <button type="button" disabled={!page || downloading} onClick={() => void saveAlbum(true)} className="block min-h-11 w-full rounded-md px-3 text-left hover:bg-white/10 focus-visible:outline-2 disabled:opacity-50">{text('Muat turun album (ZIP)', 'Download album (ZIP)')}</button>
              </div>}
            </div>
          </div>
          {musicControlRef && <div ref={musicControlRef} className={presenting ? 'album-presentation-music pointer-events-auto flex min-h-12 items-center' : 'col-span-full flex min-h-12 items-center border-t border-white/10 py-1'} />}
        </header>
        {presenting && fullscreenHint && <p className={`absolute inset-x-0 top-[max(6.5rem,calc(env(safe-area-inset-top)+6.25rem))] z-20 mx-auto w-fit rounded-full bg-black/55 px-3 py-1 text-center text-[11px] tracking-wide text-white/80 backdrop-blur-sm transition-opacity duration-300 ${chromeVisible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>Tip: add to Home Screen for true fullscreen.</p>}

        <div
          className={presenting ? 'absolute inset-0 touch-pan-y overflow-hidden [container-type:size]' : 'relative min-h-0 flex-1 touch-pan-y overflow-hidden [container-type:size]'}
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
                  <GalleryImage src={artwork.src} alt={artwork.id === page?.id ? `${title}: ${pageLabel}` : ''} watermark={shouldWatermarkPage(artwork.id === page?.id ? reader.index : reader.from ?? reader.index)} className="block h-auto max-h-[100cqh] w-auto max-w-[100cqw] object-contain" />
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

        <footer className={`${presenting ? 'absolute inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid w-[calc(100%-2rem)] max-w-xs grid-cols-[1fr_auto_auto_1fr] items-center justify-items-center rounded-2xl border border-white/15 bg-[#1c1c1e]/90 px-3 py-1 backdrop-blur-md' : 'relative z-30 mx-auto flex w-full max-w-lg shrink-0 items-center justify-between px-4'} transition-opacity duration-300 ${presenting && !chromeVisible && !showPagePicker ? 'pointer-events-none opacity-0 has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:opacity-100' : 'opacity-100'}`}>
          <button type="button" aria-label="Previous page" disabled={reader.index === 0} onClick={() => turn(-1)} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30">
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button ref={pagePickerTrigger} type="button" disabled={pages.length < 2} aria-label={`Jump to page. Current: ${pageLabel}`} aria-expanded={showPagePicker} aria-controls={showPagePicker ? pagePickerId : undefined} onClick={() => { noteInteraction(); setShowPagePicker((open) => !open); }} className="inline-flex min-h-11 min-w-24 items-center justify-center gap-1 rounded-md px-3 text-xs tabular-nums text-white/90 hover:bg-white/10 focus-visible:outline-2">
            <span aria-live="polite">{pageLabel}</span>
            {pages.length > 1 && <ChevronsUpDown size={14} aria-hidden="true" />}
          </button>
          <button type="button" disabled={pages.length < 2} aria-label={autoAdvancePaused ? 'Resume album auto-advance' : 'Pause album auto-advance'} title={autoAdvancePaused ? 'Resume auto-advance' : 'Pause auto-advance'} onClick={() => {
            noteInteraction();
            setAutoAdvancePaused((paused) => !paused);
          }} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30">
            {autoAdvancePaused ? <Play size={18} fill="currentColor" aria-hidden="true" /> : <Pause size={18} fill="currentColor" aria-hidden="true" />}
          </button>
          <button type="button" aria-label="Next page" disabled={reader.index >= pages.length - 1} onClick={() => turn(1)} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30">
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          {presenting && pages.length > 1 && <input
            type="range"
            aria-label="Browse album pages"
            aria-valuetext={pageLabel}
            min={0}
            max={pages.length - 1}
            value={reader.index}
            onKeyDown={(event) => {
              if (event.key === 'Escape') return;
              event.stopPropagation();
              const direction = ['ArrowRight', 'ArrowUp'].includes(event.key) ? 1
                : ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 0;
              if (!direction) return;
              // Keep native scrubbing, but animate single-page keyboard steps.
              event.preventDefault();
              noteInteraction();
              turn(direction);
            }}
            onChange={(event) => {
              setReader({ index: Number(event.currentTarget.value), from: null });
              noteInteraction();
            }}
            className="col-span-full h-7 w-full cursor-pointer accent-white focus-visible:outline-2"
          />}
          {showPagePicker && <div id={pagePickerId} role="group" aria-label="Jump to page" className="absolute inset-x-4 bottom-full mb-1 rounded-xl border border-white/15 bg-[#252525] p-2 shadow-xl" onKeyDown={(event) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            event.stopPropagation();
            closePagePicker();
          }}>
            <div className="mb-2 flex items-center justify-between gap-1">
              <button type="button" onClick={() => jumpToPage(0)} className="min-h-11 rounded-md px-3 text-xs hover:bg-white/10 focus-visible:outline-2">Front cover</button>
              <button type="button" onClick={() => jumpToPage(pages.length - 1)} className="min-h-11 rounded-md px-3 text-xs hover:bg-white/10 focus-visible:outline-2">Last frame</button>
              <button type="button" aria-label="Close page picker" onClick={closePagePicker} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2"><X size={16} aria-hidden="true" /></button>
            </div>
            <div className={`grid grid-cols-[repeat(auto-fit,minmax(2.75rem,1fr))] gap-1 overflow-y-auto overscroll-contain p-1 ${rotateFallback ? 'max-h-[min(15rem,36dvw)]' : 'max-h-[min(15rem,36dvh)]'}`}>
              {pages.map((item, index) => {
                const label = index === 0 ? 'Cover' : /^backcover$/i.test(item.title ?? '') ? 'Back cover' : `Page ${index}`;
                const current = index === reader.index;
                return <button key={item.id} ref={current ? currentPageOption : undefined} type="button" aria-label={label} aria-current={current ? 'page' : undefined} onClick={() => jumpToPage(index)} className={`min-h-11 rounded-md text-xs tabular-nums focus-visible:outline-2 ${current ? 'bg-white text-black' : 'bg-white/5 hover:bg-white/15'}`}>{index === 0 || label === 'Back cover' ? label : index}</button>;
              })}
            </div>
          </div>}
        </footer>
        {downloadStatus && <p role="status" className={presenting ? 'pointer-events-none absolute inset-x-0 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5rem)] z-30 px-4 text-center text-xs text-white/75' : 'px-4 pb-2 text-center text-xs text-white/75'}>{downloadStatus}</p>}
        {!presenting && pages.length > 0 && <GalleryComments key={commentThreadId} mediaId={commentThreadId} />}
      </div>
    </dialog>
  );
}
