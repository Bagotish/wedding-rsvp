'use client';

import { useState, useEffect, useId, useLayoutEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Download, ExternalLink, Film, Play, X } from 'lucide-react';
import { downloadPhoto, downloadPhotoZip } from '../../lib/photoDownloads';
import { MotionWeddingImage } from '../WeddingImage';
import { WeddingAlbum } from '../WeddingAlbum';
import { AlbumThumbnail } from '../AlbumThumbnail';
import { GalleryImage } from '../GalleryImage';
import { MediaWatermark } from '../MediaWatermark';
import { getDriveVideoId } from '../GalleryVideo';
import { QuickTimeVideo } from '../QuickTimeVideo';
import { GalleryComments } from '../GalleryComments';
import { FilmPreview } from '../FilmPreview';
import type { GuestEntry } from '../../types/wedding';
import {
  POST_WEDDING_MEDIA,
  isGalleryVideo,
  type GalleryCategory,
  type GalleryMediaItem,
} from '../../data/postWeddingGallery';

export type RollsSubTab = 'wishes' | 'moments' | 'gallery';

interface WishesMomentsSectionProps {
  subTabRolls: RollsSubTab;
  onChangeSubTabRolls: (tab: RollsSubTab) => void;
  isLocked: boolean;
  loading: boolean;
  data: GuestEntry[];
  hasMore: boolean;
  observerTarget: RefObject<HTMLDivElement | null>;
  onSelectWish: (item: GuestEntry) => void;
  onSelectMoment: (item: GuestEntry) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
  selectedGalleryMedia: GalleryMediaItem | null;
  onSelectGalleryMedia: (item: GalleryMediaItem | null) => void;
  onWeddingAlbumChange: (open: boolean) => void;
  onPhotoboothAlbumChange: (open: boolean) => void;
  onWeddingFilmPlaybackChange: (playing: boolean) => void;
  musicControlRef: (element: HTMLDivElement | null) => void;
}

type PhotoCollection = Exclude<GalleryCategory, 'video' | 'album' | 'photobooth-album'>;
type PhotoAlbumCategory = Extract<GalleryCategory, 'album' | 'photobooth-album' | 'tunang' | 'photobooth-2'>;

function getPhotoboothPhotoPreview(photo: GalleryMediaItem) {
  return /^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(photo.src)
    ? `${photo.src}=s600`
    : photo.thumbnail || photo.src;
}

const FILM_PREVIEWS: Partial<Record<string, string>> = {
  'drive-video-1xmCzhFR5dSN_Sh6XVAftMjGSxctmKkFO': '/gallery/previews/full.mp4?v=1-13',
  'drive-video-1nRNRQBjNwXFIEiAJsLKcziJ4_5zGK6TI': '/gallery/previews/teaser.mp4',
};

const TEASER_PREVIEW = '/gallery/previews/teaser.mp4';

function getFilmPreview(item: GalleryMediaItem) {
  return FILM_PREVIEWS[item.id] ?? (/^\[Full\]\s+Zulhilmi & Aimi Najwa$/i.test(item.title ?? '')
    ? FILM_PREVIEWS['drive-video-1xmCzhFR5dSN_Sh6XVAftMjGSxctmKkFO']
    : undefined);
}

function getFilmKind(title: string) {
  if (/teaser/i.test(title)) return 'Teaser';
  if (/full|feature/i.test(title)) return 'Full Film';
  if (/highlight/i.test(title)) return 'Highlights';
  return 'Wedding Film';
}

function getFilmRuntime(item: GalleryMediaItem) {
  const preview = getFilmPreview(item);
  const runtime = /^\[Full\]/i.test(item.title ?? '') ? '8 min 12 sec' : preview === TEASER_PREVIEW ? '1 min teaser' : undefined;
  const video = /^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/.exec(item.src)?.[1];
  return { runtime, video, preview };
}

const WEDDING_FILM_DATES = '7.8.2026 & 8.8.2026';
const WEDDING_FILM_SYNOPSIS = 'From the akad nikah on 7 August to the sanding on 8 August, relive the wedding of Zulhilmi and Aimi Najwa — the vows, the laughter and the moments shared with family and friends.';

function FilmMetadata({ runtime }: { runtime?: string }) {
  const details = ['Wedding Film', WEDDING_FILM_DATES, runtime].filter(Boolean);
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold leading-relaxed text-white/90 sm:text-sm">
      {details.map((detail, index) => (
        <span key={detail} className="inline-flex items-center gap-2 whitespace-nowrap">
          {index > 0 && <span aria-hidden="true" className="text-white/45">•</span>}
          {detail}
        </span>
      ))}
    </p>
  );
}

// Drive file IDs keep the selected previews stable when the album order changes.
const COLLECTION_PREVIEW_IDS: Partial<Record<PhotoCollection, string[]>> = {
  photobooth: [
    '15ibM6z7yRSmk4-8UsJ2-b9vn92qN7TBG',
    '14anNO_HGxTz1eNIfpcifzqcKgvuHYSVO',
    '1qrz_5aFXEo2Np_cJIYVo3VZg9cktv6nL',
    '1IUTjfIeSlT78A7bI8n2pg89R5kMSffr9',
    '18I8Vy8I48H5y73BQo62ELKLPw6czCnrC',
    '1ndseOUAXvckVu9ng79j3pMifUzbc0-dc',
    '1nFP1dXjzuUveXmEBGRGPkR83Rl6kO-aR',
    '11UdpI-SABikt8eWnAH7nVdS_hoHWNyv_',
    '1EctdeCJK0P9RZmlF_qQ3yxlTyQaQ6Zb4',
    '1x67LuPmJGZMvH7voO-7R7kay_qNfunrg',
  ],
  nikah: ['1Ac1oXFl-50kT_v1TEtX7_50Q3v0-PhKb', '1YSELpQ4SzloEhDbZ-NRMQBcnAPCRnhnZ', '1Z1cwIs9tvigTJB3_5f87WBDp7D17T_Az', '1CMgfZRgCT3hUVmeIX-onxzwN0zkDCR5E', '1kQAYlbtklDfw7z_eLA_z8OvH5JoH1cBv'],
  sanding: ['1HmlB23YkKCPKn5SZ9lTr0lbYj0ULuxMb', '15tAIbTluIv7BqCXfS6b_m2ZU_TnjvcgK', '1qhH18ntj1o6JZdwuQTnmRuAYegLc1TAc', '1fjtFNs9z1-TUyppWVxmpMalhOBKx7tNv', '1FQaYXCvTr5tiDFaD54_vIRPTEFurAFjF'],
  prewedding: ['1pHQmqcEvSwpYeBztLzRhz3J_LGuNG_TY', '1Mjz8xCqAanrQsztoLI8gG1hOIARucKJ4', '1teZiOkvQt_9M0moHV12RKEft4B-ZeYtC', '18V302BXjSHU79sP7v_-bA2rltdFaKN0H', '19_ukR9YWGspod8_rPHME4GiHh93L6zfB'],
};

