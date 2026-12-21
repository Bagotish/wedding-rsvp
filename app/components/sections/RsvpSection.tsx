'use client';

import type { FormEvent, RefObject } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { WeddingImage } from '../WeddingImage';
import { useLanguage } from '../LanguageProvider';

interface RsvpSectionProps {
  sectionRef: RefObject<HTMLDivElement | null>;
  onViewportEnter: () => void;
  onViewportLeave: () => void;
  subTabAction: 'rsvp' | 'live';
  onChangeSubTabAction: (tab: 'rsvp' | 'live') => void;
  isRsvpLocked: boolean;
  isLiveLocked: boolean;
  liveStartDate: Date;
  liveEndDate: Date;
  hasSubmittedRsvp: boolean;
  rsvpterimakasih: boolean;
  nama: string;
  randomMessage: string;
  randomMessageRSVP: string;
  attendance: string;
  onChangeAttendance: (val: string) => void;
  isAttendanceOpen: boolean;
  onToggleAttendanceOpen: () => void;
  paxCount: number;
  onChangePaxCount: (val: number) => void;
  loading: boolean;
  previewUrl: string | null;
  onFileSelect: (file: File) => void;
  onClearPreview: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>, type: 'rsvp' | 'live') => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
  onOpenCalendarModal: () => void;
}

