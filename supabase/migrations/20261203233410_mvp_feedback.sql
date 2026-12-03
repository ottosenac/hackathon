create table if not exists public.traveler_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  travel_style text,
  created_at timestamptz not null default now()
);
alter table public.traveler_profiles enable row level security;
grant select, update (travel_style) on public.traveler_profiles to authenticated;
drop policy if exists "Travelers read own profile" on public.traveler_profiles;
create policy "Travelers read own profile" on public.traveler_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Travelers update own style" on public.traveler_profiles;
create policy "Travelers update own style" on public.traveler_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.user_activity (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('place', 'event', 'city', 'map', 'saved', 'route', 'feedback')),
  target_id text not null check (length(target_id) between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, target_id)
);
alter table public.user_activity enable row level security;
grant select, insert on public.user_activity to authenticated;
drop policy if exists "Travelers read own activity" on public.user_activity;
create policy "Travelers read own activity" on public.user_activity
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Travelers record own activity" on public.user_activity;
create policy "Travelers record own activity" on public.user_activity
  for insert to authenticated with check ((select auth.uid()) = user_id);

create table if not exists public.visit_checkins (
  user_id uuid not null references auth.users(id) on delete cascade,
  seal_id text not null check (length(seal_id) between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, seal_id)
);
alter table public.visit_checkins enable row level security;
grant select, insert on public.visit_checkins to authenticated;
drop policy if exists "Travelers read own checkins" on public.visit_checkins;
create policy "Travelers read own checkins" on public.visit_checkins
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Travelers record own checkins" on public.visit_checkins;
create policy "Travelers record own checkins" on public.visit_checkins
  for insert to authenticated with check ((select auth.uid()) = user_id);

create table if not exists public.mvp_feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  locale text not null default 'pt' check (locale in ('pt', 'en', 'es')),
  answers jsonb not null check (
    jsonb_typeof(answers) = 'object'
    and octet_length(answers::text) <= 10000
  )
);
alter table public.mvp_feedback enable row level security;
grant select, insert on public.mvp_feedback to authenticated;
drop policy if exists "Travelers submit own MVP feedback" on public.mvp_feedback;
create policy "Travelers submit own MVP feedback" on public.mvp_feedback
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Travelers read own MVP feedback" on public.mvp_feedback;
create policy "Travelers read own MVP feedback" on public.mvp_feedback
  for select to authenticated using ((select auth.uid()) = user_id);
