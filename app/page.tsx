'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import JooxPlayer from './joox';
import { supabase } from './lib/supabase';
import type { GuestEntry, SnackbarState, TabId } from './types/wedding';
import { CoverSplash } from './components/CoverSplash';
import { BottomNav } from './components/BottomNav';
import { Modals } from './components/Modals';
import { Preloader } from './components/Preloader';
import { Snackbar } from './components/Snackbar';
import {
  DoorSection,
  HeroSection,
  ParentsSection,
  RegardsSection,
  SofaSection,
} from './components/sections/InfoSections';
import { CalendarLocationSection } from './components/sections/CalendarLocationSection';
import { RsvpSection } from './components/sections/RsvpSection';
import { ContactSection } from './components/sections/ContactSection';
import { WishesMomentsSection, type RollsSubTab } from './components/sections/WishesMomentsSection';
import { isGalleryVideo, type GalleryMediaItem } from './data/postWeddingGallery';

const THANK_YOU_MESSAGES = [
  'Tika tirai disingkap, kehadiran anda menjadi saksi cinta ini. Terima kasih kerana sudi menjadi sebahagian daripada kanvas memori Kami.',
  'Kehadiran anda melengkapkan hari bahagia ini. Terima kasih kerana sudi meraikan cinta Kami dengan doa dan restu yang tidak ternilai.',
  'Setiap langkah yang anda atur untuk ke sini adalah hadiah yang paling indah. Terima kasih kerana sudi berkongsi rasa bahagia ini bersama Kami.',
  'Jauh atau dekat langkah diatur, terima kasih kerana sudi hadir. Kehadiran kalian adalah penyempurna hari bahagia buat Kami Berdua.',
  'Kami dengan rendah hati ingin mengucapkan ribuan terima kasih atas kehadiran anda. Semoga ikatan ini diberkati, seperti doa kalian buat kami.',
  'Terima kasih kerana sudi meluangkan masa, meraikan cinta, dan berkongsi memori. Kehadiran anda amat bermakna buat Kami.',
  'Bukan sekadar tetamu, anda adalah sebahagian daripada cerita Kami. Terima kasih kerana sudi hadir dan mendoakan kebahagiaan ini.',
  'Pucuk pauh delima batu,\nTempat hinggap si rama-rama,\nDoa yang baik kami restu,\nTerima kasih hadir bersama.',
  'Kalau ada sumur di ladang,\nBoleh kita menumpang mandi,\nTerima kasih sudi bertandang,\nMenyerikan majlis bahagia Aimi dan Zulhilmi.',
  'Layang-layang terbang ke awan,\nPutus tali jatuh ke bumi,\nTerima kasih atas kehadiran,\nSudi meraikan hari bahagia Aimi dan Zulhilmi.',
  'Perjalanan ini tidak menjanjikan jalan yang sentiasa rata, namun ia menjanjikan bahu yang sentiasa ada untuk bersandar.',
];

const THANK_YOU_MESSAGES_POST_EVENT = [
  'Majlis telah melabuhkan tirai, namun kenangan tetap abadi. Terima kasih kerana sudi mengingati tarikh anniversary kami, 08.08.2026.',
  'Indah sungguh memori 08.08.2026. Terima kasih kerana menjadi sebahagian daripada perjalanan cinta kami.',
  'Majlis telah melabuhkan tirai. Terima kasih kerana terus mendoakan kebahagiaan kami.',
  'Jauh perjalanan, manis memori. Terima kasih kerana hadir dan mendoakan ikatan ini sentiasa dalam rahmat-Nya.',
  'Kami pulang dengan seribu kenangan, membawa doa-doa indah daripada kalian. Terima kasih atas segalanya.',
  'Satu hati, seribu memori.',
];

const PAGE_SIZE = 10;