export function RsvpSection({
  sectionRef,
  onViewportEnter,
  onViewportLeave,
  subTabAction,
  onChangeSubTabAction,
  isRsvpLocked,
  isLiveLocked,
  liveStartDate,
  liveEndDate,
  hasSubmittedRsvp,
  rsvpterimakasih,
  nama,
  randomMessage,
  randomMessageRSVP,
  attendance,
  onChangeAttendance,
  isAttendanceOpen,
  onToggleAttendanceOpen,
  paxCount,
  onChangePaxCount,
  loading,
  previewUrl,
  onFileSelect,
  onClearPreview,
  onSubmit,
  onShowToast,
  onOpenCalendarModal,
}: RsvpSectionProps) {
  const { text } = useLanguage();
  return (
    <motion.section
      ref={sectionRef}
      className="relative min-h-screen w-full flex flex-col items-center snap-start px-6 pt-24 pb-32 bg-[#FBF9F7] overflow-x-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ amount: 0.3 }}
      transition={{ duration: 0.8 }}
      onViewportEnter={onViewportEnter}
      onViewportLeave={onViewportLeave}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-10"
      >
        <div className="flex bg-[#F3EFE9] p-1 rounded-full border border-[#D6C7B5]/20 shadow-inner">
          <button
            onClick={() => {
              if (isRsvpLocked) {
                onShowToast(text('Maaf, RSVP telah ditutup.', 'Sorry, RSVP is now closed.'), 'error');
              } else {
                onChangeSubTabAction('rsvp');
                onClearPreview();
              }
            }}
            className={`flex-1 py-2.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
              isRsvpLocked
                ? 'text-[#A39584]/50'
                : subTabAction === 'rsvp'
                ? 'bg-white shadow-sm text-[#4A443F]'
                : 'text-[#A39584]'
            }`}
          >
            {isRsvpLocked && (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 opacity-60">
                <path
                  fillRule="evenodd"
                  d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3H5.25A2.25 2.25 0 003 12v9a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 21v-9a2.25 2.25 0 00-2.25-2.25h-1.5v-3A5.25 5.25 0 0012 1.5zm-3.75 8.25v-3a3.75 3.75 0 117.5 0v3H8.25z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            RSVP
          </button>

          <button
            onClick={() => {
              const now = new Date();
              if (now < liveStartDate) {
                onShowToast(text('Live Snap akan dibuka pada 08.08.2026.', 'Live Snap opens on 08.08.2026.'), 'error');
              } else if (now > liveEndDate) {
                onShowToast(text('Live Snap telah ditutup.', 'Live Snap is now closed.'), 'error');
              } else {
                onChangeSubTabAction('live');
                onClearPreview();
              }
            }}
            className={`flex-1 py-2.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
              isLiveLocked
                ? 'text-[#A39584]/50'
                : subTabAction === 'live'
                ? 'bg-white shadow-sm text-[#4A443F]'
                : 'text-[#A39584]'
            }`}
          >
            {isLiveLocked && (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 opacity-60">
                <path
                  fillRule="evenodd"
                  d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3H5.25A2.25 2.25 0 003 12v9a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 21v-9a2.25 2.25 0 00-2.25-2.25h-1.5v-3A5.25 5.25 0 0012 1.5zm-3.75 8.25v-3a3.75 3.75 0 117.5 0v3H8.25z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            Live Snap
          </button>
        </div>

        {subTabAction === 'rsvp' ? (
          hasSubmittedRsvp || isRsvpLocked || rsvpterimakasih ? (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="relative w-full max-w-[300px] mx-auto my-12"
            >
              <div className="bg-white/20 backdrop-blur-lg border border-white/40 shadow-[0_8px_32px_rgba(74,68,63,0.1)] rounded-[2.5rem] p-8 text-center">
                <div className="flex flex-col items-center justify-center space-y-6">
                  <div className="w-12 h-12 border border-[#D6C7B5] rounded-full flex items-center justify-center overflow-hidden">
                    <WeddingImage
                      src="/image/52.png"
                      alt="Icon"
                      className="w-full h-auto object-contain scale-125"
                    />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#4A443F]">
                      Terima Kasih{nama ? <><br />{nama}!</> : '!'}
                    </h3>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-[#4A443F]/80 leading-relaxed text-center whitespace-pre-line">
                      {isRsvpLocked ? randomMessageRSVP : randomMessage}
                    </p>
                  </div>

                  {!isRsvpLocked && (
                    <motion.a
                      onClick={onOpenCalendarModal}
                      target="_blank"
                      whileTap={{ scale: 0.95 }}
                      className="mt-2 w-full px-8 py-4 bg-[#4A443F] text-[#FCFAF7] rounded-full flex flex-col items-center justify-center shadow-xl transition-all duration-500"
                    >
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                        Save The Date
                      </span>
                      <span className="text-[8px] font-bold uppercase tracking-[0.3em] opacity-60 mt-1">
                        08.08.2026
                      </span>
                    </motion.a>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={(e) => onSubmit(e, 'rsvp')}
              className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500"
            >
              <div className="bg-white p-4 rounded-[2.5rem] shadow-[0_20px_50px_rgba(74,68,63,0.08)] border border-[#D6C7B5]/10">
                <div className="px-2 py-4 space-y-5">
                  <div className="space-y-2">
                    <input
                      name="name"
                        placeholder={text('NAMA', 'NAME')}
                      className="w-full bg-[#FBF9F7] px-5 py-4 rounded-xl text-[10px] font-bold outline-none focus:ring-1 focus:ring-[#D6C7B5] uppercase tracking-widest transition-all"
                    />
                  </div>

                  <div className="relative w-full space-y-2">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={onToggleAttendanceOpen}
                        className="w-full bg-[#FBF9F7] border border-[#D6C7B5]/10 px-6 py-4 rounded-2xl text-[10px] font-bold outline-none flex items-center justify-between uppercase tracking-widest transition-all"
                      >
                        <span className={attendance ? 'text-[#4A443F]' : 'text-[#D6C7B5]'}>
                          {attendance === 'Hadir'
                            ? 'Saya Akan Hadir'
                            : attendance === 'Tidak Hadir'
                            ? 'Tidak Dapat Hadir'
                            : 'Pilih Kehadiran'}
                        </span>
                        <motion.span
                          animate={{ rotate: isAttendanceOpen ? 180 : 0 }}
                          className="text-[8px] text-[#A39584]"
                        >
                          ▼
                        </motion.span>
                      </button>

                      <AnimatePresence>
                        {isAttendanceOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-xl border border-[#D6C7B5]/20 rounded-2xl shadow-xl overflow-hidden"
                          >
                            {['Hadir', 'Tidak Hadir'].map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  onChangeAttendance(opt);
                                  onToggleAttendanceOpen();
                                }}
                                className={`w-full px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-left transition-colors hover:bg-[#4A443F] hover:text-white ${
                                  attendance === opt
                                    ? 'bg-[#F9F7F4] text-[#4A443F]'
                                    : 'text-[#A39584]'
                                }`}
                              >
                                {opt === 'Hadir'
                                  ? 'Saya Akan Hadir'
                                  : 'Mohon Maaf, Tidak Dapat Hadir'}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <AnimatePresence>
                    {attendance === 'Hadir' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2 overflow-hidden"
                      >
                        <div className="flex items-center justify-between bg-[#FBF9F7] border border-[#D6C7B5]/10 px-4 py-3 rounded-2xl">
                          <button
                            type="button"
                            onClick={() => onChangePaxCount(Math.max(1, paxCount - 1))}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-[#4A443F] shadow-sm active:scale-90 transition-all"
                          >
                            —
                          </button>
                          <div className="flex flex-col items-center">
                            <span className="text-sm font-black text-[#4A443F]">{paxCount}</span>
                            <span className="text-[7px] font-bold uppercase tracking-widest text-[#D6C7B5]">
                              Orang
                            </span>
                            <input type="hidden" name="pax" value={paxCount} />
                          </div>
                          <button
                            type="button"
                            onClick={() => onChangePaxCount(paxCount + 1)}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#4A443F] text-white active:scale-90 transition-all shadow-md shadow-[#4A443F]/20"
                          >
                            +
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-2">
                    <textarea
                      name="message"
                      placeholder={text('UCAPAN', 'MESSAGE')}
                      className="w-full bg-[#FBF9F7] px-5 py-4 rounded-xl text-[10px] font-bold outline-none focus:ring-1 focus:ring-[#D6C7B5] uppercase tracking-widest transition-all h-28"
                    />
                  </div>

                  <button
                    disabled={loading}
                    className="w-full py-5 bg-[#4A443F] text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-[#4A443F]/10 active:scale-[0.98] transition-all disabled:opacity-50 mt-2"
                  >
                    {loading ? text('SEDANG DIHANTAR...', 'SENDING...') : text('HANTAR RSVP', 'SEND RSVP')}
                  </button>
                </div>
              </div>
            </form>
          )
        ) : isLiveLocked ? (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative w-full max-w-[300px] mx-auto my-12"
          >
            <div className="bg-white/20 backdrop-blur-lg border border-white/40 shadow-[0_8px_32px_rgba(74,68,63,0.1)] rounded-[2.5rem] p-8 text-center">
              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="w-12 h-12 border border-[#D6C7B5] rounded-full flex items-center justify-center">
                  <WeddingImage
                    src="/image/52.png"
                    alt="Main Invite"
                    className="w-full h-auto object-contain scale-130"
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#4A443F]">
                    Terima Kasih{nama ? <><br />{nama}!</> : '!'}
                  </h3>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#4A443F]/80 leading-relaxed text-center whitespace-pre-line">
                    {isLiveLocked ? randomMessageRSVP : randomMessage}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <form
            onSubmit={(e) => onSubmit(e, 'live')}
            className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500"
          >
            <div className="space-y-8 animate-in fade-in duration-700">
              <div className="bg-white p-4 rounded-[2.5rem] shadow-[0_20px_50px_rgba(74,68,63,0.08)] border border-[#D6C7B5]/10">
                <div className="relative aspect-square w-full bg-[#FBF9F7] rounded-[2rem] overflow-hidden group">
                  {previewUrl ? (
                    <Image src={previewUrl} alt="Live Capture" fill className="object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="w-16 h-16 border border-[#D6C7B5]/40 rounded-full flex items-center justify-center mb-4">
                        <div className="w-8 h-8 border-2 border-[#D6C7B5] rounded-lg relative">
                          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-1 bg-[#D6C7B5] rounded-full" />
                          <div className="absolute inset-1 border border-[#D6C7B5] rounded-full" />
                        </div>
                      </div>
                      <p className="text-[8px] font-black uppercase tracking-[0.4em] text-[#D6C7B5]">
                        {text('Tiada Gambar', 'No Photo')}
                      </p>
                    </div>
                  )}

                  {!previewUrl && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onFileSelect(f);
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      />
                    </div>
                  )}
                </div>

                <div className="mt-6 px-2 pb-2 space-y-4">
                  {!previewUrl ? (
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onFileSelect(f);
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      />
                      <button
                        type="button"
                        className="w-full py-4 bg-[#4A443F] text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg"
                      >
                        {text('Ambil Gambar Live', 'Take Live Photo')}
                      </button>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="space-y-3">
                        <input
                          name="name"
                          placeholder={text('NAMA', 'NAME')}
                          className="w-full bg-[#FBF9F7] px-5 py-4 rounded-xl text-[10px] font-bold outline-none focus:ring-1 focus:ring-[#D6C7B5] uppercase tracking-widest transition-all"
                        />
                        <input
                          name="message"
                          placeholder={text('CAPTION', 'CAPTION')}
                          className="w-full bg-[#FBF9F7] px-5 py-4 rounded-xl text-[10px] font-bold outline-none focus:ring-1 focus:ring-[#D6C7B5] uppercase tracking-widest transition-all"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={onClearPreview}
                          className="flex-1 py-4 text-[8px] font-black uppercase tracking-widest text-[#A39584]"
                        >
                          {text('Padam', 'Remove')}
                        </button>
                        <button
                          disabled={loading}
                          className="flex-[2.5] py-4 bg-[#4A443F] text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all"
                        >
                          {loading ? text('Hantar...', 'Sending...') : text('Kongsi Memori', 'Share Memory')}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </motion.section>
  );
}
