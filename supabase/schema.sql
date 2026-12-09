-- Ejecutar completo en Supabase > SQL Editor

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category_id uuid references categories(id) on delete set null,
  disciplines text not null default '',
  description text not null default '',
  cover_url text,
  blocks jsonb not null default '[]'::jsonb,   -- [{id, type:'image'|'video', url}]
  published boolean not null default true,
  featured boolean not null default false,      -- aparece en el slider de la Home
  hero_url text,                                -- imagen horizontal opcional para el slider
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists about (
  id int primary key default 1 check (id = 1),
  grid_columns int not null default 4 check (grid_columns between 3 and 5),
  intro text not null default '',
  services text[] not null default '{}',
  clients text[] not null default '{}',
  email text not null default '',
  whatsapp text not null default '',
  whatsapp_message text not null default 'Hi! I found your website and I would like to know more.',
  socials jsonb not null default '[]'::jsonb,   -- [{label, url}]
  images text[] not null default '{}'
);
insert into about (id) values (1) on conflict do nothing;

alter table categories enable row level security;
alter table projects enable row level security;
alter table about enable row level security;

create policy "public read categories" on categories for select using (true);
create policy "public read published projects" on projects for select using (published or auth.role() = 'authenticated');
create policy "public read about" on about for select using (true);
create policy "admin write categories" on categories for all to authenticated using (true) with check (true);
create policy "admin write projects" on projects for all to authenticated using (true) with check (true);
create policy "admin write about" on about for all to authenticated using (true) with check (true);

-- Storage: bucket público "media"
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
create policy "admin upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "admin update media" on storage.objects for update to authenticated using (bucket_id = 'media');
create policy "admin delete media" on storage.objects for delete to authenticated using (bucket_id = 'media');

-- alter table about add column if not exists grid_columns int not null default 4 check (grid_columns between 3 and 5);
-- alter table about add column if not exists whatsapp text not null default '';
-- alter table about add column if not exists whatsapp_message text not null default '';
-- alter table about add column if not exists socials jsonb not null default '[]'::jsonb;
-- alter table projects add column if not exists featured boolean not null default false;
-- alter table projects add column if not exists hero_url text;
