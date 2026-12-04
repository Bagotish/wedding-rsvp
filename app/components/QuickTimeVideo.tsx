'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { FastForward, Maximize, Minimize, Pause, Play, Rewind, Volume2, VolumeX } from 'lucide-react';
import { MediaWatermark } from './MediaWatermark';

function timeLabel(seconds: number) {
  const value = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(value / 60);
  return `${minutes}:${String(value % 60).padStart(2, '0')}`;
}

export function QuickTimeVideo({ className, ...props }: ComponentProps<'video'>) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const timer = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [ready, setReady] = useState(false);

  function reveal() {
    setVisible(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setVisible(false), 3000);
  }

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', sync);
    return () => { document.removeEventListener('fullscreenchange', sync); window.clearTimeout(timer.current); };
  }, []);

  function toggle() {
    const player = video.current;
    if (!player) return;
    if (player.paused) void player.play().catch(() => {});
    else player.pause();
    reveal();
  }

  function seek(value: number) {
    if (video.current && duration > 0) {
      const next = Math.max(0, Math.min(duration, value));
      video.current.currentTime = next;
      setTime(next);
    }
    reveal();
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === root.current) {
        await document.exitFullscreen();
        return;
      }
      if (root.current?.requestFullscreen) {
        await root.current.requestFullscreen();
        return;
      }
    } catch { /* Try the native video player below. */ }
    try {
      (video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.();
    } catch { /* Keep the inline player if fullscreen is unavailable. */ }
  }

  return <div ref={root} className={`${className ?? ''} relative isolate overflow-hidden bg-black fullscreen:h-full fullscreen:w-full fullscreen:max-h-none`} onPointerMove={reveal} onPointerDown={reveal}>
    <video {...props} ref={video} controls={false} playsInline className="absolute inset-0 h-full w-full object-contain" onClick={toggle}
      onLoadedMetadata={(event) => { const v = event.currentTarget; setDuration(Number.isFinite(v.duration) ? v.duration : 0); setVolume(v.volume); setMuted(v.muted); }}
      onLoadedData={() => setReady(true)} onDurationChange={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
      onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} onPlay={() => { setPlaying(true); reveal(); }} onPause={() => { setPlaying(false); setVisible(true); }} onEnded={() => setPlaying(false)}
      onVolumeChange={(event) => { setVolume(event.currentTarget.volume); setMuted(event.currentTarget.muted); }} />
    {ready && <MediaWatermark />}
    <div className={`absolute inset-x-0 bottom-2 z-30 mx-auto w-[calc(100%-1rem)] max-w-md rounded-2xl border border-white/15 bg-[#1c1c1e]/90 px-3 py-1 text-white backdrop-blur-md transition-opacity ${visible || !playing ? 'opacity-100' : 'pointer-events-none opacity-0 has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:opacity-100'}`}>
      <div className="flex items-center justify-center gap-1 sm:gap-3">
        <button type="button" aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => { if (video.current) video.current.muted = !video.current.muted; }} className="grid size-10 shrink-0 place-items-center rounded-md hover:bg-white/10">{muted || volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
        <input type="range" aria-label="Volume" min={0} max={1} step={0.05} value={muted ? 0 : volume} onChange={(e) => { if (video.current) { video.current.volume = Number(e.currentTarget.value); video.current.muted = false; } }} className="hidden w-14 accent-white sm:block" />
        <button type="button" aria-label="Back 10 seconds" onClick={() => seek(time - 10)} className="grid size-10 shrink-0 place-items-center rounded-md hover:bg-white/10"><Rewind size={24} fill="currentColor" strokeWidth={1.5} aria-hidden="true" /></button>
        <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-white/10">{playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}</button>
        <button type="button" aria-label="Forward 10 seconds" onClick={() => seek(time + 10)} className="grid size-10 shrink-0 place-items-center rounded-md hover:bg-white/10"><FastForward size={24} fill="currentColor" strokeWidth={1.5} aria-hidden="true" /></button>
        <button type="button" aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} onClick={() => void toggleFullscreen()} className="grid size-10 shrink-0 place-items-center rounded-md hover:bg-white/10">{fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}</button>
      </div>
      <div className="flex items-center gap-2 text-[10px] tabular-nums text-white/75"><span>{timeLabel(time)}</span><input type="range" aria-label="Video position" min={0} max={duration || 1} step={0.1} value={time} disabled={!duration} onChange={(e) => seek(Number(e.currentTarget.value))} className="h-7 min-w-0 flex-1 accent-white" /><span>{timeLabel(duration)}</span></div>
    </div>
  </div>;
}
