-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- One row per user holding their saved progress (roadmap, tracker, Pro key, settings).

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

-- Each signed-in user can only see and change their own row.
create policy "read own progress"   on public.progress for select using (auth.uid() = user_id);
create policy "insert own progress" on public.progress for insert with check (auth.uid() = user_id);
create policy "update own progress" on public.progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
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

create policy "seekers see own asks" on public.referral_requests for select
  using (auth.uid() = seeker_id);
create policy "wizards see asks to them" on public.referral_requests for select
  using (exists (select 1 from public.referrers r where r.id = referrer_id and r.user_id = auth.uid()));
-- At most 5 asks per person every 30 days (the site lets free accounts send 1).
create policy "seekers ask open wizards" on public.referral_requests for insert
  with check (
    auth.uid() = seeker_id
    and public.wizard_is_open(referrer_id)
    and (select count(*) from public.referral_requests q
         where q.seeker_id = auth.uid() and q.created_at > now() - interval '30 days') < 5);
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