const PHOTO_COLLECTIONS: { id: PhotoCollection; label: string }[] = [
  { id: 'nikah', label: 'Nikah' },
  { id: 'sanding', label: 'Sanding' },
  { id: 'prewedding', label: 'Prewedding' },
  { id: 'photobooth', label: 'Photobooth' },
];

const PHOTO_ALBUMS: { id: PhotoAlbumCategory; label: string }[] = [
  { id: 'tunang', label: 'Tunang Album' },
  { id: 'photobooth-2', label: 'Photobooth 2 Album' },
];

function GalleryPhotoViewer({ item, commentMediaId, onClose, onDownload, downloading, onPrevious, onNext, position, musicControlRef }: {
  item: GalleryMediaItem;
  commentMediaId: string;
  onClose: () => void;
  onDownload: () => void;
  downloading: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  position?: string;
  musicControlRef: (element: HTMLDivElement | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Photo viewer"
      onCancel={(event) => { if (event.target === event.currentTarget) { event.preventDefault(); onClose(); } }}
      onKeyDown={(event) => {
        const navigate = event.key === 'ArrowLeft' ? onPrevious : event.key === 'ArrowRight' ? onNext : undefined;
        if (navigate) { event.preventDefault(); navigate(); }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-[#141414] p-0 text-white backdrop:bg-[#141414]"
    >
      <div className="flex h-full flex-col px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5">
        <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-white/10 px-2 pb-2">
          <button type="button" aria-label="Close photo" onClick={onClose} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2">
            <X size={22} aria-hidden="true" />
          </button>
          <span className="text-sm font-medium capitalize">{item.category}</span>
          <button type="button" aria-label={downloading ? 'Downloading photo' : 'Download photo'} disabled={downloading} onClick={onDownload} className="grid size-11 justify-self-end place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-40">
            <Download size={20} aria-hidden="true" />
          </button>
        </header>
        <div ref={musicControlRef} className="flex min-h-12 shrink-0 items-center px-2 py-1" />
        <div className="relative min-h-0 flex-1 touch-pan-y"
          onTouchStart={(event) => { const finger = event.touches[0]; touchStart.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null; }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            const end = event.changedTouches[0];
            if (!start || !end) return;
            const dx = end.clientX - start.x;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.y)) (dx < 0 ? onNext : onPrevious)?.();
          }}>
          <GalleryImage src={item.src} alt={item.caption || `${item.category} photo`} watermark fitToFrame />
        </div>
        {position && <div className="mx-auto flex w-full max-w-lg shrink-0 items-center justify-between px-4">
          <button type="button" aria-label="Previous photo" disabled={!onPrevious} onClick={onPrevious} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30"><ChevronLeft size={22} aria-hidden="true" /></button>
          <span aria-live="polite" className="text-xs tabular-nums text-white/70">{position}</span>
          <button type="button" aria-label="Next photo" disabled={!onNext} onClick={onNext} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 disabled:opacity-30"><ChevronRight size={22} aria-hidden="true" /></button>
        </div>}
        {item.caption && <p className="px-2 py-2 text-center text-sm text-white/75">{item.caption}</p>}
        <GalleryComments key={commentMediaId} mediaId={commentMediaId} />
      </div>
    </dialog>
  );
}

function WeddingFilmPlayer({ item: detailItem, fullFilm, teaser, onClose, onWeddingFilmPlaybackChange, musicControlRef }: {
  item: GalleryMediaItem;
  fullFilm?: GalleryMediaItem;
  teaser?: GalleryMediaItem;
  onClose: () => void;
  onWeddingFilmPlaybackChange: (playing: boolean) => void;
  musicControlRef: (element: HTMLDivElement | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [playingItem, setPlayingItem] = useState<GalleryMediaItem | null>(detailItem.category === 'video' ? null : detailItem);
  const item = playingItem ?? detailItem;
  const mode = playingItem ? 'playing' : 'poster';
  const weddingFilmPlaying = playingItem?.category === 'video';
  useEffect(() => {
    if (!weddingFilmPlaying) return;
    onWeddingFilmPlaybackChange(true);
    return () => onWeddingFilmPlaybackChange(false);
  }, [onWeddingFilmPlaybackChange, weddingFilmPlaying]);
  const { preview, runtime } = getFilmRuntime(item);
  const driveFileId = getDriveVideoId(item.src);
  const driveViewUrl = item.category !== 'video' && driveFileId ? `https://drive.google.com/file/d/${driveFileId}/view` : null;
  const [showPlayerActions, setShowPlayerActions] = useState(false);
  const playerActionsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [driveFailed, setDriveFailed] = useState(false);
  const [useDrive, setUseDrive] = useState(false);
  const drivePreview = driveFileId ? `https://drive.google.com/file/d/${driveFileId}/preview` : undefined;
  const title = item.title?.replace(/^\[[^\]]+\]\s*/, '').trim() || 'Wedding Film';

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => () => {
    if (playerActionsTimer.current !== null) clearTimeout(playerActionsTimer.current);
  }, []);

  function revealPlayerActions() {
    setShowPlayerActions(true);
    if (playerActionsTimer.current !== null) clearTimeout(playerActionsTimer.current);
    playerActionsTimer.current = setTimeout(() => setShowPlayerActions(false), 3000);
  }

  function startFilm(film: GalleryMediaItem) {
    setUseDrive(false);
    setDriveFailed(false);
    setShowPlayerActions(false);
    setPlayingItem(film);
  }

  function openDrivePlayer() {
    setUseDrive(true);
    setDriveFailed(false);
  }

  const canGoBackToDetails = mode === 'playing' && detailItem.category === 'video';

  function goBackToDetails() {
    setPlayingItem(null);
    setShowPlayerActions(false);
    if (playerActionsTimer.current !== null) clearTimeout(playerActionsTimer.current);
    dialogRef.current?.querySelector('[data-film-scroll]')?.scrollTo({ top: 0 });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (canGoBackToDetails) goBackToDetails(); else onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-[#1D1916] p-0 text-[#F6F1EA] backdrop:bg-[#1D1916]"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.28 }}
        data-film-scroll
        className="relative h-full overflow-y-auto overscroll-contain"
      >
        <header className="sticky top-0 z-30 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-white/10 bg-[#1D1916] px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <button type="button" onClick={canGoBackToDetails ? goBackToDetails : onClose} aria-label={canGoBackToDetails ? 'Back to film details' : 'Close film'} className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2">
            {canGoBackToDetails ? <ArrowLeft size={22} aria-hidden="true" /> : <X size={22} aria-hidden="true" />}
          </button>
          <h2 id={titleId} className="text-sm font-medium">{item.category === 'video' ? 'Wedding Films' : 'Photobooth'}</h2>
          {driveViewUrl && <a href={driveViewUrl} target="_blank" rel="noopener noreferrer" aria-label="Open in Google Drive (new tab)" className="grid size-11 shrink-0 place-items-center justify-self-end rounded-full text-white/90 hover:bg-white/10 focus-visible:outline-2"><ExternalLink size={19} aria-hidden="true" /></a>}
        </header>

        {mode === 'poster' && <div ref={musicControlRef} className="mx-auto flex max-w-6xl items-center px-4 pt-2 sm:px-6" />}

        <div onPointerDown={weddingFilmPlaying ? revealPlayerActions : undefined} onKeyDown={weddingFilmPlaying ? revealPlayerActions : undefined} className={mode === 'playing' ? 'relative mx-auto aspect-video max-h-[75dvh] w-full overflow-hidden bg-black' : 'relative isolate mx-auto my-3 flex min-h-[min(36rem,75dvh)] max-w-6xl flex-col justify-end overflow-hidden rounded-xl border border-white/15 bg-[#211C18] sm:my-6 sm:min-h-[min(38rem,78dvh)] sm:w-[calc(100%-3rem)] sm:justify-center'}>
          {mode === 'playing' ? (
            (useDrive && drivePreview && !driveFailed) ? (
              <iframe src={drivePreview} title={title} className="absolute inset-0 h-full w-full border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : (
              <QuickTimeVideo
                key={item.id}
                src={getDriveVideoId(item.src) ? `/api/gallery-video/${item.category}/${driveFileId}` : item.src}
                poster={item.thumbnail}
                autoPlay
                playsInline
                onError={() => {
                  if (!useDrive && driveFileId) openDrivePlayer();
                  else if (driveFileId) setDriveFailed(true);
                   else if (item.category === 'video') setPlayingItem(null);
                }}
                className="h-full w-full"
              />
            )
          ) : (
            <>
              {item.thumbnail
                ? <img src={item.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
                : <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-[#6B5847] to-[#1D1916]" />}
              {preview && <FilmPreview src={preview} />}
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-[#1D1916] via-[#1D1916]/65 to-transparent sm:bg-linear-to-r sm:from-[#1D1916] sm:via-[#1D1916]/85 sm:to-transparent" />
              <div className="relative z-10 mt-40 max-w-xl px-5 pb-7 pt-8 sm:mt-0 sm:px-10 sm:py-12">
                 <h3 className="mt-2 font-serif text-3xl leading-tight sm:text-5xl"><span className="mb-1 block text-lg sm:text-2xl">The Wedding of</span>{title}</h3>
                 <FilmMetadata runtime={runtime} />
                 <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">{WEDDING_FILM_SYNOPSIS}</p>
                 <div className="mt-6 flex flex-wrap gap-2">
                   {fullFilm && <button type="button" onClick={() => startFilm(fullFilm)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 font-semibold text-[#211C18] hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                     <Play size={18} fill="currentColor" aria-hidden="true" /> Full Film
                   </button>}
                   {teaser && <button type="button" onClick={() => startFilm(teaser)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white/20 px-5 font-semibold text-white backdrop-blur-sm hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                     <Film size={18} aria-hidden="true" /> Teaser
                   </button>}
                 </div>
              </div>
            </>
          )}
          {mode === 'playing' && useDrive && <MediaWatermark tone="light" positionClass="bottom-3 right-3" />}
          {weddingFilmPlaying && !useDrive && driveFileId && showPlayerActions && (
            <div className="absolute right-2 top-2 z-10 flex gap-2">
              <button type="button" onClick={openDrivePlayer} className="min-h-11 rounded-full bg-black/70 px-3 text-xs font-semibold text-white">Drive player</button>
            </div>
          )}
        </div>

        {mode === 'playing' && <div className="relative z-10 mx-auto max-w-6xl px-4 pb-6 pt-5 sm:px-6">
          <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#CBB59A]">{getFilmKind(item.title ?? '')}</p>
          <h3 className="mt-2 text-xl font-medium sm:text-2xl">{title}</h3>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/65">
            {item.category === 'video' && <span>{WEDDING_FILM_DATES}</span>}
            {runtime && <span>{runtime}</span>}
            <span>{item.thumbnail ? 'HD' : 'Wedding film'}</span>
          </p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80">
            {item.category === 'video' ? WEDDING_FILM_SYNOPSIS : item.caption?.trim()}
          </p>

        </div>}

        {mode === 'playing' && (
          <footer className="border-t border-white/10 bg-[#141414]">
            <GalleryComments key={item.id} mediaId={item.id} />
          </footer>
        )}
      </motion.div>
    </dialog>
  );
}

export function WishesMomentsSection({
  subTabRolls,
  onChangeSubTabRolls,
  isLocked,
  loading,
  data,
  hasMore,
  observerTarget,
  onSelectWish,
  onSelectMoment,
  onShowToast,
  selectedGalleryMedia,
  onSelectGalleryMedia,
  onWeddingAlbumChange,
  onPhotoboothAlbumChange,
  onWeddingFilmPlaybackChange,
  musicControlRef,
}: WishesMomentsSectionProps) {
  const [galleryCategory, setGalleryCategory] = useState<PhotoCollection | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const sessionCards = useRef(new Map<string, HTMLButtonElement>());
  const returningToSessionCard = useRef<string | null>(null);
  const [albumScrolling, setAlbumScrolling] = useState(false);
  const memoriesSection = useRef<HTMLElement>(null);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [photoboothAlbumOpen, setPhotoboothAlbumOpen] = useState(false);
  const [photoAlbumCategory, setPhotoAlbumCategory] = useState<PhotoAlbumCategory | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<Set<string>>(new Set());
  const [downloadStatus, setDownloadStatus] = useState('');
  const [driveGalleryItems, setDriveGalleryItems] = useState<GalleryMediaItem[]>([]);

  useEffect(() => {
    if (subTabRolls !== 'gallery' || galleryCategory === null) return;
    const scroller = memoriesSection.current?.closest('.overflow-y-auto');
    if (!scroller) return;
    let timer: number | undefined;
    function onScroll() {
      if (timer === undefined) setAlbumScrolling(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = undefined;
        setAlbumScrolling(false);
      }, 180);
    }
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [galleryCategory, subTabRolls]);

  useEffect(() => {
    fetch('/api/gallery')
      .then((res) => (res.ok ? res.json() : []))
      .then((json) => {
        if (Array.isArray(json)) {
          setDriveGalleryItems(json);
        }
      })
      .catch(() => {
        // Ignore if Drive API key is not configured yet
      });
  }, []);

  const wishItems = data.filter(
    (item) => item.type === 'rsvp' && item.message && item.message.toString().trim() !== ''
  );
  const showWishesPlaceholder = subTabRolls === 'wishes' && wishItems.length % 2 === 1;
  const wishGridItems: Array<GuestEntry | { placeholder: true; id: string }> = showWishesPlaceholder
    ? [...wishItems, { placeholder: true, id: 'wishes-placeholder' }]
    : wishItems;

  const liveData = data.filter((item) => item.type === 'live');
  const allGalleryItems = [...POST_WEDDING_MEDIA, ...driveGalleryItems];
  const films = allGalleryItems.filter((item) => item.category === 'video');
  const albumPages = allGalleryItems.filter((item) => item.category === 'album').map((item, index, pages) =>
    index > 0 && index === pages.length - 1
      ? { ...item, src: '/gallery/wedding-album-back-cover.png' }
      : item
  );
  const albumCover = albumPages[0];
  const photoboothPages = allGalleryItems.filter((item) => item.category === 'photobooth-album');
  const photoboothCover = photoboothPages[0];
  const photoAlbumPages = photoAlbumCategory
    ? allGalleryItems.filter((item) => item.category === photoAlbumCategory)
    : [];
  const sessions = new Map<string, { name: string; items: GalleryMediaItem[] }>();
  if (galleryCategory === 'photobooth') {
    for (const item of allGalleryItems) {
      if (item.category !== 'photobooth') continue;
      const id = item.session?.id ?? 'other';
      const session = sessions.get(id) ?? { name: item.session?.name ?? 'Other photos and videos', items: [] };
      session.items.push(item);
      sessions.set(id, session);
    }
  }
  const activeSession = sessionId === null ? undefined : sessions.get(sessionId);
  const photoboothSessionCommentId = activeSession ? `photobooth-session-${activeSession.items[0]?.session?.id ?? 'other'}` : undefined;
  const showSessions = galleryCategory === 'photobooth' && sessionId === null;
  const teaser = films.find((item) => getFilmKind(item.title ?? '') === 'Teaser' || getFilmPreview(item) === TEASER_PREVIEW);
  const fullFilm = films.find((item) => /^\[Full\]/i.test(item.title ?? '')) ?? films.find((item) => item !== teaser);
  const galleryItems = galleryCategory === null ? films : galleryCategory === 'photobooth'
    ? activeSession?.items ?? []
    : allGalleryItems.filter((item) => item.category === galleryCategory);
  const collectionPhotos = galleryCategory === null ? [] : galleryItems.filter((item) => !isGalleryVideo(item));
  const sessionStill = galleryCategory === 'photobooth' ? collectionPhotos[0] : undefined;
  const sessionPoster = sessionStill ? getPhotoboothPhotoPreview(sessionStill) : undefined;
  const photoIndex = collectionPhotos.findIndex((item) => item.id === selectedGalleryMedia?.id);
  const previousPhoto = photoIndex > 0 ? collectionPhotos[photoIndex - 1] : undefined;
  const nextPhoto = photoIndex >= 0 ? collectionPhotos[photoIndex + 1] : undefined;
  const collectionTitle = activeSession?.name ?? PHOTO_COLLECTIONS.find(({ id }) => id === galleryCategory)?.label;

  useLayoutEffect(() => {
    if (subTabRolls !== 'gallery') return;

    const cardId = returningToSessionCard.current;
    returningToSessionCard.current = null;
    const card = cardId === null ? undefined : sessionCards.current.get(cardId);
    if (card) {
      card.scrollIntoView({ block: 'center', behavior: 'instant' });
      card.focus({ preventScroll: true });
    } else {
      memoriesSection.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [galleryCategory, sessionId, subTabRolls]);

  function changeCollection(category: PhotoCollection | null) {
    setAlbumScrolling(false);
    setGalleryCategory(category);
    setSessionId(null);
    setSelecting(false);
    setSelectedPhotos(new Set());
  }

  function returnToGallery() {
    if (sessionId !== null) {
      returningToSessionCard.current = sessionId;
      changeCollection('photobooth');
      return;
    }
    changeCollection(null);
  }

  async function savePhotos(items: GalleryMediaItem[]) {
    if (downloadStatus || !items.length) return;
    setDownloadStatus(items.length === 1 ? 'Downloading photo…' : `Preparing ZIP (0/${items.length})…`);
    try {
      if (items.length === 1) {
        await downloadPhoto(items[0]);
      } else {
        const failed = await downloadPhotoZip(items, activeSession ? `photobooth-${activeSession.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}` : galleryCategory ?? 'wedding', (done) => setDownloadStatus(`Preparing ZIP (${done}/${items.length})…`));
        if (failed) onShowToast(`${failed} gambar gagal dimuat turun. Gambar lain ada dalam ZIP.`, 'error');
      }
    } catch {
      onShowToast('Gambar tak dapat dimuat turun. Cuba lagi.', 'error');
    } finally {
      setDownloadStatus('');
    }
  }

  return (
    <>
      <motion.section
        ref={memoriesSection}
        className="relative min-h-[100dvh] w-full flex flex-col items-center snap-start px-4 pt-20 pb-20 overflow-x-hidden"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ amount: 0.1, once: true }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-8"
        >
          <nav aria-label="Wedding memories" className="flex bg-[#F3EFE9] p-1 rounded-full border border-[#D6C7B5]/20 shadow-inner">
            <button
              type="button"
              aria-pressed={subTabRolls === 'wishes'}
              onClick={() => onChangeSubTabRolls('wishes')}
              className={`flex-1 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                subTabRolls === 'wishes' ? 'bg-white shadow-md text-[#4A443F]' : 'text-[#A39584]/60'
              }`}
            >
              Wishes
            </button>
            <button
              type="button"
              aria-pressed={subTabRolls === 'moments'}
              onClick={() => {
                if (isLocked) {
                  onShowToast('MOMENTS AKAN DIBUKA PADA 08.08.2026', 'error');
                } else {
                  onChangeSubTabRolls('moments');
                }
              }}
              className={`flex-1 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 flex items-center justify-center gap-2 ${
                subTabRolls === 'moments'
                  ? 'bg-white shadow-md text-[#4A443F]'
                  : isLocked
                  ? 'text-[#A39584]/30'
                  : 'text-[#A39584]/60'
              }`}
            >
              {isLocked && (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 opacity-60">
                  <path
                    fillRule="evenodd"
                    d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3H5.25A2.25 2.25 0 003 12v9a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 21v-9a2.25 2.25 0 00-2.25-2.25h-1.5v-3A5.25 5.25 0 0012 1.5zm-3.75 8.25v-3a3.75 3.75 0 117.5 0v3H8.25z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
              Moments
            </button>
            <button
              type="button"
              aria-pressed={subTabRolls === 'gallery'}
              onClick={() => {
                changeCollection(null);
                onChangeSubTabRolls('gallery');
              }}
              className={`flex-1 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                subTabRolls === 'gallery' ? 'bg-white shadow-md text-[#4A443F]' : 'text-[#A39584]/60'
              }`}
            >
              Gallery
            </button>
          </nav>

          <div className="min-h-[400px] flex flex-col items-center">
            <AnimatePresence mode="wait">
              {subTabRolls !== 'gallery' && loading && data.length === 0 ? (
                <motion.div
                  key="loading-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-20 flex flex-col items-center"
                >
                  <MotionWeddingImage
                    src="/image/93.png"
                    className="w-16 h-auto opacity-80"
                    animate={{
                      scale: [1, 1.05, 1],
                      opacity: [0.4, 0.8, 0.4],
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <span className="text-[7px] text-[#A39584]/50 uppercase tracking-[0.4em] mt-6 italic">
                    Loading...
                  </span>
                </motion.div>
              ) : subTabRolls === 'wishes' ? (
                <motion.div
                  key="wishes-canvas"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-2 gap-4 pt-4 px-2 w-full"
                >
                  {wishGridItems.map((item) => {
                    if ('placeholder' in item && item.placeholder) {
                      return (
                        <motion.div
                          key="wishes-placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="relative w-full min-h-[220px] p-6 bg-white/40 border border-dashed border-[#A39584]/30 rounded-[35px] shadow-[0_20px_40px_rgba(74,68,63,0.04)] text-center flex items-center justify-center"
                        >
                          <div className="flex h-full flex-col items-center justify-center gap-3">
                            <div className="inline-flex items-center justify-center rounded-full bg-[#E9D7B8]/70 p-3 text-[#A39584]">
                              <span className="text-[18px]">✨</span>
                            </div>
                            <p className="text-[12px] leading-relaxed text-[#746653] font-serif">
                              More love is coming soon.
                              <span className="block text-[10px] text-[#A39584] mt-2">
                                Your grid stays balanced on mobile.
                              </span>
                            </p>
                          </div>
                        </motion.div>
                      );
                    }

                    const wish = item as GuestEntry;
                    return (
                      <motion.div
                        key={wish.id ?? wish.created_at ?? Math.random()}
                        onClick={() => onSelectWish(wish)}
                        className="relative w-full min-h-[220px] p-6 bg-white/60 backdrop-blur-3xl border border-white/40 rounded-[35px] shadow-[0_20px_40px_rgba(74,68,63,0.08)] text-center cursor-pointer flex flex-col justify-center items-center"
                      >
                        <p className="text-[12px] text-[#4A443F] leading-relaxed font-serif italic mb-6 break-words whitespace-pre-wrap text-center w-full">
                          {wish.message}
                        </p>
                        <div className="w-8 h-[1px] bg-[#A39584]/20 mb-3 mx-auto" />
                        <div className="flex flex-col items-center">
                          <span className="text-[6px] font-bold uppercase tracking-[0.2em] text-[#A39584] mb-1">
                            Sender
                          </span>
                          <h4 className="text-[10px] font-black text-[#4A443F] uppercase tracking-widest leading-tight">
                            {wish.name}
                          </h4>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : subTabRolls === 'moments' ? (
                <motion.div
                  key="moments-grid"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="grid grid-cols-3 gap-[2px] bg-[#D6C7B5]/10 border border-[#D6C7B5]/10 rounded-2xl overflow-hidden mt-4 w-full"
                >
                  {liveData.length > 0 ? (
                    liveData.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`Open moment from ${item.name}`}
                        className="group relative aspect-square min-w-0 overflow-hidden bg-[#F3EFE9] text-left focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#756453]"
                        onClick={() => onSelectMoment(item)}
                      >
                        {item.image_url ? (
                          <GalleryImage
                            src={item.image_url}
                            alt=""
                            loading="lazy"
                            watermark={{ compact: true }}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                        ) : (
                          <div className="flex h-full flex-col justify-center gap-1.5 bg-[#F3EFE9] p-2.5 text-[#4A443F] transition-colors group-hover:bg-[#EDE5DA] sm:p-4">
                            <span aria-hidden="true" className="font-serif text-lg leading-none text-[#8B7864]">“</span>
                            <p className="line-clamp-3 wrap-break-word font-serif text-xs leading-snug sm:text-sm">{item.message?.trim() || 'A shared moment'}</p>
                            <span className="truncate text-[10px] font-semibold text-[#756453]">{item.name}</span>
                          </div>
                        )}
                      </button>
                    ))
                  ) : (
                    <div className="col-span-3 py-20 text-center text-[9px] text-[#A39584] uppercase tracking-widest opacity-50 italic">
                      Tiada momen dikongsi...
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="post-wedding-gallery"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="w-full space-y-6"
                >
                  {galleryCategory === null ? (
                    <header className="px-1">
                      <h2 className="font-serif text-2xl leading-tight text-[#4A443F] sm:text-3xl">Wedding Films</h2>
                    </header>
                  ) : (
                    <header className="px-1">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#756453]">{activeSession ? 'Photobooth' : 'Wedding Collection'}</p>
                      <h2 className="font-serif text-3xl leading-tight text-[#4A443F]">{collectionTitle}</h2>
                    </header>
                  )}



                  {galleryCategory !== null && collectionPhotos.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6C7B5]/50 px-1 pb-2 text-xs text-[#756453]">
                      <span role="status">{downloadStatus || (selecting ? `${selectedPhotos.size} selected` : `${collectionPhotos.length} photos`)}</span>
                      <div className="flex flex-wrap items-center gap-2">
                        {selecting && <button type="button" disabled={!!downloadStatus} onClick={() => setSelectedPhotos(selectedPhotos.size === collectionPhotos.length ? new Set() : new Set(collectionPhotos.map(({ id }) => id)))} className="min-h-11 px-2 font-semibold disabled:opacity-50">{selectedPhotos.size === collectionPhotos.length ? 'Clear all' : 'Select all'}</button>}
                        {selecting && <button type="button" disabled={!selectedPhotos.size || !!downloadStatus} onClick={() => void savePhotos(collectionPhotos.filter(({ id }) => selectedPhotos.has(id)))} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#4A443F] px-3 font-semibold text-white disabled:opacity-40"><Download size={14} aria-hidden="true" /> Download</button>}
                        <button type="button" disabled={!!downloadStatus} onClick={() => { setSelecting(!selecting); setSelectedPhotos(new Set()); }} className="min-h-11 px-2 font-semibold disabled:opacity-50">{selecting ? 'Done' : 'Select'}</button>
                      </div>
                    </div>
                  )}

                  {showSessions && sessions.size > 0 ? (
                    <div className="grid grid-cols-2 gap-3 px-1">
                      {Array.from(sessions, ([id, session]) => {
                         const cover = session.items.find((item) => !isGalleryVideo(item));
                         const coverSrc = cover ? getPhotoboothPhotoPreview(cover) : session.items.find((item) => item.thumbnail)?.thumbnail;
                        const videoCount = session.items.filter(isGalleryVideo).length;
                        const photoCount = session.items.length - videoCount;
                        return (
                          <button key={id} type="button" ref={(element) => { if (element) sessionCards.current.set(id, element); else sessionCards.current.delete(id); }} onClick={() => setSessionId(id)} className="group relative isolate aspect-4/5 overflow-hidden rounded-2xl bg-[#4A443F] text-left text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#756453]">
                              {coverSrc && <GalleryImage src={coverSrc} fallbackSrc={cover?.src} alt="" loading="lazy" watermark={{ compact: true }} className="absolute inset-0 h-full w-full object-cover" />}
                            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black via-black/60 to-transparent pb-3 pl-3 pr-12 pt-9">
                              <span>
                                <span className="block text-sm font-semibold">{session.name}</span>
                                <span className="block text-xs text-white/80">{photoCount} {photoCount === 1 ? 'photo' : 'photos'}{videoCount ? ` · ${videoCount} ${videoCount === 1 ? 'video' : 'videos'}` : ''}</span>
                              </span>
                              <ChevronRight size={16} className="shrink-0" aria-hidden="true" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : galleryItems.length === 0 ? (
                    <div className="bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[32px] py-16 px-6 text-center shadow-[0_15px_35px_rgba(74,68,63,0.05)]">
                      <p className="text-[9px] text-[#A39584] uppercase tracking-[0.25em] italic">
                        {galleryCategory === null ? 'Belum ada video dikongsi.' : 'Belum ada gambar dikongsi dalam album ini.'}
                      </p>
                    </div>
                  ) : galleryCategory === null ? (
                    (() => {
                       const featured = fullFilm;
                      const cover = featured ?? teaser;
                      if (!cover) return null;
                      const featuredPreview = getFilmPreview(cover);
                      return (
                            <section aria-labelledby="featured-film-title" className="relative isolate -mx-1 overflow-hidden rounded-2xl bg-[#211C18] text-white">
                              <div className="relative aspect-4/5 max-h-[30rem] w-full overflow-hidden sm:aspect-16/12">
                                 {cover.thumbnail
                                   ? <img src={cover.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" />
                                  : <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-[#6B5847] to-[#211C18]" />}
                                {featuredPreview && <FilmPreview src={featuredPreview} />}
                                 <MediaWatermark tone="light" positionClass="top-4 right-4" />
                                 <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-[#211C18] via-[#211C18]/45 to-transparent" />
                                 <button type="button" aria-label="Open wedding film details" onClick={() => onSelectGalleryMedia(cover)} className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white" />
                                 <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5">
                                  <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-white/75">Featured Film</p>
                                    <h3 id="featured-film-title" className="mt-1.5 font-serif text-2xl leading-[1.08] sm:text-3xl"><span className="mb-1 block text-sm sm:text-base">The Wedding of</span>{cover.title?.replace(/^\[[^\]]+\]\s*/, '') || 'Wedding Film'}</h3>
                                    <FilmMetadata runtime={getFilmRuntime(cover).runtime} />
                                    {featured && <p className="mt-2 line-clamp-2 max-w-md text-xs leading-relaxed text-white/75">{WEDDING_FILM_SYNOPSIS}</p>}
                                    <div className="pointer-events-auto mt-4 flex w-fit flex-wrap gap-2">
                                     {featured && <button type="button" onClick={() => onSelectGalleryMedia(featured)} className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-white px-4 text-sm font-semibold text-[#211C18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                       <Play size={15} fill="currentColor" className="ml-0.5" aria-hidden="true" /> Play
                                     </button>}
                                     {teaser && (
                                        <button type="button" onClick={() => onSelectGalleryMedia(cover)} className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-white/20 px-4 text-sm font-semibold text-white backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                         <Film size={15} aria-hidden="true" /> Teaser
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </section>
                      );
                    })()
                  ) : (
                    /* Spaced Rounded Photo Tiles (no awkward empty grid gaps) */
                    <div className="grid grid-cols-2 gap-3 px-1">
                      {(selecting ? collectionPhotos : galleryItems).map((item, idx) => {
                        const selected = selectedPhotos.has(item.id);
                         const video = isGalleryVideo(item);
                         const thumbnail = video ? item.thumbnail || sessionPoster : galleryCategory === 'photobooth' ? getPhotoboothPhotoPreview(item) : item.thumbnail || item.src;
                        return (
                          <div key={item.id} className="relative aspect-4/5">
                            <button type="button" aria-pressed={selecting ? selected : undefined} aria-label={video ? `Play ${item.title || 'video'}` : `${selecting ? 'Select' : 'Open'} photo ${idx + 1}`} disabled={selecting && !!downloadStatus} onClick={() => {
                              if (!selecting) { onSelectGalleryMedia(item); return; }
                              setSelectedPhotos((current) => {
                                const next = new Set(current);
                                if (next.has(item.id)) next.delete(item.id);
                                else next.add(item.id);
                                return next;
                              });
                            }} className={`group h-full w-full overflow-hidden rounded-[24px] border bg-[#F3EFE9] ${selected ? 'border-[#756453] ring-2 ring-[#756453]' : 'border-white'}`}>
                               {thumbnail && <GalleryImage src={thumbnail} fallbackSrc={video ? sessionPoster : item.src} showError={!video} alt="" loading="lazy" watermark={{ compact: true }} className="h-full w-full object-cover group-hover:scale-105" />}
                              {video && <span className="pointer-events-none absolute bottom-3 left-3 z-20 grid size-10 place-items-center rounded-full bg-black/75 text-white"><Play size={16} fill="currentColor" aria-hidden="true" /></span>}
                              {selecting && <span className={`absolute right-2 top-2 grid size-7 place-items-center rounded-full border border-white ${selected ? 'bg-[#4A443F] text-white' : 'bg-black/30'}`}>{selected && <Check size={17} aria-hidden="true" />}</span>}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {galleryCategory === null && albumCover && (
                    <section className="border-y border-[#D6C7B5]/40 px-1" aria-labelledby="wedding-album-title">
                       <button type="button" onClick={() => { onWeddingAlbumChange(true); setAlbumOpen(true); }} className="group flex w-full items-center gap-3 py-5 text-left text-[#4A443F] focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5">
                        <span className="relative aspect-5/4 w-[46%] shrink-0 overflow-hidden rounded-md bg-[#D6C7B5]">
                          <GalleryImage src="/gallery/wedding-album-page-01.jpg" alt="" loading="lazy" className="h-full w-full object-cover" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span id="wedding-album-title" className="block font-serif text-2xl leading-tight sm:text-3xl">Wedding Album</span>
                          <span className="mt-1 block text-xs text-[#756453]">{albumPages.length - 1} pages</span>
                        </span>
                        <ChevronRight size={17} className="shrink-0 text-[#756453] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </section>
                  )}
                   {galleryCategory === null && (
                     <section className="space-y-3 px-1" aria-labelledby="photo-collections-title">
                      <h2 id="photo-collections-title" className="font-serif text-2xl text-[#4A443F] sm:text-3xl">Photo Collections</h2>
                      <div className="grid grid-cols-2 gap-3">
                        {PHOTO_COLLECTIONS.map(({ id, label }, index) => {
                          const items = allGalleryItems.filter((item) => item.category === id);
                          const photos = items.filter((item) => !isGalleryVideo(item));
                          const videoCount = items.length - photos.length;
                          const featuredIds = COLLECTION_PREVIEW_IDS[id];
                          const previewPhotos = featuredIds
                            ? featuredIds.map((fileId) => photos.find((photo) => photo.id === `drive-${id}-${fileId}`)).filter((photo): photo is GalleryMediaItem => Boolean(photo))
                            : photos;
                          return (
                            <button key={id} type="button" onClick={() => changeCollection(id)} className="group relative isolate aspect-2/3 overflow-hidden rounded-2xl bg-linear-to-br from-[#776354] to-[#28211D] text-left text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white">
                              <AlbumThumbnail photos={previewPhotos} fallbackPhotos={featuredIds ? photos : undefined} maxSlides={featuredIds?.length} interval={3600 + index * 550} />
                              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black via-black/65 to-transparent pb-3 pl-3 pr-12 pt-12 sm:pb-4 sm:pl-4 sm:pt-14">
                                <span>
                                  <span className="block text-base font-semibold sm:text-xl">{label}</span>
                                  <span className="block text-[11px] text-white/80">{items.length ? `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}${videoCount ? ` · ${videoCount} ${videoCount === 1 ? 'video' : 'videos'}` : ''}` : 'Photo album'}</span>
                                </span>
                                <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-white/80" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                     </section>
                   )}
                   {galleryCategory === null && (
                     <section className="space-y-3 px-1" aria-labelledby="photo-albums-title">
                       <h2 id="photo-albums-title" className="font-serif text-2xl text-[#4A443F] sm:text-3xl">Photo Albums</h2>
                       <div className="grid grid-cols-2 gap-3">
                         {PHOTO_ALBUMS.map(({ id, label }, index) => {
                           const pages = allGalleryItems.filter((item) => item.category === id);
                           const cover = pages[0];
                           return (
                             <button key={id} type="button" disabled={!cover} onClick={() => { setPhotoAlbumCategory(id); }} className="group relative isolate aspect-2/3 overflow-hidden rounded-2xl bg-linear-to-br from-[#776354] to-[#28211D] text-left text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60">
                               {cover && <GalleryImage src={cover.thumbnail || cover.src} fallbackSrc={cover.src} alt="" loading="lazy" fitToFrame className="h-full w-full object-cover transition-transform group-hover:scale-105" />}
                               <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black via-black/65 to-transparent pb-3 pl-3 pr-12 pt-12 sm:pb-4 sm:pl-4 sm:pt-14">
                                 <span>
                                   <span className="block text-base font-semibold sm:text-xl">{label}</span>
                                   <span className="block text-[11px] text-white/80">{pages.length ? `${pages.length} ${pages.length === 1 ? 'page' : 'pages'}` : 'Album coming soon'}</span>
                                 </span>
                                 <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-white/80" />
                               </div>
                             </button>
                           );
                         })}
                       </div>
                     </section>
                   )}
                  {galleryCategory === null && photoboothCover && (
                    <section className="border-y border-[#D6C7B5]/40 px-1" aria-labelledby="photobooth-album-title">
                      <button type="button" onClick={() => { onPhotoboothAlbumChange(true); setPhotoboothAlbumOpen(true); }} className="group flex w-full items-center gap-3 py-5 text-left text-[#4A443F] focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5">
                        <span className="relative aspect-6250/4419 w-[46%] shrink-0 overflow-hidden rounded-md">
                          <GalleryImage src={photoboothCover.thumbnail || photoboothCover.src} fallbackSrc={photoboothCover.src} alt="" loading="lazy" fitToFrame />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span id="photobooth-album-title" className="block font-serif text-2xl leading-tight sm:text-3xl">Photobooth Album</span>
                          <span className="mt-1 block text-xs text-[#756453]">{photoboothPages.length} pages</span>
                        </span>
                        <ChevronRight size={17} className="shrink-0 text-[#756453] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </section>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={observerTarget} className="h-10 w-full" />

            <div className="w-full flex flex-col items-center">
              {subTabRolls !== 'gallery' && loading && data.length > 0 ? (
                <MotionWeddingImage
                  src="/image/93.png"
                  className="w-10 h-auto opacity-50 py-10"
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              ) : (
                (subTabRolls === 'gallery' || (!hasMore && data.length > 0)) && (
                  <div className="flex flex-col items-center pt-12 pb-8">
                    <div className="flex items-center gap-4">
                      <div className="h-[1px] w-8 bg-[#A39584]/20" />
                      <span className="text-[7px] text-[#A39584]/50 uppercase tracking-[0.5em]">
                        8.8.2026 © AIMI NAJWA & ZULHILMI
                      </span>
                      <div className="h-[1px] w-8 bg-[#A39584]/20" />
                    </div>
                    <span className="text-[5px] text-[#A39584]/30 uppercase tracking-[0.3em] mt-2">
                      Handcrafted with love by Aimi Najwa & Zulhilmi
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </motion.div>
      </motion.section>

      {subTabRolls === 'gallery' && galleryCategory !== null && !albumScrolling && createPortal(
        <div className="pointer-events-none fixed left-8 top-[calc(1.75rem+env(safe-area-inset-top)+3.5rem)] z-[190]">
          <button
            type="button"
            onClick={returnToGallery}
            className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-[#4A443F] px-4 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#342F2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A443F]"
          >
            <ArrowLeft size={18} strokeWidth={1.7} aria-hidden="true" />
            {sessionId !== null ? 'Back to sessions' : 'Back to album'}
          </button>
        </div>,
        document.body
      )}

      {albumOpen && albumCover && <WeddingAlbum pages={albumPages} commentThreadId="wedding-album" musicControlRef={musicControlRef} onClose={() => { onWeddingAlbumChange(false); setAlbumOpen(false); }} />}
      {photoboothAlbumOpen && photoboothCover && <WeddingAlbum title="Photobooth Album" pages={photoboothPages} commentThreadId="photobooth-album" musicControlRef={musicControlRef} onClose={() => { onPhotoboothAlbumChange(false); setPhotoboothAlbumOpen(false); }} />}
      {photoAlbumCategory && photoAlbumPages.length > 0 && <WeddingAlbum title={PHOTO_ALBUMS.find(({ id }) => id === photoAlbumCategory)?.label} pages={photoAlbumPages} commentThreadId={photoAlbumCategory} musicControlRef={musicControlRef} onClose={() => setPhotoAlbumCategory(null)} />}

      {selectedGalleryMedia && isGalleryVideo(selectedGalleryMedia) && (
        <WeddingFilmPlayer
          key={selectedGalleryMedia.id}
          item={selectedGalleryMedia}
          fullFilm={fullFilm}
          teaser={teaser}
          onWeddingFilmPlaybackChange={onWeddingFilmPlaybackChange}
          musicControlRef={musicControlRef}
          onClose={() => onSelectGalleryMedia(null)}
        />
      )}

      {selectedGalleryMedia && !isGalleryVideo(selectedGalleryMedia) && (
        <GalleryPhotoViewer
          item={selectedGalleryMedia}
          musicControlRef={musicControlRef}
          commentMediaId={photoboothSessionCommentId ?? selectedGalleryMedia.id}
          onClose={() => onSelectGalleryMedia(null)}
          onDownload={() => void savePhotos([selectedGalleryMedia])}
          downloading={!!downloadStatus}
          onPrevious={previousPhoto && (() => onSelectGalleryMedia(previousPhoto))}
          onNext={nextPhoto && (() => onSelectGalleryMedia(nextPhoto))}
          position={photoIndex >= 0 ? `${photoIndex + 1} / ${collectionPhotos.length}` : undefined}
        />
      )}
    </>
  );
}