export default function WeddingApp() {
  const [activeTab, setActiveTab] = useState<TabId>('info');
  const [subTabAction, setSubTabAction] = useState<'rsvp' | 'live'>('rsvp');
  const [subTabRolls, setSubTabRolls] = useState<RollsSubTab>('wishes');
  const [isCoverOpen, setIsCoverOpen] = useState(true);
  const [data, setData] = useState<GuestEntry[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [selectedItem, setSelectedItem] = useState<GuestEntry | null>(null);
  const [isManualScroll, setIsManualScroll] = useState(false);
  const [attendance, setAttendance] = useState<string>('Hadir');
  const [paxCount, setPaxCount] = useState<number>(1);
  const [selectedWish, setSelectedWish] = useState<GuestEntry | null>(null);
  const [isAttendanceOpen, setIsAttendanceOpen] = useState(false);
  const [nama, setNama] = useState('');
  const [isNavModalOpen, setIsNavModalOpen] = useState(false);
  const [isWhatsappModalOpen, setIsWhatsappModalOpen] = useState(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedGalleryMedia, setSelectedGalleryMedia] = useState<GalleryMediaItem | null>(null);
  const [weddingFilmPlaying, setWeddingFilmPlaying] = useState(false);
  const [musicControlHost, setMusicControlHost] = useState<HTMLDivElement | null>(null);
  const [hasSubmittedRsvp, setHasSubmittedRsvp] = useState(false);
  const [randomMessage, setRandomMessage] = useState(THANK_YOU_MESSAGES[0]);
  const [randomMessageRSVP, setRandomMessageRSVP] = useState(THANK_YOU_MESSAGES[0]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isPreloading, setIsPreloading] = useState(true);
  const [isRsvpVisible, setIsRsvpVisible] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    show: false,
    message: '',
    type: 'success',
  });

  const jooxRef = useRef<import('./joox').JooxPlayerHandle | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const observerTarget = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const interactionTimeoutRef = useRef<number | null>(null);

  const infoRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const rsvpRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const wishesRef = useRef<HTMLDivElement>(null);

  const sectionRefs = {
    info: infoRef,
    calendar: calendarRef,
    rsvp: rsvpRef,
    contact: contactRef,
    wishes: wishesRef,
  };

  const now = new Date();
  const targetDate = new Date('2026-08-08T00:00:00');
  const isLocked = now < targetDate;
  const rsvpDeadline = new Date('2026-08-10T23:59:59');
  const isRsvpLocked = now > rsvpDeadline;
  const liveStartDate = new Date('2026-08-08T00:00:00');
  const liveEndDate = new Date('2026-08-08T23:59:59');
  const isLiveLocked = now < liveStartDate || now > liveEndDate;
  const rsvpterimakasih = now >= new Date('2026-08-08T00:00:00');

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setSnackbar({ show: true, message: msg, type });
    toastTimerRef.current = window.setTimeout(() => {
      setSnackbar((prev) => ({ ...prev, show: false }));
      toastTimerRef.current = null;
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScroll) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-section');
            if (id) setActiveTab(id as TabId);
          }
        });
      },
      { root: container, threshold: 0.6 }
    );

    Object.entries(sectionRefs).forEach(([key, ref]) => {
      if (ref.current) {
        ref.current.setAttribute('data-section', key);
        observer.observe(ref.current);
      }
    });

    return () => observer.disconnect();
  }, [isManualScroll]);

  const scrollToSection = useCallback((key: keyof typeof sectionRefs) => {
    setIsManualScroll(true);
    sectionRefs[key].current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => setIsManualScroll(false), 800);
  }, []);

  const handleRestart = () => {
    setIsPreloading(true);
    setIsCoverOpen(true);
    setActiveTab('info');
    setPreviewUrl(null);
    setCapturedFile(null);
    setSelectedItem(null);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    setTimeout(() => setIsPreloading(false), 4000);
  };

  const handleLocation = (type: 'google' | 'waze') => {
    const address = 'Puteri Palmera Glass Hall, Alor Setar, Kedah, Malaysia';
    const encodedAddress = encodeURIComponent(address);
    const url =
      type === 'google'
        ? `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`
        : `https://waze.com/ul?q=${encodedAddress}&navigate=yes`;
    window.open(url, '_blank');
  };

  const addToCalendar = (type: 'google' | 'apple') => {
    const event = {
      title: 'Majlis Perkahwinan Aimi & Zulhilmi',
      description:
        'Setiap detik yang berlalu terasa lebih indah apabila kita menantinya bersama. Di bawah langit yang sama, kami ingin membina sebuah mahligai impian. Sudilah kiranya hadir, untuk berkongsi tawa dan merestui langkah kami dalam perjalanan yang baru bermula ini.',
      location: 'Puteri Palmera Glass Hall, Alor Setar, Kedah, Malaysia',
      startTime: '2026-08-08T11:00:00',
      endTime: '2026-08-08T16:00:00',
    };

    if (type === 'google') {
      const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
        event.title
      )}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(
        event.location
      )}&dates=${event.startTime.replace(/[-:]/g, '')}/${event.endTime.replace(/[-:]/g, '')}`;
      window.open(url, '_blank');
    } else {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${event.description}`,
        `LOCATION:${event.location}`,
        `DTSTART:${event.startTime.replace(/[-:]/g, '')}`,
        `DTEND:${event.endTime.replace(/[-:]/g, '')}`,
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', 'majlis_perkahwinan.ics');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  useEffect(() => {
    if (!navRef.current) return;
    const activeElement = navRef.current.querySelector(`[data-tab="${activeTab}"]`);
    if (activeElement) {
      activeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeTab]);

  useEffect(() => {
    if (localStorage.getItem('rsvp_submitted') === 'true') setHasSubmittedRsvp(true);
    setRandomMessage(THANK_YOU_MESSAGES[Math.floor(Math.random() * THANK_YOU_MESSAGES.length)]);
    setRandomMessageRSVP(
      THANK_YOU_MESSAGES_POST_EVENT[Math.floor(Math.random() * THANK_YOU_MESSAGES_POST_EVENT.length)]
    );
    const storedName = localStorage.getItem('rsvp_sender') || '';
    if (storedName) setNama(storedName);
  }, []);

  const fetchData = async (reset = false) => {
    if (loading || subTabRolls === 'gallery') return;
    setLoading(true);

    const from = reset ? 0 : page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const typeFilter = subTabRolls === 'wishes' ? 'rsvp' : 'live';

    try {
      let query = supabase
        .from('guests')
        .select('*')
        .eq('type', typeFilter)
        .order('created_at', { ascending: false });

      if (typeFilter === 'rsvp') {
        query = query.not('message', 'is', null).neq('message', '');
      }

      const { data: results, error } =
        typeFilter === 'live' ? await query : await query.range(from, to);

      if (error) {
        console.error('fetchData error', error);
        setHasMore(false);
        return;
      }

      if (results) {
        setData((prev) => {
          const combined =
            reset || typeFilter === 'live' ? results : [...prev, ...results];
          return Array.from(new Map(combined.map((item) => [item.id, item])).values());
        });
        setHasMore(typeFilter === 'live' ? false : results.length === PAGE_SIZE);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('fetchData unexpected error', err);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (subTabRolls === 'gallery') return;
    setPage(0);
    setData([]);
    fetchData(true);
  }, [subTabRolls]);

  useEffect(() => {
    if (page > 0) fetchData(false);
  }, [page]);

  useEffect(() => {
    const target = observerTarget.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (
            entry.isIntersecting &&
            hasMore &&
            !loading &&
            subTabRolls === 'wishes'
          ) {
            setPage((prev) => prev + 1);
          }
        });
      },
      { threshold: 0.1, rootMargin: '300px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loading, subTabRolls]);

  useEffect(() => {
    const timer = setTimeout(() => setIsPreloading(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const stopAutoScroll = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startAutoScroll = () => {
    stopAutoScroll();
    timerRef.current = window.setInterval(() => {
      if (scrollContainerRef.current) {
        const { scrollTop, clientHeight, scrollHeight } = scrollContainerRef.current;
        let nextScroll = scrollTop + clientHeight;
        if (nextScroll >= scrollHeight - 10) nextScroll = 0;
        scrollContainerRef.current.scrollTo({ top: nextScroll, behavior: 'smooth' });
      }
    }, 5000);
  };

  const isAnyModalOpen =
    selectedImage ||
    isCoverOpen ||
    isNavModalOpen ||
    selectedWish ||
    isWhatsappModalOpen ||
    selectedItem ||
    showCalendarModal ||
    isCallModalOpen ||
    selectedGalleryMedia;

  const shouldStopAutoScroll = Boolean(isAnyModalOpen || isRsvpVisible);

  const handleUserInteraction = () => {
    if (shouldStopAutoScroll) return;
    stopAutoScroll();
    if (interactionTimeoutRef.current !== null) {
      window.clearTimeout(interactionTimeoutRef.current);
    }
    interactionTimeoutRef.current = window.setTimeout(() => {
      if (!shouldStopAutoScroll) startAutoScroll();
    }, 5000);
  };

  useEffect(() => {
    if (shouldStopAutoScroll) {
      stopAutoScroll();
      if (interactionTimeoutRef.current) {
        window.clearTimeout(interactionTimeoutRef.current);
      }
    } else {
      startAutoScroll();
    }
    return () => stopAutoScroll();
  }, [shouldStopAutoScroll]);

  useEffect(() => {
    const el = rsvpRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsRsvpVisible(entry.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.unobserve(el);
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('tab') === 'rsvp') {
      scrollToSection('rsvp');
      if (now >= liveStartDate) {
        setSubTabAction('live');
      }
    }
  }, [scrollToSection]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, type: 'rsvp' | 'live') => {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = formData.get('name');

    if (!name) {
      showToast('SILA LENGKAPKAN', 'error');
      setLoading(false);
      return;
    }
    setNama(name as string);

    try {
      let imageUrl = '';

      if (capturedFile) {
        let fileToUpload = capturedFile;
        try {
          fileToUpload = await imageCompression(capturedFile, {
            maxSizeMB: 0.5,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
          });
        } catch (error) {
          console.warn('Image compression failed, uploading original file instead.', error);
        }

        const cloudData = new FormData();
        cloudData.append('file', fileToUpload);
        cloudData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!);

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          { method: 'POST', body: cloudData }
        );
        if (!res.ok) throw new Error('Cloudinary upload failed');
        const fileData = await res.json();
        imageUrl = fileData.secure_url;
      }

      const payload =
        type === 'rsvp'
          ? {
              name: formData.get('name'),
              attendance: formData.get('attendance') || 'Hadir',
              message: formData.get('message'),
              image_url: imageUrl,
              type,
              is_visible: true,
              pax: paxCount,
            }
          : {
              name: formData.get('name'),
              message: formData.get('message'),
              image_url: imageUrl,
              type,
              is_visible: true,
            };

      const { data: insertedRows, error } = await supabase.from('guests').insert([payload]).select();
      if (error) throw error;

      showToast('BERJAYA DIHANTAR');

      if (type === 'rsvp') {
        localStorage.setItem('rsvp_submitted', 'true');
        localStorage.setItem('rsvp_sender', name as string);
        setHasSubmittedRsvp(true);
        if (subTabRolls === 'wishes' && insertedRows?.[0]) {
          setData((prev) => [insertedRows[0], ...prev]);
          setHasMore(true);
        }
      } else {
        localStorage.setItem('live_submitted', 'true');
        if (subTabRolls === 'moments' && insertedRows?.[0]) {
          setData((prev) => [insertedRows[0], ...prev]);
          setHasMore(false);
        }
      }

      form.reset();
      setAttendance('');
      setPreviewUrl(null);
      setCapturedFile(null);
      setSubTabRolls(type === 'rsvp' ? 'wishes' : 'moments');
    } catch (err) {
      console.error(err);
      alert('Ops! Ada masalah teknikal. Sila cuba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFAF7] text-[#4A443F] font-sans overflow-x-hidden selection:bg-[#E8DED1]">
      <CoverSplash
        isCoverOpen={isCoverOpen}
        onEnter={async () => {
          await jooxRef.current?.playAudio();
          setIsCoverOpen(false);
        }}
      />

      <main
        onPointerDown={handleUserInteraction}
        onWheel={handleUserInteraction}
        className="max-w-md mx-auto min-h-screen flex flex-col px-8 pt-16 pb-40"
      >
        <div
          ref={scrollContainerRef}
          className="fixed inset-0 w-full h-full overflow-y-auto no-scrollbar snap-y snap-mandatory bg-[#FCFAF7] z-40 pb-20"
        >
          <HeroSection sectionRef={sectionRefs.info} />
          <DoorSection />
          <SofaSection onSelectImage={setSelectedImage} />
          <ParentsSection onSelectImage={setSelectedImage} />
          <CalendarLocationSection
            sectionRef={sectionRefs.calendar}
            onOpenCalendar={() => setShowCalendarModal(true)}
            onOpenLocation={() => setIsNavModalOpen(true)}
          />
          <RsvpSection
            sectionRef={sectionRefs.rsvp}
            onViewportEnter={() => setIsRsvpVisible(true)}
            onViewportLeave={() => setIsRsvpVisible(false)}
            subTabAction={subTabAction}
            onChangeSubTabAction={setSubTabAction}
            isRsvpLocked={isRsvpLocked}
            isLiveLocked={isLiveLocked}
            liveStartDate={liveStartDate}
            liveEndDate={liveEndDate}
            hasSubmittedRsvp={hasSubmittedRsvp}
            rsvpterimakasih={rsvpterimakasih}
            nama={nama}
            randomMessage={randomMessage}
            randomMessageRSVP={randomMessageRSVP}
            attendance={attendance}
            onChangeAttendance={setAttendance}
            isAttendanceOpen={isAttendanceOpen}
            onToggleAttendanceOpen={() => setIsAttendanceOpen((prev) => !prev)}
            paxCount={paxCount}
            onChangePaxCount={setPaxCount}
            loading={loading}
            previewUrl={previewUrl}
            onFileSelect={(file) => {
              setPreviewUrl(URL.createObjectURL(file));
              setCapturedFile(file);
            }}
            onClearPreview={() => {
              setPreviewUrl(null);
              setCapturedFile(null);
            }}
            onSubmit={handleSubmit}
            onShowToast={showToast}
            onOpenCalendarModal={() => setShowCalendarModal(true)}
          />
          <ContactSection
            sectionRef={sectionRefs.contact}
            onOpenWhatsapp={() => setIsWhatsappModalOpen(true)}
            onOpenCall={() => setIsCallModalOpen(true)}
          />
          <RegardsSection sectionRef={sectionRefs.wishes} onSelectImage={setSelectedImage} />
          <WishesMomentsSection
            subTabRolls={subTabRolls}
            onChangeSubTabRolls={setSubTabRolls}
            isLocked={isLocked}
            loading={loading}
            data={data}
            hasMore={hasMore}
            observerTarget={observerTarget}
            onSelectWish={setSelectedWish}
            onSelectMoment={setSelectedItem}
            onShowToast={showToast}
            selectedGalleryMedia={selectedGalleryMedia}
             onSelectGalleryMedia={setSelectedGalleryMedia}
             onWeddingAlbumChange={(open) => jooxRef.current?.setWeddingAlbumOpen(open)}
             onPhotoboothAlbumChange={(open) => jooxRef.current?.setPhotoboothAlbumOpen(open)}
             onWeddingFilmPlaybackChange={setWeddingFilmPlaying}
             musicControlRef={setMusicControlHost}
          />
        </div>

        <BottomNav
          visible={!isAnyModalOpen}
          navRef={navRef}
          activeTab={activeTab}
          onRestart={handleRestart}
          onSelectTab={scrollToSection}
        />
      </main>

      <Modals
        selectedItem={selectedItem}
        onCloseItem={() => setSelectedItem(null)}
        selectedWish={selectedWish}
        onCloseWish={() => setSelectedWish(null)}
        isNavModalOpen={isNavModalOpen}
        onCloseNavModal={() => setIsNavModalOpen(false)}
        onSelectLocation={handleLocation}
        isWhatsappModalOpen={isWhatsappModalOpen}
        onCloseWhatsappModal={() => setIsWhatsappModalOpen(false)}
        isCallModalOpen={isCallModalOpen}
        onCloseCallModal={() => setIsCallModalOpen(false)}
        showCalendarModal={showCalendarModal}
        onCloseCalendarModal={() => setShowCalendarModal(false)}
        onAddToCalendar={addToCalendar}
        selectedImage={selectedImage}
        onCloseImage={() => setSelectedImage(null)}
      />

      <JooxPlayer ref={jooxRef} shouldPlay={!isCoverOpen} controlHost={musicControlHost} suspended={weddingFilmPlaying || (!!selectedGalleryMedia && selectedGalleryMedia.category !== 'video' && isGalleryVideo(selectedGalleryMedia))} />
      <Snackbar isVisible={snackbar.show} message={snackbar.message} type={snackbar.type} />
      <Preloader isPreloading={isPreloading} />
    </div>
  );
}
