-- ===========================================================================
-- Khmer Vows — Supabase hosted-mode setup (Vercel + Supabase free tier)
-- ===========================================================================
-- Run this once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
-- It is safe to run more than once.
--
-- When SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set, the app stores its
-- JSON state in public.app_state and uploaded media in the public
-- `wedding-media` Storage bucket (see src/lib/hosted.ts).
-- ===========================================================================

-- Single-row JSON state used by the hosted adapter. Only the server (using the
-- service-role key, which bypasses RLS) can read or write it. No RLS policies
-- are defined on purpose, so anon/authenticated clients can never access it.
create table if not exists public.app_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;
revoke all on table public.app_state from anon, authenticated;

-- Public media bucket for photos, music and payment QR images.
-- Uploads go through the server / signed upload URLs, never anonymous writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-media',
  'wedding-media',
  true,
  20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
