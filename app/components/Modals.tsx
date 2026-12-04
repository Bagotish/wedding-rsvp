'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { GuestEntry } from '../types/wedding';
import { GalleryImage } from './GalleryImage';

interface ModalsProps {
  selectedItem: GuestEntry | null;
  onCloseItem: () => void;
  selectedWish: { id: number | string; created_at?: string; message?: string; name?: string } | null;
  onCloseWish: () => void;
  isNavModalOpen: boolean;
  onCloseNavModal: () => void;
  onSelectLocation: (type: 'google' | 'waze') => void;
  isWhatsappModalOpen: boolean;
  onCloseWhatsappModal: () => void;
  isCallModalOpen: boolean;
  onCloseCallModal: () => void;
  showCalendarModal: boolean;
  onCloseCalendarModal: () => void;
  onAddToCalendar: (type: 'google' | 'apple') => void;
  selectedImage: string | null;
  onCloseImage: () => void;
}

const WHATSAPP_CONTACTS = [
  { name: 'Abd Raof', roleLines: ['Bapa Pengantin', 'Perempuan'], phone: '+60104071970' },
  { name: 'Abdul Latiff', roleLines: ['Bapa Pengantin', 'Lelaki'], phone: '+60172671343' },
  { name: 'Aizat Ikmal', roleLines: ['Abang Pengantin', 'Perempuan'], phone: '+601137139869' },
  { name: 'Ahmad Tarmidzi', roleLines: ['Abang Pengantin', 'Lelaki'], phone: '+60127527587' },
  { name: 'Ainul Sufiah', roleLines: ['Adik Pengantin', 'Perempuan'], phone: '+601154110765' },
];

const CALL_CONTACTS = [
  { name: 'Abd Raof', roleLines: ['Bapa Pengantin', 'Perempuan'], phone: '+60104071970' },
  { name: 'Abdul Latiff', roleLines: ['Bapa Pengantin', 'Lelaki'], phone: '+60172671343' },
  { name: 'Aizat Ikmal', roleLines: ['Abang Pengantin', 'Perempuan'], phone: '+60163799397' },
  { name: 'Ahmad Tarmidzi', roleLines: ['Abang Pengantin', 'Lelaki'], phone: '+60127527587' },
  { name: 'Ainul Sufiah', roleLines: ['Adik Pengantin', 'Perempuan'], phone: '+601154110765' },
];

