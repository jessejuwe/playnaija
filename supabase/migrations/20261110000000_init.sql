-- PlayNaija initial schema
create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  ladder_title text not null default 'Pikin',
  coins integer not null default 100 check (coins >= 0),
  locale text not null default 'pcm',
  created_at timestamptz not null default now()
);

create table if not exists daily_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  play_date date not null,
  seed text not null,
  score integer not null,
  moves jsonb not null,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, play_date)
);

create table if not exists ladder_ratings (
  user_id uuid primary key references profiles(id) on delete cascade,
  rating integer not null default 1000,
  wins integer not null default 0,
  losses integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists shop_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  sku text not null,
  amount_kobo integer not null,
  currency text not null default 'NGN',
  provider text not null default 'paystack',
  provider_ref text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists cosmetics (
  id text primary key,
  kind text not null check (kind in ('deck', 'pass', 'cue', 'table')),
  name text not null,
  price_kobo integer not null
);

insert into cosmetics (id, kind, name, price_kobo) values
  ('night-pass', 'pass', 'Night Pass', 150000),
  ('adire-deck', 'deck', 'Adire Deck', 50000),
  ('owambe-deck', 'deck', 'Owambe Deck', 50000),
  ('gold-cue', 'cue', 'Gold Cue', 75000)
on conflict (id) do nothing;

alter table profiles enable row level security;
alter table daily_runs enable row level security;
alter table ladder_ratings enable row level security;
alter table shop_orders enable row level security;

create policy "profiles are readable" on profiles for select using (true);
create policy "profiles owner update" on profiles for update using (auth.uid() = id);
create policy "daily runs readable" on daily_runs for select using (true);
create policy "daily runs insert own" on daily_runs for insert with check (auth.uid() = user_id);
