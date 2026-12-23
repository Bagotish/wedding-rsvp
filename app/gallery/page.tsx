'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Camera, Film, Image as ImageIcon, Play, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryVideo } from '../components/GalleryVideo';
import { GalleryImage } from '../components/GalleryImage';
import { LanguageToggle, useLanguage } from '../components/LanguageProvider';
import {
  POST_WEDDING_MEDIA,
  isGalleryVideo,
  type GalleryCategory,
  type GalleryMediaItem,
} from '../data/postWeddingGallery';

type FilterTab = 'all' | Exclude<GalleryCategory, 'album' | 'photobooth-album' | 'tunang' | 'photobooth-2'>;

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'photobooth', label: 'Photobooth' },
  { id: 'nikah', label: 'Nikah' },
  { id: 'sanding', label: 'Sanding' },
  { id: 'prewedding', label: 'Prewedding' },
  { id: 'video', label: 'Video' },
];

export default function GalleryPage() {
  const { t, text } = useLanguage();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [driveItems, setDriveItems] = useState<GalleryMediaItem[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/gallery', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Gallery request failed');
        return res.json();
      })
      .then((json) => {
        if (!Array.isArray(json)) throw new Error('Invalid gallery data');
        if (controller.signal.aborted) return;
        setDriveItems(json);
        setLoadState('ready');
      })
      .catch(() => { if (!controller.signal.aborted) setLoadState('error'); });
    return () => controller.abort();
  }, [attempt]);

  const allItems = useMemo(() => [...POST_WEDDING_MEDIA, ...driveItems].filter(({ category }) => !['album', 'photobooth-album', 'tunang', 'photobooth-2'].includes(category)), [driveItems]);

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return allItems;
    return allItems.filter((item) => item.category === activeTab);
  }, [allItems, activeTab]);

  const counts = useMemo(
    () => ({
      all: allItems.length,
      photobooth: allItems.filter((i) => i.category === 'photobooth').length,
      nikah: allItems.filter((i) => i.category === 'nikah').length,
      sanding: allItems.filter((i) => i.category === 'sanding').length,
      prewedding: allItems.filter((i) => i.category === 'prewedding').length,
      video: allItems.filter((i) => i.category === 'video').length,
    }),
    [allItems]
  );

  const selectedItem = selectedIndex !== null ? filteredItems[selectedIndex] ?? null : null;

  // Masonry: every 5th tile spans large for editorial rhythm
  const isFeatureTile = (idx: number) => idx % 5 === 0;

  const handlePrev = () => {
    if (selectedIndex === null || filteredItems.length === 0) return;
    setSelectedIndex((selectedIndex - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleNext = () => {
    if (selectedIndex === null || filteredItems.length === 0) return;
    setSelectedIndex((selectedIndex + 1) % filteredItems.length);
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.fullscreenElement || (e.target instanceof HTMLVideoElement && e.key !== 'Escape')) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, filteredItems.length]);

  return (
    <div className="min-h-screen bg-[#FCFAF7] text-[#4A443F] px-5 py-10 md:py-14">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-[#D6C7B5]/30 text-[10px] font-black uppercase tracking-[0.2em] text-[#4A443F] shadow-sm hover:bg-white hover:shadow-md transition-all"
          >
            <ArrowLeft size={14} />
            {text('Jemputan', 'Invite')}
          </Link>
          <LanguageToggle />
          <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#A39584]">
            08.08.2026
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center space-y-3"
        >
          <p className="text-[9px] font-black uppercase tracking-[0.35em] text-[#A39584]">
            Aimi Najwa &amp; Zulhilmi
          </p>
          <h1 className="text-3xl md:text-4xl font-serif italic text-[#4A443F]">
            {text('', 'Post-Wedding ')}
            <span className="relative inline-block">
              {text('Galeri', 'Gallery')}
              <svg
                className="absolute -bottom-1.5 left-0 w-full"
                viewBox="0 0 100 8"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M2 6 Q 25 1, 50 4 T 98 3"
                  stroke="#D6C7B5"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>{text(' Selepas Majlis', '')}
          </h1>
          <p className="text-[11px] text-[#A39584] tracking-wide">
            {text('Nikah, Sanding, Pra-perkahwinan, Photobooth & Filem Perkahwinan', 'Nikah, Sanding, Prewedding, Photobooth & Wedding Films')}
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative bg-[#F3EFE9] p-1 rounded-full border border-[#D6C7B5]/20 shadow-inner overflow-x-auto scrollbar-hide"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSelectedIndex(null);
              }}
              className={`relative flex-1 min-w-[82px] py-2.5 px-3 rounded-full text-[9px] font-black uppercase tracking-[0.18em] transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white shadow-sm text-[#4A443F]'
                  : 'text-[#A39584] hover:text-[#4A443F]'
              }`}
            >
              {tab.id === 'all' ? text('Semua', 'All') : tab.id === 'prewedding' ? text('Pra-perkahwinan', 'Prewedding') : tab.label}
              <span
                className={`ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[8px] font-black transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#4A443F] text-white'
                    : 'bg-[#D6C7B5]/30 text-[#A39584]'
                }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          ))}
        </motion.div>

        {/* Media Grid or Empty State */}
        {loadState === 'error' && (
          <div className="rounded-2xl border border-[#D6C7B5]/30 bg-white/70 p-4 text-center text-xs text-[#8B6F61]">
            <p role="alert">{text('Galeri tidak dapat dimuatkan.', 'The gallery could not be loaded.')}</p>
            <button type="button" className="min-h-11 px-4 underline" onClick={() => { setLoadState('loading'); setAttempt((value) => value + 1); }}>{t('tryAgain')}</button>
          </div>
        )}
        {loadState === 'loading' && <p role="status" className="text-center text-xs">{text('Sedang memuatkan galeri…', 'Loading gallery…')}</p>}
        {filteredItems.length === 0 ? (
          loadState === 'ready' && <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/70 backdrop-blur-md border border-[#D6C7B5]/20 rounded-[2rem] p-10 md:p-14 text-center shadow-sm space-y-4"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F3EFE9] flex items-center justify-center text-[#A39584]">
              {activeTab === 'video' ? (
                <Film size={22} />
              ) : activeTab === 'photobooth' ? (
                <Camera size={22} />
              ) : (
                <ImageIcon size={22} />
              )}
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xs font-black uppercase tracking-[0.25em] text-[#4A443F]">
                 {t('noMedia')}
              </h2>
              <p className="text-xs text-[#A39584] max-w-sm mx-auto leading-relaxed">
                 {text('Belum ada gambar atau video dalam kategori ini.', 'No photos or videos have been shared in this category yet.')}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 auto-rows-[130px] sm:auto-rows-[180px] lg:auto-rows-[210px] gap-2.5 sm:gap-3 md:gap-4">
            {filteredItems.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(idx * 0.04, 0.5) }}
                onClick={() => setSelectedIndex(idx)}
                 className={`relative rounded-[1.4rem] overflow-hidden bg-[#F3EFE9] border border-[#D6C7B5]/20 shadow-sm group text-left ${isFeatureTile(idx) ? 'row-span-2 col-span-2' : ''}`}
              >
                {isGalleryVideo(item) ? (
                  <>
                    {item.thumbnail ? (
                      <GalleryImage
                        src={item.thumbnail}
                        alt={item.title || 'Wedding video'}
                        watermark={{ compact: true, positionClass: 'bottom-4 right-4' }}
                         className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors duration-500 flex items-center justify-center">
                      <div className="w-11 h-11 rounded-full bg-white/90 text-[#4A443F] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play size={16} fill="currentColor" className="ml-0.5" />
                      </div>
                    </div>
                  </>
                ) : (
                  <GalleryImage
                    src={item.src}
                    alt={item.title || item.category}
                    loading="lazy"
                    watermark={{ compact: true, positionClass: 'bottom-4 right-4' }}
                     className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                )}

                {/* soft gradient + hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                {item.title && (
                  <span className="absolute bottom-2.5 left-3 right-3 text-white text-[10px] font-semibold tracking-wide truncate opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 drop-shadow">
                    {item.title}
                  </span>
                )}

                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[8px] font-black uppercase tracking-widest text-[#4A443F] group-hover:bg-white transition-colors">
                  {item.category}
                </span>
              </motion.button>
            ))}
          </motion.div>
        )}

        {/* Footer */}
        <div className="flex flex-col items-center pt-8 pb-4 space-y-2">
          <div className="flex items-center gap-4">
            <div className="h-[1px] w-8 bg-[#A39584]/20" />
            <span className="text-[7px] text-[#A39584]/60 uppercase tracking-[0.5em]">
              8.8.2026 © AIMI NAJWA &amp; ZULHILMI
            </span>
            <div className="h-[1px] w-8 bg-[#A39584]/20" />
          </div>
          {allItems.length > 0 && (
            <span className="text-[8px] uppercase tracking-[0.3em] text-[#A39584]/50">
              {text(`${allItems.length} kenangan dirakam`, `${allItems.length} ${allItems.length === 1 ? 'memory' : 'memories'} captured`)}
            </span>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-3 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:p-5"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[#A39584]">
                  {selectedItem.category}
                  {selectedItem.title ? ` · ${selectedItem.title}` : ''}
                </span>
                <div className="flex items-center gap-2">
                  {filteredItems.length > 1 && (
                    <span className="text-[9px] font-bold tracking-widest text-[#A39584]">
                      {selectedIndex! + 1} / {filteredItems.length}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={t('close')}
                    onClick={() => setSelectedIndex(null)}
                    className="p-2 rounded-full bg-[#F3EFE9] text-[#4A443F] hover:bg-[#E8DED1] transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="relative flex h-[58dvh] min-h-[18rem] w-full items-center justify-center overflow-hidden rounded-2xl bg-black/5 sm:h-[70dvh] sm:max-h-[75vh]">
                {isGalleryVideo(selectedItem) ? (
                  <GalleryVideo key={selectedItem.id} item={selectedItem} className="aspect-video max-h-[70vh] w-full bg-black object-contain" />
                ) : (
                  <GalleryImage
                    src={selectedItem.src}
                    key={selectedItem.id}
                    alt={selectedItem.title || text('Foto perkahwinan', 'Wedding photo')}
                    watermark
                    fitToFrame
                  />
                )}
              </div>

              {selectedItem.caption && (
                <p className="text-center text-xs font-serif italic text-[#4A443F] pt-1">
                  {selectedItem.caption}
                </p>
              )}

              {filteredItems.length > 1 && (
                <div className="flex justify-between pt-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#F3EFE9] text-[10px] font-black uppercase tracking-widest text-[#4A443F] hover:bg-[#E8DED1]"
                  >
                    <ChevronLeft size={14} /> {t('previous')}
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#F3EFE9] text-[10px] font-black uppercase tracking-widest text-[#4A443F] hover:bg-[#E8DED1]"
                  >
                    {t('next')} <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
