-- Run in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run again: it creates what is missing and never drops a table or deletes data.
-- One row per user holding their saved progress (roadmap, tracker, Pro key, settings).

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

-- Each signed-in user can only see and change their own row.
drop policy if exists "read own progress" on public.progress;
create policy "read own progress"   on public.progress for select using (auth.uid() = user_id);
drop policy if exists "insert own progress" on public.progress;
create policy "insert own progress" on public.progress for insert with check (auth.uid() = user_id);
drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "delete own progress" on public.progress;
create policy "delete own progress" on public.progress for delete using (auth.uid() = user_id);

-- Handy view for sending club invites: everyone who has signed in, newest first.
-- Only visible to you in the dashboard (service role), never to site visitors.
create or replace view public.club_members as
  select u.email, u.created_at as joined_at, p.updated_at as last_active
  from auth.users u left join public.progress p on p.user_id = u.id
  order by u.created_at desc;
revoke all on public.club_members from anon, authenticated;

-- =========================================================
-- Referral Wizards: people inside companies offer referrals, job seekers ask.
-- Wizards' emails are never public. A seeker's email is visible only to the wizard they ask.
-- =========================================================

create table if not exists public.referrers (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  company      text not null check (char_length(company) between 1 and 80),
  team         text not null check (char_length(team) between 1 and 120),
  roles        text[] not null default '{}' check (cardinality(roles) <= 10),
  location     text not null default '' check (char_length(location) <= 80),
  levels       text not null default 'Any level' check (char_length(levels) <= 40),
  looking_for  text not null default '' check (char_length(looking_for) <= 500),
  open         boolean not null default true,
  created_at   timestamptz not null default now()
);
alter table public.referrers enable row level security;
-- Wizards manage only their own cards. Nobody else can read this table directly.
drop policy if exists "wizards manage own cards" on public.referrers;
create policy "wizards manage own cards" on public.referrers for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.referral_requests (
  id           uuid primary key default gen_random_uuid(),
  referrer_id  uuid not null references public.referrers (id) on delete cascade,
  seeker_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  seeker_email text not null default (auth.jwt() ->> 'email'),
  name         text not null check (char_length(name) between 1 and 80),
  job_url      text not null check (job_url ~* '^https://' and char_length(job_url) <= 500),
  resume_url   text not null check (resume_url ~* '^https://' and char_length(resume_url) <= 500),
  pitch        text not null check (char_length(pitch) between 1 and 600),
  status       text not null default 'new' check (status in ('new', 'referred', 'declined')),
  created_at   timestamptz not null default now(),
  unique (referrer_id, seeker_id)
);
alter table public.referral_requests enable row level security;

-- Seekers can only fill in these columns. Who they are, their email and the status come from the server.
revoke insert, update on public.referral_requests from anon, authenticated;
grant insert (referrer_id, name, job_url, resume_url, pitch) on public.referral_requests to authenticated;
grant update (status) on public.referral_requests to authenticated;

-- True when the card is open and isn't the asker's own. Runs as the owner so it can see every card.
create or replace function public.wizard_is_open(rid uuid) returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.referrers r where r.id = rid and r.open and r.user_id <> auth.uid())
$$;
revoke all on function public.wizard_is_open(uuid) from public;
grant execute on function public.wizard_is_open(uuid) to authenticated;

-- How many asks the signed-in person sent in the last 30 days. Runs as the owner, because a rule on
-- referral_requests can't read referral_requests itself (Postgres stops that as infinite recursion).
create or replace function public.my_recent_asks() returns int
  language sql stable security definer set search_path = public as $$
  select count(*)::int from public.referral_requests q
  where q.seeker_id = auth.uid() and q.created_at > now() - interval '30 days'
$$;
revoke all on function public.my_recent_asks() from public;
grant execute on function public.my_recent_asks() to authenticated;

drop policy if exists "seekers see own asks" on public.referral_requests;
create policy "seekers see own asks" on public.referral_requests for select
  using (auth.uid() = seeker_id);
drop policy if exists "wizards see asks to them" on public.referral_requests;
create policy "wizards see asks to them" on public.referral_requests for select
  using (exists (select 1 from public.referrers r where r.id = referrer_id and r.user_id = auth.uid()));
-- At most 5 asks per person every 30 days (the site lets free accounts send 1).
drop policy if exists "seekers ask open wizards" on public.referral_requests;
create policy "seekers ask open wizards" on public.referral_requests for insert
  with check (
    auth.uid() = seeker_id
    and public.wizard_is_open(referrer_id)
    and public.my_recent_asks() < 5);
drop policy if exists "wizards answer asks" on public.referral_requests;
create policy "wizards answer asks" on public.referral_requests for update
  using (exists (select 1 from public.referrers r where r.id = referrer_id and r.user_id = auth.uid()))
  with check (exists (select 1 from public.referrers r where r.id = referrer_id and r.user_id = auth.uid()));

-- The public board: open cards and how many people each wizard has referred. No emails, no user ids.
-- It runs as the view owner on purpose, so visitors can read these safe columns without reading the tables.
create or replace view public.referral_board as
  select r.id, r.display_name, r.company, r.team, r.roles, r.location, r.levels, r.looking_for, r.created_at,
         (select count(*) from public.referral_requests q where q.referrer_id = r.id and q.status = 'referred')::int as referred
  from public.referrers r
  where r.open;
grant select on public.referral_board to anon, authenticated;

-- =========================================================
-- Access control: who gets Pro, beta features and A/B test variants.
-- Rows are keyed by email, so you can grant access before someone signs up.
-- =========================================================

