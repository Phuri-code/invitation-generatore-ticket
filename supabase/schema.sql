-- ===========================================================================
-- Khmer Vows — Supabase / PostgreSQL schema
-- ===========================================================================
-- Apply this file in the Supabase SQL editor (or `supabase db push`).
-- It creates the database, Row Level Security policies and the public storage
-- bucket used by hosted deployments.
--
-- The application in this repository runs fully with a local-first store.
-- This schema is the production-ready relational equivalent for hosting on
-- Supabase. See README.md → "Deploying with Supabase".
-- ===========================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.invitation_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.invitation_language as enum ('km', 'en', 'zh');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.rsvp_status as enum ('attending', 'not_attending', 'maybe');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.guest_invite_status as enum ('pending', 'sent', 'opened');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Profiles (one row for every Supabase auth user)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_email_idx on public.profiles (lower(email));

-- Keep profiles in sync with Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Invitations
-- ---------------------------------------------------------------------------
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  slug text not null unique,
  template_id text not null default 'royal-khmer',
  status public.invitation_status not null default 'draft',
  language public.invitation_language not null default 'km',

  wedding_date timestamptz not null,
  timezone text not null default 'Asia/Phnom_Penh',

  groom_name text not null default '',
  groom_name_kh text not null default '',
  groom_photo text,
  bride_name text not null default '',
  bride_name_kh text not null default '',
  bride_photo text,

  groom_details jsonb not null default '{}'::jsonb,
  bride_details jsonb not null default '{}'::jsonb,
  messages jsonb not null default '{}'::jsonb,

  hashtag text not null default '',
  seo jsonb not null default '{}'::jsonb,
  cover_photo text,
  thank_you_photo text,

  primary_color text not null default '#c9a227',
  secondary_color text not null default '#8d2237',
  theme jsonb not null default '{}'::jsonb,
  gallery_layout text not null default 'masonry',
  animations jsonb not null default '{}'::jsonb,

  music_url text,
  music jsonb,
  location jsonb not null default '{}'::jsonb,
  rsvp jsonb not null default '{}'::jsonb,
  rsvp_enabled boolean not null default true,
  qr jsonb not null default '{}'::jsonb,

  visits integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,

  constraint invitations_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint invitations_slug_length check (char_length(slug) between 3 and 80)
);

create index if not exists invitations_user_idx on public.invitations (user_id);
create index if not exists invitations_status_idx on public.invitations (status);
create index if not exists invitations_published_idx on public.invitations (published_at desc);

-- ---------------------------------------------------------------------------
-- Sections, photos, ceremonies
-- ---------------------------------------------------------------------------
create table if not exists public.invitation_sections (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  section_type text not null,
  title text not null default '',
  body text not null default '',
  content jsonb not null default '{}'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  unique (invitation_id, section_type)
);

create index if not exists sections_invitation_idx
  on public.invitation_sections (invitation_id, display_order);

