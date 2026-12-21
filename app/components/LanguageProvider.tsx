'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'ms' | 'en';

const translations = {
  ms: {
    malay: 'Bahasa Melayu', english: 'English', enter: 'Masuk ke Jemputan',
    videoUnavailable: 'Video tidak dapat dimainkan.', tryAgain: 'Cuba lagi',
    tryDrive: 'Cuba pemain Drive', openDrive: 'Buka di Google Drive',
    imageUnavailable: 'Gambar tidak dapat dimuatkan', mediaUnavailable: 'Media tidak tersedia',
    back: 'Kembali', close: 'Tutup', invite: 'Jemputan', info: 'Info',
    calendarLocation: 'Kalendar & Lokasi', rsvp: 'RSVP', contact: 'Hubungi', wishes: 'Ucapan',
    photobooth: 'Photobooth', weddingFilms: 'Video Perkahwinan', fullFilm: 'Filem Penuh', teaser: 'Teaser',
    previous: 'Sebelum', next: 'Seterusnya', noMedia: 'Tiada media lagi', memories: 'kenangan dirakam',
    rsvpClosed: 'Maaf, RSVP telah ditutup.', completeForm: 'SILA LENGKAPKAN', sent: 'Terima kasih! Maklumat RSVP anda telah diterima.',
    technicalError: 'Ada masalah teknikal. Sila cuba lagi.',
  },
  en: {
    malay: 'Bahasa Melayu', english: 'English', enter: 'Enter Invitation',
    videoUnavailable: 'Video playback could not start.', tryAgain: 'Try again',
    tryDrive: 'Try Drive player', openDrive: 'Open in Google Drive',
    imageUnavailable: 'Image could not be loaded', mediaUnavailable: 'Media unavailable',
    back: 'Back', close: 'Close', invite: 'Invite', info: 'Info',
    calendarLocation: 'Calendar & Location', rsvp: 'RSVP', contact: 'Contact', wishes: 'Wishes',
    photobooth: 'Photobooth', weddingFilms: 'Wedding Films', fullFilm: 'Full Film', teaser: 'Teaser',
    previous: 'Previous', next: 'Next', noMedia: 'No media yet', memories: 'memories captured',
    rsvpClosed: 'Sorry, RSVP is now closed.', completeForm: 'PLEASE COMPLETE THE FORM', sent: 'Thank you! Your RSVP has been received.',
    technicalError: 'Something went wrong. Please try again.',
  },
} as const;

type TranslationKey = keyof typeof translations.en;
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: (key: TranslationKey) => string; text: (ms: string, en: string) => string };

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readLanguage(): Language {
  try { return window.localStorage.getItem('wedding-language') === 'ms' ? 'ms' : 'en'; }
  catch { return 'en'; }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const sync = () => setLanguageState(readLanguage());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('wedding-language-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('wedding-language-change', sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage: (next: Language) => {
      try {
        window.localStorage.setItem('wedding-language', next);
        setLanguageState(next);
        window.dispatchEvent(new Event('wedding-language-change'));
      } catch { /* Selection still works when storage is available. */ }
    },
    t: (key: TranslationKey) => translations[language][key],
    text: (ms: string, en: string) => language === 'ms' ? ms : en,
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}

export function thankYouMessage(kind: 'general' | 'rsvp', index: number, language: Language) {
  const messages = {
    general: [
      ['Terima kasih atas ucapan yang indah!', 'Thank you for your lovely wishes!'],
      ['Semoga kasih dan doa anda dibalas dengan kebahagiaan.', 'May your kindness and prayers return to you as happiness.'],
      ['Setiap ucapan anda amat kami hargai.', 'We truly appreciate every message.'],
    ],
    rsvp: [
      ['Terima kasih kerana berkongsi kegembiraan bersama kami!', 'Thank you for sharing in our joy!'],
      ['Kehadiran anda akan menceriakan hari istimewa kami.', 'Having you with us will make our special day even brighter.'],
      ['Kami tidak sabar untuk meraikannya bersama anda!', 'We cannot wait to celebrate with you!'],
    ],
  } as const;
  const choices = messages[kind];
  return choices[((index % choices.length) + choices.length) % choices.length][language === 'ms' ? 0 : 1];
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { language, setLanguage, t, text } = useLanguage();
  return (
    <div role="group" aria-label={text('Bahasa', 'Language')} className={`inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#D6C7B5]/40 bg-white/85 p-0.5 text-[11px] font-semibold shadow-sm backdrop-blur ${className}`}>
      {(['ms', 'en'] as const).map((option) => (
        <button key={option} type="button" lang={option} aria-label={option === 'ms' ? t('malay') : t('english')} onClick={() => setLanguage(option)} aria-pressed={language === option}
          className={`min-h-9 min-w-9 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 ${language === option ? 'bg-[#4A443F] text-white' : 'text-[#4A443F]'}`}>
          {option === 'ms' ? 'BM' : 'EN'}
        </button>
      ))}
    </div>
  );
}
