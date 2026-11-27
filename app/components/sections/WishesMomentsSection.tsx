'use client';

import { useState, useEffect, type RefObject } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Play, X } from 'lucide-react';
import { MotionWeddingImage } from '../WeddingImage';
import type { GuestEntry } from '../../types/wedding';
import {
  POST_WEDDING_MEDIA,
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
}

const GALLERY_SUB_TABS: { id: GalleryCategory; label: string }[] = [
  { id: 'photobooth', label: 'Photobooth' },
  { id: 'photoshoot', label: 'Photoshoot' },
  { id: 'video', label: 'Video' },
];

function getEmbedUrl(url: string): string | null {
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;

  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/?]+)/);
  if (driveMatch) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;

  return null;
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
}: WishesMomentsSectionProps) {
  const [galleryCategory, setGalleryCategory] = useState<GalleryCategory>('photobooth');
  const [driveGalleryItems, setDriveGalleryItems] = useState<GalleryMediaItem[]>([]);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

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
  const galleryItems = allGalleryItems.filter((item) => item.category === galleryCategory);

  return (
    <>
      <motion.section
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
          <div className="flex bg-[#F3EFE9] p-1 rounded-full border border-[#D6C7B5]/20 shadow-inner">
            <button
              onClick={() => onChangeSubTabRolls('wishes')}
              className={`flex-1 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                subTabRolls === 'wishes' ? 'bg-white shadow-md text-[#4A443F]' : 'text-[#A39584]/60'
              }`}
            >
              Wishes
            </button>
            <button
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
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 opacity-60">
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
              onClick={() => onChangeSubTabRolls('gallery')}
              className={`flex-1 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                subTabRolls === 'gallery' ? 'bg-white shadow-md text-[#4A443F]' : 'text-[#A39584]/60'
              }`}
            >
              Gallery
            </button>
          </div>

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
                      <motion.div
                        key={item.id}
                        className="relative aspect-square bg-[#F3EFE9] overflow-hidden cursor-pointer group"
                        onClick={() => onSelectMoment(item)}
                      >
                        {item.image_url ? (
                          <Image
                            src={item.image_url}
                            alt="Moment"
                            fill
                            sizes="(max-width: 768px) 33vw, 150px"
                            className="object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#E5E1DA]">
                            <span className="text-[8px] text-[#A39584]">No Image</span>
                          </div>
                        )}
                      </motion.div>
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
                  {/* Minimalist Underline Sub-Filter */}
                  <div className="flex justify-center gap-7 border-b border-[#D6C7B5]/25 px-2">
                    {GALLERY_SUB_TABS.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setGalleryCategory(cat.id)}
                        className={`pb-3 text-[9px] font-black uppercase tracking-[0.22em] relative transition-colors ${
                          galleryCategory === cat.id
                            ? 'text-[#4A443F]'
                            : 'text-[#A39584]/50 hover:text-[#4A443F]/80'
                        }`}
                      >
                        {cat.label}
                        {galleryCategory === cat.id && (
                          <motion.div
                            layoutId="gallerySubTabLine"
                            className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#4A443F] rounded-full"
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  {galleryItems.length === 0 ? (
                    <div className="bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[32px] py-16 px-6 text-center shadow-[0_15px_35px_rgba(74,68,63,0.05)]">
                      <p className="text-[9px] text-[#A39584] uppercase tracking-[0.25em] italic">
                        Tiada {galleryCategory} dikongsi...
                      </p>
                    </div>
                  ) : galleryCategory === 'video' ? (
                    /* Editorial Video Cards */
                    <div className="grid grid-cols-1 gap-4 px-1">
                      {galleryItems.map((item, idx) => {
                        const hasThumb = Boolean(item.thumbnail) && !brokenThumbs[item.id];
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            onClick={() => onSelectGalleryMedia(item)}
                            className="w-full bg-white/75 backdrop-blur-2xl border border-white rounded-[28px] p-3 shadow-[0_15px_35px_rgba(74,68,63,0.07)] hover:shadow-[0_20px_45px_rgba(74,68,63,0.12)] transition-all text-left group"
                          >
                            <div className="relative aspect-[16/10] w-full rounded-[20px] overflow-hidden bg-gradient-to-br from-[#F3EFE9] to-[#E6DDD0]">
                              {hasThumb ? (
                                <img
                                  src={item.thumbnail}
                                  alt={item.title || 'Wedding Video'}
                                  onError={() =>
                                    setBrokenThumbs((prev) => ({ ...prev, [item.id]: true }))
                                  }
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                              ) : item.src.includes('drive.google.com') ? (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#A39584]/70">
                                  <Film size={24} strokeWidth={1.5} />
                                  <span className="text-[8px] font-bold uppercase tracking-[0.3em]">
                                    Wedding Film
                                  </span>
                                </div>
                              ) : (
                                <video
                                  src={item.src}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="w-full h-full object-cover"
                                />
                              )}

                              <div className="absolute inset-0 bg-black/15 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                                <div className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-md text-[#4A443F] flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                                  <Play size={16} fill="currentColor" className="ml-0.5" />
                                </div>
                              </div>
                            </div>

                            <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-3">
                              <p className="text-[11px] font-serif italic text-[#4A443F] truncate">
                                {item.title || `Wedding Video ${idx + 1}`}
                              </p>
                              <span className="text-[7px] font-black uppercase tracking-[0.25em] text-[#A39584] shrink-0">
                                Play
                              </span>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  ) : (
                    /* Spaced Rounded Photo Tiles (no awkward empty grid gaps) */
                    <div className="grid grid-cols-2 gap-3 px-1">
                      {galleryItems.map((item, idx) => (
                        <motion.button
                          key={item.id}
                          type="button"
                          initial={{ opacity: 0, scale: 0.97 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.03 }}
                          onClick={() => onSelectGalleryMedia(item)}
                          className="relative aspect-[4/5] rounded-[24px] overflow-hidden bg-[#F3EFE9] border border-white shadow-[0_12px_30px_rgba(74,68,63,0.06)] cursor-pointer group"
                        >
                          <img
                            src={item.src}
                            alt={item.title || galleryCategory}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        </motion.button>
                      ))}
                    </div>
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

      <AnimatePresence>
        {selectedGalleryMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onSelectGalleryMedia(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/40 backdrop-blur-sm transition-all duration-500"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white/90 backdrop-blur-2xl p-4 rounded-[32px] shadow-[0_30px_60px_rgba(74,68,63,0.18)] border border-white space-y-3"
            >
              <div className="flex items-center justify-between px-2 pt-1">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[#A39584]">
                  {selectedGalleryMedia.category}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectGalleryMedia(null)}
                  className="p-1.5 rounded-full bg-[#F3EFE9] text-[#4A443F] hover:bg-[#E8DED1] transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              {selectedGalleryMedia.category === 'video' ? (
                getEmbedUrl(selectedGalleryMedia.src) ? (
                  <iframe
                    src={getEmbedUrl(selectedGalleryMedia.src)!}
                    className="w-full aspect-video rounded-2xl bg-black/5"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={selectedGalleryMedia.src}
                    controls
                    autoPlay
                    playsInline
                    className="w-full max-h-[70vh] rounded-2xl"
                  />
                )
              ) : (
                <img
                  src={selectedGalleryMedia.src}
                  alt={selectedGalleryMedia.title || selectedGalleryMedia.category}
                  className="w-full max-h-[70vh] object-contain rounded-2xl"
                />
              )}

              {selectedGalleryMedia.title && (
                <p className="text-center text-[11px] font-serif italic text-[#4A443F] pb-1">
                  {selectedGalleryMedia.title}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