create table if not exists public.invitation_photos (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  image_url text not null,
  storage_path text,
  caption text not null default '',
  focal_point text not null default 'center',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists photos_invitation_idx
  on public.invitation_photos (invitation_id, display_order);

create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  event_name text not null,
  event_name_kh text not null default '',
  event_date date not null,
  event_time time,
  location text not null default '',
  description text not null default '',
  icon text not null default 'sparkles',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists events_invitation_idx
  on public.wedding_events (invitation_id, display_order);

-- ---------------------------------------------------------------------------
-- Guest list & RSVP
-- ---------------------------------------------------------------------------
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  name text not null,
  phone text not null default '',
  email text not null default '',
  invitation_status public.guest_invite_status not null default 'pending',
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists guests_invitation_idx on public.guests (invitation_id);
create index if not exists guests_name_idx on public.guests (invitation_id, lower(name));

create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  guest_name text not null,
  phone text not null default '',
  attendance_status public.rsvp_status not null,
  attendee_count integer not null default 1 check (attendee_count between 0 and 20),
  message text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists rsvp_invitation_idx
  on public.rsvp_responses (invitation_id, created_at desc);
create index if not exists rsvp_guest_idx on public.rsvp_responses (guest_id);

-- Privacy-friendly unique visit counting.
create table if not exists public.invitation_visits (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  visitor_hash text not null,
  created_at timestamptz not null default now(),
  unique (invitation_id, visitor_hash)
);

create index if not exists visits_invitation_idx on public.invitation_visits (invitation_id);

-- ---------------------------------------------------------------------------
-- Timestamp maintenance
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists invitations_touch_updated_at on public.invitations;
create trigger invitations_touch_updated_at
  before update on public.invitations
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Role helper
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.invitation_sections enable row level security;
alter table public.invitation_photos enable row level security;
alter table public.wedding_events enable row level security;
alter table public.guests enable row level security;
alter table public.rsvp_responses enable row level security;
alter table public.invitation_visits enable row level security;

-- Profiles -------------------------------------------------------------------
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Invitations ----------------------------------------------------------------
drop policy if exists "invitations public read published" on public.invitations;
create policy "invitations public read published" on public.invitations
  for select using (status = 'published' or user_id = auth.uid() or public.is_admin());

drop policy if exists "invitations owner insert" on public.invitations;
create policy "invitations owner insert" on public.invitations
  for insert with check (user_id = auth.uid());

drop policy if exists "invitations owner update" on public.invitations;
create policy "invitations owner update" on public.invitations
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "invitations owner delete" on public.invitations;
create policy "invitations owner delete" on public.invitations
  for delete using (user_id = auth.uid() or public.is_admin());

-- Sections / photos / events -------------------------------------------------
-- Read is allowed when the parent invitation is published, or for its owner.
drop policy if exists "sections read" on public.invitation_sections;
create policy "sections read" on public.invitation_sections
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id
        and (i.status = 'published' or i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "sections write" on public.invitation_sections;
create policy "sections write" on public.invitation_sections
  for all using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "photos read" on public.invitation_photos;
create policy "photos read" on public.invitation_photos
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id
        and (i.status = 'published' or i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "photos write" on public.invitation_photos;
create policy "photos write" on public.invitation_photos
  for all using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "events read" on public.wedding_events;
create policy "events read" on public.wedding_events
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id
        and (i.status = 'published' or i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "events write" on public.wedding_events;
create policy "events write" on public.wedding_events
  for all using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  );

-- Guests: private to the couple ---------------------------------------------
drop policy if exists "guests owner read" on public.guests;
create policy "guests owner read" on public.guests
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "guests owner write" on public.guests;
create policy "guests owner write" on public.guests
  for all using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  );

-- RSVP: anyone may respond to a published invitation with RSVP enabled -----
drop policy if exists "rsvp owner read" on public.rsvp_responses;
create policy "rsvp owner read" on public.rsvp_responses
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "rsvp public insert" on public.rsvp_responses;
create policy "rsvp public insert" on public.rsvp_responses
  for insert with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and i.status = 'published' and i.rsvp_enabled
    )
  );

-- Visits: public inserts, owner reads ---------------------------------------
drop policy if exists "visits owner read" on public.invitation_visits;
create policy "visits owner read" on public.invitation_visits
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "visits public insert" on public.invitation_visits;
create policy "visits public insert" on public.invitation_visits
  for insert with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and i.status = 'published'
    )
  );

-- ---------------------------------------------------------------------------
-- Storage: wedding-media bucket
-- ---------------------------------------------------------------------------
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

drop policy if exists "wedding media public read" on storage.objects;
create policy "wedding media public read" on storage.objects
  for select using (bucket_id = 'wedding-media');

drop policy if exists "wedding media owner insert" on storage.objects;
create policy "wedding media owner insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "wedding media owner update" on storage.objects;
create policy "wedding media owner update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "wedding media owner delete" on storage.objects;
create policy "wedding media owner delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Helpful view: RSVP summary per invitation
-- ---------------------------------------------------------------------------
create or replace view public.invitation_rsvp_summary
with (security_invoker = true)
as
select
  i.id as invitation_id,
  count(r.id) filter (where r.attendance_status = 'attending') as attending_responses,
  count(r.id) filter (where r.attendance_status = 'not_attending') as declined_responses,
  count(r.id) filter (where r.attendance_status = 'maybe') as maybe_responses,
  coalesce(sum(r.attendee_count) filter (where r.attendance_status = 'attending'), 0) as expected_guests
from public.invitations i
left join public.rsvp_responses r on r.invitation_id = i.id
group by i.id;
