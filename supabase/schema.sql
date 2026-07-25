-- ============================================================
-- Reward Tracker — Supabase schema
-- Run this once in Supabase SQL Editor (Project > SQL Editor > New query)
-- ============================================================

-- Profile: interests + onboarding state, one row per auth user
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  interests text[] not null default '{}',       -- e.g. ['space','movies','books']
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

-- Ideal ("idle") timetable — the template. day_of_week: 0=Sun..6=Sat, or null = every day
create table if not exists ideal_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week smallint,                          -- null = applies every day
  start_time time not null,
  end_time time not null,
  activity text not null,
  category text not null default 'general',      -- e.g. study, work, exercise, rest, hobby
  created_at timestamptz not null default now()
);

-- Actual log — what the user really did, per real calendar date
create table if not exists actual_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  start_time time not null,
  end_time time not null,
  activity text not null,
  category text not null default 'general',
  matched_ideal_id uuid references ideal_blocks(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Per-day summary: match %, xp earned that day, streak snapshot
create table if not exists day_summaries (
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  match_percent numeric not null default 0,      -- 0-100
  xp_earned integer not null default 0,
  primary key (user_id, log_date)
);

-- Rolling stats: total xp, level, streaks
create table if not exists user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_xp integer not null default 0,
  level integer not null default 1,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_log_date date,
  updated_at timestamptz not null default now()
);

-- History of rewards actually shown to the user (so we don't repeat too soon)
create table if not exists reward_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  level integer not null,
  tier integer not null,
  interest text not null,
  message text not null,
  fact text,
  shown_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security — every user only ever sees their own rows
-- ============================================================
alter table profiles enable row level security;
alter table ideal_blocks enable row level security;
alter table actual_blocks enable row level security;
alter table day_summaries enable row level security;
alter table user_stats enable row level security;
alter table reward_log enable row level security;

create policy "own profile" on profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "own ideal blocks" on ideal_blocks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own actual blocks" on actual_blocks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own day summaries" on day_summaries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own stats" on user_stats for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own rewards" on reward_log for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile + stats row when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.user_stats (user_id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