export function Modals({
  selectedItem,
  onCloseItem,
  selectedWish,
  onCloseWish,
  isNavModalOpen,
  onCloseNavModal,
  onSelectLocation,
  isWhatsappModalOpen,
  onCloseWhatsappModal,
  isCallModalOpen,
  onCloseCallModal,
  showCalendarModal,
  onCloseCalendarModal,
  onAddToCalendar,
  selectedImage,
  onCloseImage,
}: ModalsProps) {
  return (
    <>
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto"
            onClick={onCloseItem}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, rotate: -2 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white p-4 pb-8 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-[#F3EFE9] w-full max-w-xs relative my-auto"
            >
              <div className="relative bg-[#F3EFE9] overflow-hidden shadow-inner border border-black/5 rounded-sm">
                {selectedItem.image_url && (
                  <GalleryImage
                    src={selectedItem.image_url}
                    alt="Polaroid"
                    watermark={{ compact: true }}
                    className="w-full h-auto block object-contain"
                  />
                )}
                <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
              </div>

              <div className="pt-6 pb-2 px-2 text-center flex flex-col items-center">
                <p className="text-[13px] font-serif italic text-[#3d3834] leading-[1.6] mb-4 px-2 max-h-[80px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#D6C7B5]">
                  {selectedItem.message || '-'}
                </p>

                <div className="flex items-center gap-3 w-24 mb-4 opacity-30">
                  <div className="h-[0.5px] flex-grow bg-[#D6C7B5]" />
                  <div className="w-1 h-1 rounded-full bg-[#D6C7B5]" />
                  <div className="h-[0.5px] flex-grow bg-[#D6C7B5]" />
                </div>

                <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-[#4A443F] mb-1">
                  {selectedItem.name}
                </h4>

                <p className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#A39584]/70">
                  {new Date(selectedItem.created_at ?? Date.now()).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedWish && (
        <div
          onClick={onCloseWish}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/40 backdrop-blur-sm transition-all duration-500"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[280px] p-8 bg-white/60 backdrop-blur-3xl border border-white/100 rounded-[40px] shadow-[0_30px_60px_rgba(74,68,63,0.15)] text-center flex flex-col items-center"
          >
            <div className="mb-8">
              <span className="text-[10px] font-black text-[#A39584] uppercase tracking-[0.2em]">
                {new Date(selectedWish.created_at ?? Date.now()).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>

            <div className="w-full max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              <p className="text-[15px] text-[#4A443F] leading-relaxed font-serif italic break-words">
                {selectedWish.message || '-'}
              </p>
            </div>

            <div className="w-10 h-[1px] bg-[#A39584]/30 my-8" />

            <div className="flex flex-col items-center">
              <span className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#A39584] mb-2">
                Sender
              </span>
              <h4 className="text-[14px] font-black text-[#4A443F] uppercase tracking-[0.15em]">
                {selectedWish.name}
              </h4>
            </div>
          </motion.div>
        </div>
      )}

      {isNavModalOpen && (
        <div
          onClick={onCloseNavModal}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/40 backdrop-blur-sm transition-all duration-500"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[280px] p-8 bg-white/20 backdrop-blur-3xl border border-white/40 rounded-[40px] shadow-[0_20px_50px_rgba(214,199,181,0.15)]"
          >
            <h3 className="text-[#A39584] text-[10px] font-black uppercase tracking-[0.2em] mb-8 text-center">
              Pilih Navigasi
            </h3>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => onSelectLocation('google')}
                className="w-full px-8 py-3.5 bg-[#4A443F] text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all duration-500"
              >
                Google Maps
              </button>

              <button
                onClick={() => onSelectLocation('waze')}
                className="w-full px-8 py-3.5 bg-[#4A443F] text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all duration-500"
              >
                Waze
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {isWhatsappModalOpen && (
        <div
          onClick={onCloseWhatsappModal}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/40 backdrop-blur-sm transition-all duration-500"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[320px] p-6 bg-white/60 backdrop-blur-3xl border border-white/40 rounded-[40px] shadow-[0_30px_60px_rgba(74,68,63,0.15)]"
          >
            <h3 className="text-[#A39584] text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-center">
              Hubungi Whatsapp
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {WHATSAPP_CONTACTS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => window.open(`https://wa.me/${c.phone}`, '_blank')}
                  className="flex flex-col items-center justify-center p-4 bg-[#4A443F] text-white rounded-[1.8rem] shadow-lg active:scale-95 transition-all duration-500"
                >
                  <span className="text-[9px] font-black uppercase tracking-wider mb-1">
                    {c.name}
                  </span>
                  <span className="text-[6px] font-medium uppercase tracking-tight text-white/50 text-center leading-tight">
                    {c.roleLines[0]}
                    <br />
                    {c.roleLines[1]}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {isCallModalOpen && (
        <div
          onClick={onCloseCallModal}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/40 backdrop-blur-sm transition-all duration-500"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[320px] p-6 bg-white/60 backdrop-blur-3xl border border-white/40 rounded-[40px] shadow-[0_30px_60px_rgba(74,68,63,0.15)]"
          >
            <h3 className="text-[#A39584] text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-center">
              Hubungi Telefon
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {CALL_CONTACTS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => (window.location.href = `tel:${c.phone}`)}
                  className="flex flex-col items-center justify-center p-4 bg-[#4A443F] text-white rounded-[1.8rem] shadow-lg active:scale-95 transition-all duration-500"
                >
                  <span className="text-[9px] font-black uppercase tracking-wider mb-1">
                    {c.name}
                  </span>
                  <span className="text-[6px] font-medium uppercase tracking-tight text-white/50 text-center leading-tight">
                    {c.roleLines[0]}
                    <br />
                    {c.roleLines[1]}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {showCalendarModal && (
        <div
          onClick={onCloseCalendarModal}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/40 backdrop-blur-sm transition-all duration-500 animate-in fade-in"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[280px] p-8 bg-white/20 backdrop-blur-3xl border border-white/60 rounded-[40px] shadow-[0_20px_50px_rgba(214,199,181,0.15)]"
          >
            <h3 className="text-[#A39584] text-[10px] font-black uppercase tracking-[0.2em] mb-8 text-center">
              Save The Date
            </h3>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => onAddToCalendar('google')}
                className="w-full px-8 py-3.5 bg-[#4A443F] text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all duration-500"
              >
                Google Calendar
              </button>

              <button
                onClick={() => onAddToCalendar('apple')}
                className="w-full px-8 py-3.5 bg-[#4A443F] text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all duration-500"
              >
                Apple / Outlook
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/40 backdrop-blur-sm transition-all duration-500"
          onClick={onCloseImage}
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative grid h-[75dvh] w-[min(90vw,52rem)] place-items-center rounded-lg"
          >
            <GalleryImage
              src={selectedImage}
              alt="Preview"
              watermark={{ positionClass: 'bottom-3 right-3' }}
              className="block max-h-full max-w-full rounded-lg object-contain"
            />
          </motion.div>
        </div>
      )}
    </>
  );
}
