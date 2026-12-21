'use client';

import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

type Comment = { id: string; name: string; message: string; created_at: string };
const COMMENT_PREVIEW_INTERVAL = 4_000;

export function GalleryComments({ mediaId }: { mediaId: string }) {
  const { text } = useLanguage();
  const sheet = useRef<HTMLDialogElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const messageInput = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  const titleId = useId();
  const [comments, setComments] = useState<Comment[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sendError, setSendError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    void load(controller.signal);
    return () => controller.abort();

    async function load(signal: AbortSignal) {
      try {
        const response = await fetch(`/api/gallery-comments?media_id=${encodeURIComponent(mediaId)}`, { signal });
        if (!response.ok) throw new Error('Comments unavailable');
        setComments(await response.json());
        setPreviewIndex(0);
        setLoadState('ready');
      } catch {
        if (!signal.aborted) setLoadState('error');
      }
    }
  }, [mediaId]);

  const commentCount = comments.length;
  useEffect(() => {
    if (commentCount < 2 || sheetOpen) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setPreviewIndex((index) => (index + 1) % commentCount);
    }, COMMENT_PREVIEW_INTERVAL);
    return () => window.clearInterval(timer);
  }, [commentCount, mediaId, sheetOpen]);

  function openComments(compose = false) {
    const dialog = sheet.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setSheetOpen(true);
    if (compose) (name.trim() ? messageInput : nameInput).current?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !message.trim() || busy) return;
    setBusy(true);
    setSendError(false);
    try {
      const response = await fetch('/api/gallery-comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ media_id: mediaId, name, message }), signal: request.current?.signal });
      if (!response.ok) throw new Error('Comment not sent');
      const comment: Comment = await response.json();
      setComments((current) => [comment, ...current].slice(0, 100));
      setPreviewIndex(0);
      setMessage('');
    } catch {
      setSendError(true);
    } finally { setBusy(false); }
  }

  const preview = comments[previewIndex] ?? comments[0];
  return (
    <div className="shrink-0 bg-[#141414] px-3 pb-[env(safe-area-inset-bottom)] text-white">
      <div className="mx-auto w-full max-w-lg pb-2 text-sm">
        {preview && (
          <button type="button" aria-haspopup="dialog" onClick={() => openComments()} className="flex min-h-10 w-full items-center px-3 text-left text-white/80 focus-visible:outline-2">
            <span className="sr-only">Open comments: </span>
            <span className="truncate"><strong className="text-white">{preview.name}</strong>{' '}{preview.message}</span>
          </button>
        )}
        <button type="button" aria-haspopup="dialog" onClick={() => openComments(true)} className="flex min-h-11 w-full items-center gap-3 rounded-full border border-white/20 px-3 text-left text-white/80 hover:bg-white/10 focus-visible:outline-2">
          <MessageCircle size={20} className="shrink-0" aria-hidden="true" />
          {text('Tambah komen…', 'Add a comment…')}
        </button>
      </div>
      <dialog ref={sheet} aria-labelledby={titleId} onClose={() => setSheetOpen(false)} onKeyDown={(event) => event.stopPropagation()} className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[min(72dvh,36rem)] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-[#262626]/95 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] text-white backdrop-blur-xl backdrop:bg-black/45" onClick={(event) => { event.stopPropagation(); if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right) sheet.current?.close(); } }}>
        <div aria-hidden="true" className="mx-auto h-1 w-8 rounded-full bg-white/35" />
        <div className="flex items-center justify-between border-b border-white/10 pb-1">
          <h2 id={titleId} className="text-sm font-semibold">{text('Komen', 'Comments')}</h2>
          <button type="button" onClick={() => sheet.current?.close()} aria-label="Close comments" className="grid size-11 place-items-center rounded-full hover:bg-white/10 focus-visible:outline-2"><X size={18} aria-hidden="true" /></button>
        </div>
        <div className="max-h-[min(36dvh,18rem)] space-y-4 overflow-y-auto overscroll-contain py-4 text-sm" aria-live="polite">
          {loadState !== 'ready' ? <p className="text-white/65">{loadState === 'loading' ? 'Loading comments…' : 'Comments are unavailable right now. Reopen the photo or video to retry.'}</p> : comments.length ? comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-3">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 font-semibold">{Array.from(comment.name)[0]?.toUpperCase()}</span>
              <div className="min-w-0 wrap-break-word"><p className="font-semibold">{comment.name}</p><p className="whitespace-pre-wrap text-white/80">{comment.message}</p></div>
            </div>
          )) : <p className="py-3 text-center text-white/65">{text('Jadilah yang pertama meninggalkan komen.', 'Be the first to leave a comment.')}</p>}
        </div>
        <form onSubmit={submit} className="space-y-2 border-t border-white/10 pt-3">
          <input ref={nameInput} aria-label="Your name" autoComplete="nickname" required value={name} onChange={(event) => setName(event.target.value)} maxLength={60} placeholder="Your name" className="h-11 w-full rounded-full bg-white/10 px-4 text-base outline-none placeholder:text-white/55 focus:ring-1 focus:ring-white/60" />
          <div className="flex gap-2">
            <input ref={messageInput} aria-label="Add a comment" required value={message} onChange={(event) => setMessage(event.target.value)} maxLength={280} placeholder="Add a comment…" className="h-11 min-w-0 flex-1 rounded-full bg-white/10 px-4 text-base outline-none placeholder:text-white/55 focus:ring-1 focus:ring-white/60" />
            <button type="submit" disabled={busy || loadState !== 'ready' || !name.trim() || !message.trim()} aria-label={busy ? 'Sending comment' : 'Send comment'} className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-[#262626] focus-visible:outline-2 disabled:opacity-50"><Send size={17} aria-hidden="true" /></button>
          </div>
          {sendError && <p role="alert" className="text-sm text-red-200">Comment wasn’t sent. Try again.</p>}
        </form>
      </dialog>
    </div>
  );
}
