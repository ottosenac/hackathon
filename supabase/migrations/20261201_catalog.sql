create table public.guides (
  id uuid primary key default gen_random_uuid(), name text not null, bio text not null,
  niches text[] not null default '{}', languages text[] not null default '{}',
  specialties text[] not null default '{}', price_from numeric(10,2),
  rating numeric(2,1) default 0, review_count integer default 0, city text not null,
  avatar_url text, verified boolean not null default false, created_at timestamptz not null default now()
);
create table public.businesses (
  id uuid primary key default gen_random_uuid(), name text not null, category text not null,
  city text not null, description text, price_label text, rating numeric(2,1) default 0,
  review_count integer default 0, amenities jsonb not null default '[]'::jsonb,
  access_info jsonb not null default '{}'::jsonb, image_url text, verified boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.reviews (
  id uuid primary key default gen_random_uuid(), target_type text not null, target_id text not null,
  visitor_key text not null, rating integer not null check (rating between 1 and 5),
  comment text, created_at timestamptz not null default now(), unique(target_type, target_id, visitor_key)
);
alter table public.guides enable row level security;
alter table public.businesses enable row level security;
alter table public.reviews enable row level security;
create policy "Public reads guides" on public.guides for select using (true);
create policy "Public reads businesses" on public.businesses for select using (true);
create policy "Public reads reviews" on public.reviews for select using (true);
create policy "Visitor creates reviews" on public.reviews for insert with check (visitor_key = (coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json ->> 'x-visitor-key'));
