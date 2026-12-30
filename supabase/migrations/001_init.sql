-- Bubu & Dudu: Our World Together - Initial Schema
-- Run this in your Supabase SQL Editor or via Supabase CLI / MCP

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Sweet Bear',
  character_choice text not null default 'bubu' check (character_choice in ('bubu', 'dudu')),
  hearts integer not null default 0,
  stars integer not null default 0,
  coins integer not null default 0,
  distance_driven double precision not null default 0,
  distance_boated double precision not null default 0,
  distance_flown double precision not null default 0,
  unlocked_places text[] not null default array['sakura_meadow']::text[],
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Mission progress per user
create table if not exists public.mission_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mission_id text not null,
  completions integer not null default 0,
  best_time_sec integer,
  last_completed_at timestamptz not null default now(),
  unique (user_id, mission_id)
);

create index if not exists idx_mission_progress_user_id on public.mission_progress(user_id);

alter table public.mission_progress enable row level security;

create policy "Users can view their own mission progress"
  on public.mission_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own mission progress"
  on public.mission_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own mission progress"
  on public.mission_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Couple rooms for matchmaking / saving shared room state
create table if not exists public.couple_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique,
  host_id uuid not null references public.profiles(id) on delete cascade,
  partner_id uuid references public.profiles(id) on delete set null,
  mode text not null default 'free_roam' check (mode in ('free_roam', 'missions')),
  active_mission_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_couple_rooms_code on public.couple_rooms(room_code);
create index if not exists idx_couple_rooms_host_id on public.couple_rooms(host_id);

alter table public.couple_rooms enable row level security;

create policy "Authenticated users can view rooms by code or membership"
  on public.couple_rooms for select
  to authenticated
  using (true);

create policy "Authenticated users can create rooms"
  on public.couple_rooms for insert
  to authenticated
  with check ((select auth.uid()) = host_id);

create policy "Host or partner can update room"
  on public.couple_rooms for update
  to authenticated
  using ((select auth.uid()) = host_id or partner_id is null or (select auth.uid()) = partner_id)
  with check ((select auth.uid()) = host_id or (select auth.uid()) = partner_id);
