-- VIDORA database setup (run in Supabase SQL Editor)
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  year integer,
  description text,
  poster_url text,
  source_type text not null check (source_type in ('file','youtube')),
  video_url text,
  youtube_id text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint video_source_valid check (
    (source_type='file' and video_url is not null and youtube_id is null) or
    (source_type='youtube' and youtube_id is not null and video_url is null)
  )
);
alter table public.videos enable row level security;

-- Signed-in users can read published records only.
create policy "signed-in users read published videos"
on public.videos for select to authenticated
using (published = true);

-- Only the configured admin email may insert/delete.
-- Replace admin@example.com with the exact administrator email.
create policy "admin inserts videos"
on public.videos for insert to authenticated
with check (
  lower(auth.jwt()->>'email') = lower('migdaljaub@gmail.com')
);

create policy "admin deletes videos"
on public.videos for delete to authenticated
using (
  lower(auth.jwt()->>'email') = lower('migdaljaub@gmail.com')
);

-- Optional: admin can update metadata.
create policy "admin updates videos"
on public.videos for update to authenticated
using (lower(auth.jwt()->>'email') = lower('migdaljaub@gmail.com'))
with check (lower(auth.jwt()->>'email') = lower('migdaljaub@gmail.com'));
