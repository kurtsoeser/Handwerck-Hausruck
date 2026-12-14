create extension if not exists pgcrypto;

create table if not exists public.editor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'editor' check (role in ('editor', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  text text not null default '',
  teaser text not null default '',
  image text,
  image_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  date text not null,
  type text not null,
  title text not null,
  url text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  position integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image text not null,
  alt text not null default '',
  caption text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  position integer not null default 0,
  updated_at timestamptz not null default now()
);

create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.editor_profiles
    where user_id = auth.uid()
      and role in ('editor', 'admin')
  );
$$;

alter table public.editor_profiles enable row level security;
alter table public.news enable row level security;
alter table public.events enable row level security;
alter table public.gallery_items enable row level security;

drop policy if exists "users read their editor profile" on public.editor_profiles;
create policy "users read their editor profile" on public.editor_profiles
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "published news public read" on public.news;
create policy "published news public read" on public.news
  for select using (status = 'published');

drop policy if exists "published events public read" on public.events;
create policy "published events public read" on public.events
  for select using (status = 'published');

drop policy if exists "published gallery public read" on public.gallery_items;
create policy "published gallery public read" on public.gallery_items
  for select using (status = 'published');

drop policy if exists "editors can read news" on public.news;
create policy "editors can read news" on public.news
  for select to authenticated using (public.is_editor());

drop policy if exists "editors can insert news" on public.news;
create policy "editors can insert news" on public.news
  for insert to authenticated with check (public.is_editor());

drop policy if exists "editors can update news" on public.news;
create policy "editors can update news" on public.news
  for update to authenticated using (public.is_editor()) with check (public.is_editor());

drop policy if exists "editors can delete news" on public.news;
create policy "editors can delete news" on public.news
  for delete to authenticated using (public.is_editor());

drop policy if exists "editors can read events" on public.events;
create policy "editors can read events" on public.events
  for select to authenticated using (public.is_editor());

drop policy if exists "editors can insert events" on public.events;
create policy "editors can insert events" on public.events
  for insert to authenticated with check (public.is_editor());

drop policy if exists "editors can update events" on public.events;
create policy "editors can update events" on public.events
  for update to authenticated using (public.is_editor()) with check (public.is_editor());

drop policy if exists "editors can delete events" on public.events;
create policy "editors can delete events" on public.events
  for delete to authenticated using (public.is_editor());

drop policy if exists "editors can read gallery" on public.gallery_items;
create policy "editors can read gallery" on public.gallery_items
  for select to authenticated using (public.is_editor());

drop policy if exists "editors can insert gallery" on public.gallery_items;
create policy "editors can insert gallery" on public.gallery_items
  for insert to authenticated with check (public.is_editor());

drop policy if exists "editors can update gallery" on public.gallery_items;
create policy "editors can update gallery" on public.gallery_items
  for update to authenticated using (public.is_editor()) with check (public.is_editor());

drop policy if exists "editors can delete gallery" on public.gallery_items;
create policy "editors can delete gallery" on public.gallery_items
  for delete to authenticated using (public.is_editor());

insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

-- storage.objects has no anon insert/update/delete policy below.
-- Public read is available, while mutations require an authenticated editor.

drop policy if exists "public gallery image read" on storage.objects;
create policy "public gallery image read" on storage.objects
  for select using (bucket_id = 'gallery');

drop policy if exists "editors can upload gallery images" on storage.objects;
create policy "editors can upload gallery images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallery' and public.is_editor());

drop policy if exists "editors can update gallery images" on storage.objects;
create policy "editors can update gallery images" on storage.objects
  for update to authenticated
  using (bucket_id = 'gallery' and public.is_editor())
  with check (bucket_id = 'gallery' and public.is_editor());

drop policy if exists "editors can delete gallery images" on storage.objects;
create policy "editors can delete gallery images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallery' and public.is_editor());
