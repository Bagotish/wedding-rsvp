"use client";

import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Play, Pause } from 'lucide-react';
// WAJIB ADA: Takrifkan jenis props
interface JooxPlayerProps {
  shouldPlay: boolean;
  suspended?: boolean;
  controlHost?: HTMLDivElement | null;
}

export interface JooxPlayerHandle {
  playAudio: () => Promise<void>;
  pauseAudio: () => void;
  setWeddingAlbumOpen: (open: boolean) => void;
  setPhotoboothAlbumOpen: (open: boolean) => void;
}

const ALBUM_TRACK = process.env.NEXT_PUBLIC_WEDDING_ALBUM_MUSIC_URL || '/wedding-album.mp3';
const PHOTOBOOTH_ALBUM_TRACK = process.env.NEXT_PUBLIC_PHOTOBOOTH_ALBUM_MUSIC_URL || '/she-will-be-loved.mp3';
const FADE_OUT_MS = 800;
const FADE_IN_MS = 1400;
const TRACK_BUFFER_MS = 2000;

function isLocalAudioMuted() {
  return process.env.NODE_ENV !== 'production'
    || (typeof window !== 'undefined' && /^(?:localhost|.*\.localhost|127(?:\.\d{1,3}){3}|\[::1\])$/i.test(window.location.hostname));
}

