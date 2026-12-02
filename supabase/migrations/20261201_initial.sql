create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Natureza', 'Gastronomia', 'Cultura')),
  location text not null,
  description text,
  price_label text,
  duration_label text,
  status_label text,
  rating numeric(2,1) default 0,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_experiences (
  id uuid primary key default gen_random_uuid(),
  visitor_key text not null,
  experience_id text not null,
  created_at timestamptz not null default now(),
  unique(visitor_key, experience_id)
);

alter table public.experiences enable row level security;
alter table public.saved_experiences enable row level security;

create policy "Experiences are public to read" on public.experiences for select using (true);
create policy "Visitors manage only their saved experiences" on public.saved_experiences for all using (visitor_key = current_setting('request.headers', true)::json->>'x-visitor-key') with check (visitor_key = current_setting('request.headers', true)::json->>'x-visitor-key');
