-- Portfolio starter schema with Row Level Security (RLS)

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  organization text not null,
  start_date date not null,
  end_date date,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  achieved_on date,
  link text,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'General',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_and_interests (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  status text not null default 'currently_learning'
    check (status in ('currently_learning', 'interested_in', 'completed')),
  notes text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on all tables
alter table public.experience enable row level security;
alter table public.achievements enable row level security;
alter table public.skills enable row level security;
alter table public.learning_and_interests enable row level security;

-- Public read-only access for portfolio visitors
create policy "Public can read experience"
  on public.experience for select using (true);

create policy "Public can read achievements"
  on public.achievements for select using (true);

create policy "Public can read skills"
  on public.skills for select using (true);

create policy "Public can read learning_and_interests"
  on public.learning_and_interests for select using (true);
