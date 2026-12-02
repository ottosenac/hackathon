create table public.guide_routes (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guides(id) on delete cascade,
  title text not null,
  description text not null,
  duration_label text not null,
  price_label text not null,
  language text not null default 'Português',
  stops jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('guide', 'business')),
  source_id text not null,
  target_type text not null check (target_type in ('guide', 'business', 'experience')),
  target_id text not null,
  reason text not null,
  weather_condition text,
  time_start time,
  time_end time,
  created_at timestamptz not null default now()
);

alter table public.guide_routes enable row level security;
alter table public.recommendations enable row level security;
create policy "Public reads published guide routes" on public.guide_routes for select using (published = true);
create policy "Public reads recommendations" on public.recommendations for select using (true);
grant select on public.guide_routes, public.recommendations to anon;
create index guide_routes_guide_id_idx on public.guide_routes(guide_id);
create index recommendations_target_idx on public.recommendations(target_type, target_id);
