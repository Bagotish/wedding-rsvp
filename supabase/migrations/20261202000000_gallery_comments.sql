create table public.gallery_comments (
  id uuid primary key default gen_random_uuid(),
  media_id text not null check (char_length(media_id) between 1 and 160),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  message text not null check (char_length(btrim(message)) between 1 and 280),
  created_at timestamptz not null default now()
);

create index gallery_comments_media_recent on public.gallery_comments (media_id, created_at desc);

alter table public.gallery_comments enable row level security;
revoke all on public.gallery_comments from public, anon, authenticated;
grant select on public.gallery_comments to anon, authenticated;
grant insert (media_id, name, message) on public.gallery_comments to anon, authenticated;

create policy "Guests can read gallery comments" on public.gallery_comments
  for select to anon, authenticated using (true);
create policy "Guests can leave gallery comments" on public.gallery_comments
  for insert to anon, authenticated with check (true);