-- Admins can see and change everyone's access from the site's Admin tab.
-- Add yourself once:  insert into public.admins (email) values ('you@example.com');
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;
create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where a.email = lower(auth.jwt() ->> 'email'))
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
drop policy if exists "admins see admins" on public.admins;
create policy "admins see admins" on public.admins for select using (public.is_admin());

create table if not exists public.entitlements (
  email       text primary key check (email = lower(email) and email like '%@%'),
  pro         boolean not null default false,
  source      text not null default 'grant' check (source in ('grant', 'purchase', 'beta')),
  flags       text[] not null default '{}',             -- beta features, e.g. {'beta', 'new-match'}
  variants    jsonb not null default '{}'::jsonb,       -- forced A/B variants, e.g. {"hero_cta": "B"}
  expires_at  timestamptz,                              -- null = no end date
  note        text not null default '' check (char_length(note) <= 200),
  order_ref   text,                                     -- payment provider subscription or order id
  updated_at  timestamptz not null default now()
);
alter table public.entitlements enable row level security;
-- Everyone can read only their own row; only admins can change anything.
-- Purchases are written by the payment webhook with the service role key, which bypasses these rules.
drop policy if exists "read own access" on public.entitlements;
create policy "read own access" on public.entitlements for select
  using (email = lower(auth.jwt() ->> 'email') or public.is_admin());
drop policy if exists "admins manage access" on public.entitlements;
create policy "admins manage access" on public.entitlements for all
  using (public.is_admin()) with check (public.is_admin());

create table if not exists public.experiments (
  key         text primary key check (key ~ '^[a-z0-9_]{2,40}$'),
  description text not null default '',
  variants    text[] not null default '{A,B}' check (cardinality(variants) between 2 and 4),
  rollout     int not null default 100 check (rollout between 0 and 100),   -- % of signed-in users in the test
  enabled     boolean not null default true,
  created_at  timestamptz not null default now()
);
alter table public.experiments enable row level security;
drop policy if exists "anyone reads experiments" on public.experiments;
create policy "anyone reads experiments" on public.experiments for select using (true);
drop policy if exists "admins manage experiments" on public.experiments;
create policy "admins manage experiments" on public.experiments for all
  using (public.is_admin()) with check (public.is_admin());

-- What each person in a test did, to compare variants. Users can only add their own events.
create table if not exists public.exp_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  experiment  text not null references public.experiments (key) on delete cascade,
  variant     text not null check (char_length(variant) <= 20),
  event       text not null check (event ~ '^[a-z0-9_]{2,40}$'),
  created_at  timestamptz not null default now()
);
alter table public.exp_events enable row level security;
revoke insert on public.exp_events from anon, authenticated;
grant insert (experiment, variant, event) on public.exp_events to authenticated;
drop policy if exists "users log own events" on public.exp_events;
create policy "users log own events" on public.exp_events for insert with check (auth.uid() = user_id);
drop policy if exists "admins read events" on public.exp_events;
create policy "admins read events" on public.exp_events for select using (public.is_admin());

-- Results per experiment and variant: people exposed and people who did each event.
create or replace view public.exp_results as
  select experiment, variant, event, count(distinct user_id)::int as people
  from public.exp_events group by experiment, variant, event;
revoke all on public.exp_results from anon, authenticated;
-- Admins read results through this function (the view itself stays private).
create or replace function public.experiment_results() returns setof public.exp_results
  language sql stable security definer set search_path = public as $$
  select * from public.exp_results where public.is_admin()
$$;
revoke all on function public.experiment_results() from public;
grant execute on function public.experiment_results() to authenticated;

-- =========================================================
-- Waitlist: anyone can join (no login needed); only admins can read it.
-- =========================================================
create table if not exists public.waitlist (
  email      text primary key check (email = lower(email) and email like '%_@_%.__%' and char_length(email) <= 200),
  role       text not null default '' check (char_length(role) <= 60),
  source     text not null default 'site' check (char_length(source) <= 40),
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
revoke all on public.waitlist from anon, authenticated;
grant insert (email, role, source) on public.waitlist to anon, authenticated;
drop policy if exists "anyone can join the waitlist" on public.waitlist;
create policy "anyone can join the waitlist" on public.waitlist for insert to anon, authenticated with check (true);
drop policy if exists "admins read the waitlist" on public.waitlist;
create policy "admins read the waitlist" on public.waitlist for select using (public.is_admin());
grant select on public.waitlist to authenticated;

-- =========================================================
-- AI feedback usage: one row per AI resume or mock review (no resume or answer text is kept).
-- Written by the ai-feedback edge function with the service role; people can read their own count.
-- =========================================================
create table if not exists public.ai_usage (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('resume', 'mock')),
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_user_time on public.ai_usage (user_id, created_at desc);
alter table public.ai_usage enable row level security;
drop policy if exists "read own ai usage" on public.ai_usage;
create policy "read own ai usage" on public.ai_usage for select using (user_id = auth.uid() or public.is_admin());
revoke all on public.ai_usage from anon, authenticated;
grant select on public.ai_usage to authenticated;

-- =========================================================
-- Data API access. Since 2026 Supabase no longer grants the site's roles access to new tables
-- automatically, so each table lists what the browser (anon / authenticated) and the payment
-- webhook (service_role) may touch. Row level security above still decides which rows.
-- =========================================================
grant select, insert, update, delete on public.progress to authenticated;
grant select, insert, update, delete on public.referrers to authenticated;
grant select on public.referral_requests to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.entitlements to authenticated;
grant select on public.experiments to anon, authenticated;
grant insert, update, delete on public.experiments to authenticated;
grant select on public.exp_events to authenticated;
grant all on public.progress, public.referrers, public.referral_requests, public.admins,
  public.entitlements, public.experiments, public.exp_events, public.waitlist, public.ai_usage to service_role;
