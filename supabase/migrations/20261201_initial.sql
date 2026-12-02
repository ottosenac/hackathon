create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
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

create policy "Public can read experiences" on public.experiences for select using (true);
create policy "Visitor reads own saves" on public.saved_experiences for select using (visitor_key = (coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json ->> 'x-visitor-key'));
create policy "Visitor creates own saves" on public.saved_experiences for insert with check (visitor_key = (coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json ->> 'x-visitor-key'));
create policy "Visitor deletes own saves" on public.saved_experiences for delete using (visitor_key = (coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json ->> 'x-visitor-key'));

insert into public.experiences (title, category, location, description, price_label, duration_label, status_label, rating)
values
('Cachoeira do Salto', 'Natureza', 'Urubici, SC', 'Uma pausa entre pedras, água cristalina e mata nativa.', 'R$ 15', '2–3 h', 'Aberto agora', 4.9),
('Café das Araucárias', 'Gastronomia', 'São Joaquim, SC', 'Café especial, pinhão e receitas que contam histórias da serra.', 'R$ 22–45', '1 h', 'Queridinho local', 4.8),
('Ateliê Raízes', 'Cultura', 'São Joaquim, SC', 'Cerâmica, arte e encontros com quem preserva saberes locais.', 'Gratuito', '1–2 h', 'Hoje, 14h–18h', 4.7),
('Mirante da Serra', 'Natureza', 'Bom Jardim da Serra, SC', 'Um ângulo aberto para ver a serra mudar de cor.', 'Gratuito', '1 h', 'Pôr do sol às 18h', 4.9)
on conflict (title) do nothing;