const JooxPlayer = forwardRef<JooxPlayerHandle, JooxPlayerProps>(({ shouldPlay, suspended, controlHost }, ref) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [photoboothAlbumOpen, setPhotoboothAlbumOpenState] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const albumAudioRef = useRef<HTMLAudioElement | null>(null);
  const photoboothAlbumAudioRef = useRef<HTMLAudioElement | null>(null);
  const [albumPlaying, setAlbumPlaying] = useState(false);
  const [photoboothAlbumPlaying, setPhotoboothAlbumPlaying] = useState(false);
  const albumOpenRef = useRef(false);
  const audioContext = useRef<AudioContext | null>(null);
  const gains = useRef(new Map<HTMLAudioElement, GainNode>());

  function setLevel(audio: HTMLAudioElement, value: number) {
    const gain = gains.current.get(audio);
    if (gain) gain.gain.value = value;
    else audio.volume = value;
  }

  function unlockAudio() {
    if (isLocalAudioMuted()) return;
    try {
      const context = audioContext.current ?? (typeof AudioContext !== 'undefined' ? new AudioContext() : null);
      if (!context) return;
      audioContext.current = context;
      for (const audio of [audioRef.current, albumAudioRef.current, photoboothAlbumAudioRef.current]) {
        if (!audio || gains.current.has(audio)) continue;
        const gain = context.createGain();
        gain.gain.value = audio.paused ? 0 : audio.volume;
        context.createMediaElementSource(audio).connect(gain).connect(context.destination);
        gains.current.set(audio, gain);
        audio.volume = 1;
      }
      if (context.state !== 'running') void context.resume().catch(() => {});
    } catch { /* Fall back to element volume when Web Audio is unavailable. */ }
  }

  const playAudio = async () => {
    const audio = albumPlaying ? albumAudioRef.current : photoboothAlbumPlaying ? photoboothAlbumAudioRef.current : audioRef.current;
    if (!audio || suspended) return;

    try {
      unlockAudio();
      audio.muted = isLocalAudioMuted();
      if (audio.paused) setLevel(audio, 0);
      await audio.play();
      setIsPlaying(true);
      if (albumOpenRef.current && !albumPlaying) setWeddingAlbumOpen(true);
    } catch (err) {
      console.log("Audio play blocked:", err);
    }
  };

  const pauseAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  };

  function setWeddingAlbumOpen(open: boolean) {
    albumOpenRef.current = open;
    setAlbumOpen(open);
    if (!open) {
      setIsExpanded(false);
      setAlbumPlaying(false);
      return;
    }
    setPhotoboothAlbumOpenState(false);
    setPhotoboothAlbumPlaying(false);
    const audio = albumAudioRef.current;
    if (!audio) return;

    unlockAudio();
    audio.muted = isLocalAudioMuted();
    if (audio.paused) setLevel(audio, 0);
    // Start inside the click gesture so mobile autoplay policies allow it.
    void audio.play().catch(() => {});
    setAlbumPlaying(true);
    setIsPlaying(true);
  }

  function setPhotoboothAlbumOpen(open: boolean) {
    setPhotoboothAlbumOpenState(open);
    setPhotoboothAlbumPlaying(open);
    if (!open) {
      setIsExpanded(false);
      return;
    }
    setAlbumOpen(false);
    setAlbumPlaying(false);
    const audio = photoboothAlbumAudioRef.current;
    if (!audio) return;
    unlockAudio();
    audio.muted = isLocalAudioMuted();
    void audio.play().catch(() => {});
    setIsPlaying(true);
  }

  useImperativeHandle(ref, () => ({ playAudio, pauseAudio, setWeddingAlbumOpen, setPhotoboothAlbumOpen }));


  useEffect(() => {
    if (shouldPlay) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      playAudio();
    } else {
      pauseAudio();
    }
  }, [shouldPlay]);

  useEffect(() => {
    const tracks = { original: audioRef.current, album: albumAudioRef.current, photobooth: photoboothAlbumAudioRef.current };
    const desired = shouldPlay && isPlaying && !suspended ? (albumPlaying ? 'album' : photoboothAlbumPlaying ? 'photobooth' : 'original') : null;
    let cancelled = false;
    let frame = 0;
    let timer = 0;

    function fade(audio: HTMLAudioElement, target: number, duration: number) {
      return new Promise<void>((resolve) => {
        const from = gains.current.get(audio)?.gain.value ?? audio.volume;
        const start = performance.now();
        frame = requestAnimationFrame(function step(now) {
          if (cancelled) { resolve(); return; }
          const progress = Math.min(1, (now - start) / duration);
          const eased = progress * progress * (3 - 2 * progress);
          setLevel(audio, from + (target - from) * eased);
          if (progress < 1) frame = requestAnimationFrame(step);
          else resolve();
        });
      });
    }

    void (async () => {
      for (const audio of Object.values(tracks)) audio && (audio.muted = isLocalAudioMuted());

      // Fade out whatever is audible but no longer wanted.
      const outgoing = Object.entries(tracks)
        .filter(([name, audio]) => audio && name !== desired && !audio.paused)
        .map(([, audio]) => audio as HTMLAudioElement);
      if (outgoing.length) {
        await Promise.all(outgoing.map((audio) => fade(audio, 0, FADE_OUT_MS)));
        if (cancelled) return;
        for (const audio of outgoing) audio.pause();
        // Leave a quiet buffer before the next track begins.
        await new Promise<void>((resolve) => { timer = window.setTimeout(resolve, TRACK_BUFFER_MS); });
        if (cancelled) return;
      }

      if (!desired) return;
      const audio = tracks[desired];
      if (!audio) return;
      if (audio.paused) {
        setLevel(audio, 0);
        await audio.play().catch(() => {});
        if (cancelled) return;
      }
      await fade(audio, 1, FADE_IN_MS);
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [albumPlaying, photoboothAlbumPlaying, isPlaying, shouldPlay, suspended]);

  useEffect(() => () => {
    const context = audioContext.current;
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }, []);
  const expanded = isExpanded || albumOpen || photoboothAlbumOpen;
  const control = (
    <div className={controlHost ? 'relative z-20 flex h-[44px] items-center' : 'fixed top-8 left-8 z-[101] flex h-[44px] items-center'}>
      <motion.div
        layout
        onHoverStart={() => setIsExpanded(true)}
        onHoverEnd={() => setIsExpanded(false)}
        onClick={() => { if (!albumOpen) setIsExpanded(!isExpanded); }}
        animate={{ width: expanded ? "auto" : "44px" }}
        transition={{ type: "spring", stiffness: 350, damping: 35 }}
        className="relative flex items-center bg-white/60 backdrop-blur-2xl border border-white/40 p-1 shadow-2xl cursor-pointer rounded-full"
        style={{ overflow: "visible" }}
      >
        {/* --- VINYL GROUP --- */}
        <div className="relative z-20 flex-shrink-0 w-9 h-9">
          <motion.div
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="w-9 h-9 rounded-full bg-[#121212] relative flex items-center justify-center border border-black/50 shadow-sm"
          >
            <div className="absolute inset-1 rounded-full border border-white/[0.05]" />
            <div className="relative w-5 h-5 rounded-full overflow-hidden bg-white">
              <Image src="/image/52.png" alt="Vinyl Label" fill className="object-cover rounded-full" />
              <div className="absolute inset-[38%] bg-[#121212] rounded-full border border-black/30 z-10" />
            </div>
          </motion.div>

          {/* TONE ARM */}
          <div className="absolute -top-1 -right-1 w-5 h-7 pointer-events-none">
            <svg 
              width="20" height="28" viewBox="0 0 20 28" fill="none" 
              className={`transition-transform duration-700 origin-top-right ease-in-out ${isPlaying ? 'rotate-0' : 'rotate-[-22deg]'}`}
            >
              <circle cx="16" cy="4" r="2" fill="#4A443F" />
              <path d="M16 4L6 20" stroke="#8D847B" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="3" y="18" width="3" height="5" rx="0.5" transform="rotate(15 3 18)" fill="#4A443F" />
            </svg>
          </div>
        </div>

        {/* --- CONTENT --- */}
        <motion.div
          initial={false}
          animate={{ 
            width: expanded ? "auto" : 0,
            opacity: expanded ? 1 : 0,
            marginRight: expanded ? 12 : 0
          }}
          className="overflow-hidden flex items-center"
        >
          <div className="flex items-center ml-3 pr-2">
            <div className="flex flex-col mr-4 whitespace-nowrap">
              <span className="text-[8px] font-black uppercase tracking-[0.15em] text-[#4A443F] leading-none mb-1 text-nowrap">
                {albumPlaying ? 'How Deep Is Your Love' : photoboothAlbumPlaying ? 'She Will Be Loved' : 'If you love me for me'}
              </span>
              <span className="text-[7px] font-bold uppercase tracking-widest text-[#A39584]/60 leading-none">
                {isPlaying ? 'Now Playing' : 'Paused'}
              </span>
            </div>

<button
  onClick={(e) => {
    e.stopPropagation();
    if (isPlaying) setIsPlaying(false);
    else void playAudio();
  }}
  className="w-7 h-7 flex-shrink-0 flex items-center justify-center bg-[#4A443F] text-white rounded-full active:scale-95 transition-transform shadow-md"
>
  {isPlaying ? (
    <Pause size={10} fill="currentColor" />
  ) : (
    <Play size={10} fill="currentColor" className="ml-0.5" />
  )}
</button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
  return (
    <>
      <audio ref={audioRef} src="/song.mp3" loop preload="auto" playsInline muted={process.env.NODE_ENV !== 'production'} />
      {ALBUM_TRACK && <audio ref={albumAudioRef} src={ALBUM_TRACK} crossOrigin="anonymous" loop preload="none" playsInline muted={process.env.NODE_ENV !== 'production'} onError={() => setAlbumPlaying(false)} />}
      {PHOTOBOOTH_ALBUM_TRACK && <audio ref={photoboothAlbumAudioRef} src={PHOTOBOOTH_ALBUM_TRACK} crossOrigin="anonymous" loop preload="none" playsInline muted={process.env.NODE_ENV !== 'production'} onError={() => setPhotoboothAlbumPlaying(false)} />}
      {!suspended && (controlHost ? createPortal(control, controlHost) : control)}
    </>
  );
});

JooxPlayer.displayName = 'JooxPlayer';

export default JooxPlayer;
