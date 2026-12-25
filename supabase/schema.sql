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
-- Profiles: one row per registered user, created by the database when they sign up.
-- People can read and update only their own row. The browser can't create rows, delete them or choose
-- whose row it is: the id always comes from auth.users. The email stays in auth.users.
-- =========================================================
create table if not exists public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  full_name            text check (char_length(btrim(full_name)) between 1 and 80),
  avatar_url           text check (avatar_url ~* '^https://[^[:space:]]+$' and char_length(avatar_url) <= 500),
  current_status       text check (current_status in ('student', 'recent_graduate', 'working_professional', 'career_switcher')),
  target_role          text check (target_role in ('ai_engineer', 'ml_engineer', 'genai_engineer', 'data_scientist', 'data_analyst', 'other')),
  experience_level     text check (experience_level in ('beginner', 'intermediate', 'advanced')),
  skills               text[] not null default '{}'
                       check (cardinality(skills) <= 30 and array_position(skills, null) is null and char_length(array_to_string(skills, '')) <= 1200),
  github_url           text check (github_url ~* '^https://([a-z0-9-]+\.)?github\.com/[^[:space:]]+$' and char_length(github_url) <= 200),
  linkedin_url         text check (linkedin_url ~* '^https://([a-z0-9-]+\.)?linkedin\.com/[^[:space:]]+$' and char_length(linkedin_url) <= 300),
  college              text check (char_length(college) <= 120),
  onboarding_completed boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  -- The four required fields are empty until onboarding, and can't be empty after it.
  constraint onboarded_profiles_are_filled_in check (not onboarding_completed or
    (full_name is not null and current_status is not null and target_role is not null and experience_level is not null))
);
alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- No insert or delete, and id, created_at and updated_at can't be written from the browser.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, avatar_url, current_status, target_role, experience_level, skills,
  github_url, linkedin_url, college, onboarding_completed) on public.profiles to authenticated;
grant all on public.profiles to service_role;

create or replace function public.touch_profile() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists touch_profile on public.profiles;
create trigger touch_profile before update on public.profiles
  for each row execute function public.touch_profile();

-- Creates the profile. Google sends a name and photo, which are used as a starting point. That data can be
-- set by the person signing up, so anything that wouldn't fit the table is dropped rather than blocking the sign-up.
create or replace function public.create_profile_for(uid uuid, meta jsonb) returns void
  language sql security definer set search_path = '' as $$
  insert into public.profiles (id, full_name, avatar_url)
  select uid,
    nullif(btrim(left(btrim(coalesce(meta ->> 'full_name', meta ->> 'name', '')), 80)), ''),
    case when meta ->> 'avatar_url' ~* '^https://[^[:space:]]+$' and char_length(meta ->> 'avatar_url') <= 500
      then meta ->> 'avatar_url' end
  on conflict (id) do nothing
$$;
revoke all on function public.create_profile_for(uuid, jsonb) from public, anon, authenticated;

create or replace function public.create_profile_on_signup() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  perform public.create_profile_for(new.id, new.raw_user_meta_data);
  return new;
end $$;
revoke all on function public.create_profile_on_signup() from public, anon, authenticated;
drop trigger if exists create_profile_on_signup on auth.users;
create trigger create_profile_on_signup after insert on auth.users
  for each row execute function public.create_profile_on_signup();

-- People who signed up before profiles existed get one too.
do $$
begin
  perform public.create_profile_for(u.id, u.raw_user_meta_data)
    from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id);
end $$;

-- Profile pictures: each person can write only inside a folder named after their own user id.
-- Pictures open for anyone who has the exact link (like Google's photos do); the folder can't be listed.
-- If this part isn't allowed on your project, the rest of the file still runs and only photo upload stays off.
do $$
begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('avatars', 'avatars', true, 1048576, '{image/jpeg}')
    on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
  drop policy if exists "people manage own avatar" on storage.objects;
  create policy "people manage own avatar" on storage.objects for all to authenticated
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
    with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
exception when insufficient_privilege or undefined_table or invalid_schema_name or undefined_function then
  raise warning 'Photo upload is not set up: %', sqlerrm;
end $$;

-- =========================================================
-- Bounties: admins post a challenge, Pro members enter, admins pick winners and mark who got hired.
-- Everyone can read live bounties. Entries and emails are visible only to the person who entered and to admins.
-- =========================================================
create table if not exists public.bounties (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) between 1 and 100),
  brief       text not null check (char_length(btrim(brief)) between 1 and 3000),
  judging     text not null default '' check (char_length(judging) <= 1000),
  prize       text not null check (char_length(btrim(prize)) between 1 and 120),
  company     text not null default '' check (char_length(company) <= 80),       -- who set it or is hiring
  hiring_role text not null default '' check (char_length(hiring_role) <= 100),  -- empty = no job attached
  link        text not null default '' check (link = '' or (link ~* '^https://' and char_length(link) <= 500)),
  deadline    timestamptz not null,
  live        boolean not null default true,                                     -- false = hidden from the site
  created_at  timestamptz not null default now()
);
alter table public.bounties enable row level security;
drop policy if exists "anyone reads live bounties" on public.bounties;
create policy "anyone reads live bounties" on public.bounties for select using (live);
drop policy if exists "admins manage bounties" on public.bounties;
create policy "admins manage bounties" on public.bounties for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create table if not exists public.bounty_entries (
  id         uuid primary key default gen_random_uuid(),
  bounty_id  uuid not null references public.bounties (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  email      text not null default (auth.jwt() ->> 'email'),
  name       text not null check (char_length(btrim(name)) between 1 and 80),
  work_url   text not null check (work_url ~* '^https://' and char_length(work_url) <= 500),
  note       text not null check (char_length(btrim(note)) between 1 and 1000),
  hire_ok    boolean not null default false,   -- they agreed to share this entry and their email with the hiring company
  won        boolean not null default false,
  hired      boolean not null default false,
  created_at timestamptz not null default now(),
  unique (bounty_id, user_id)
);
alter table public.bounty_entries enable row level security;

-- Entrants fill in only these columns. Who they are, their email and the result come from the server.
revoke all on public.bounty_entries from anon, authenticated;
grant select on public.bounty_entries to authenticated;
grant insert (bounty_id, name, work_url, note, hire_ok) on public.bounty_entries to authenticated;
grant update (name, work_url, note, hire_ok) on public.bounty_entries to authenticated;

-- True when the signed-in person has Pro right now (bought, granted or beta).
create or replace function public.has_pro() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.entitlements e
    where e.email = lower(auth.jwt() ->> 'email') and e.pro and (e.expires_at is null or e.expires_at > now()))
$$;
revoke all on function public.has_pro() from public, anon;
grant execute on function public.has_pro() to authenticated;

create or replace function public.bounty_is_open(bid uuid) returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bounties b where b.id = bid and b.live and b.deadline > now())
$$;
revoke all on function public.bounty_is_open(uuid) from public, anon;
grant execute on function public.bounty_is_open(uuid) to authenticated;

drop policy if exists "see own entries" on public.bounty_entries;
create policy "see own entries" on public.bounty_entries for select to authenticated
  using (auth.uid() = user_id or public.is_admin());
drop policy if exists "pro members enter open bounties" on public.bounty_entries;
create policy "pro members enter open bounties" on public.bounty_entries for insert to authenticated
  with check (auth.uid() = user_id and public.has_pro() and public.bounty_is_open(bounty_id));
drop policy if exists "edit own entry until the deadline" on public.bounty_entries;
create policy "edit own entry until the deadline" on public.bounty_entries for update to authenticated
  using (auth.uid() = user_id and public.bounty_is_open(bounty_id))
  with check (auth.uid() = user_id and public.bounty_is_open(bounty_id));

-- Only admins can record a result, and only through this function.
create or replace function public.set_bounty_result(entry uuid, is_winner boolean, is_hired boolean) returns void
  language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  update public.bounty_entries set won = is_winner, hired = is_hired where id = entry;
end $$;
revoke all on function public.set_bounty_result(uuid, boolean, boolean) from public, anon;
grant execute on function public.set_bounty_result(uuid, boolean, boolean) to authenticated;

-- Public results: name and project link of people who won or got hired. No emails, notes or user ids.
-- It runs as the view owner on purpose, so visitors can read these columns without reading the entries.
create or replace view public.bounty_winners as
  select e.bounty_id, e.name, e.work_url, e.won, e.hired
  from public.bounty_entries e join public.bounties b on b.id = e.bounty_id
  where b.live and (e.won or e.hired);
revoke all on public.bounty_winners from anon, authenticated;
grant select on public.bounty_winners to anon, authenticated;

-- =========================================================
-- Interview practice: which problems a person solved, and the public ranking.
-- Answers are checked in the browser, so the ranking is for motivation. Don't attach prizes to it.
-- The points live here, so nobody can send their own. A name shows only if the person joins the ranking.
-- =========================================================
create table if not exists public.practice_problems (
  id     text primary key,
  points int not null check (points between 1 and 100)
);
alter table public.practice_problems enable row level security;   -- no policies: only the functions below read it
insert into public.practice_problems (id, points) values
  ('cosine-top-k', 10), ('markdown-chunks', 20), ('bm25', 20), ('rank-fusion', 10),
  ('semantic-cache', 20), ('softmax-cross-entropy', 10), ('causal-attention', 20), ('multi-head-attention', 40),
  ('top-k-top-p', 20), ('bpe', 20), ('kv-cache', 40), ('beam-search', 40),
  ('k-means', 20), ('logistic-regression', 20), ('streaming-entropy', 20), ('retrieval-metrics', 10),
  ('judge-agreement', 10), ('roc-auc', 20), ('ab-test', 20), ('tool-arguments', 10),
  ('retry-backoff', 10), ('agent-loop', 20), ('token-budget', 20), ('json-from-text', 20),
  ('duplicate-files', 10), ('rate-limiter', 20), ('lru-cache', 20), ('time-kv', 20),
  ('spreadsheet-cycles', 20), ('batch-requests', 20), ('db-transactions', 40), ('gpu-credits', 40),
  ('sql-second-salary', 10), ('sql-above-manager', 10), ('sql-latest-row', 10), ('sql-heavy-callers', 10),
  ('sql-ctr', 10), ('sql-top-three', 20), ('sql-third-order', 20), ('sql-rolling-average', 20),
  ('sql-funnel', 20), ('sql-prompt-versions', 20), ('sql-retention', 40), ('sql-streaks', 40),
  ('sql-double-charge', 40)
on conflict (id) do update set points = excluded.points;

create table if not exists public.practice_solves (
  user_id   uuid not null references auth.users (id) on delete cascade,
  problem   text not null references public.practice_problems (id) on delete cascade,
  solved_at timestamptz not null default now(),
  primary key (user_id, problem)
);
create index if not exists practice_solves_when on public.practice_solves (solved_at);
alter table public.practice_solves enable row level security;
revoke all on public.practice_problems, public.practice_solves from anon, authenticated;

create table if not exists public.practice_names (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null check (name ~ '^[A-Za-z0-9][A-Za-z0-9 _-]{1,18}[A-Za-z0-9]$'),
  created_at timestamptz not null default now()
);
create unique index if not exists practice_names_once on public.practice_names (lower(name));
alter table public.practice_names enable row level security;
revoke all on public.practice_names from anon, authenticated;

-- Save solved problems for the signed-in person. Unknown ids are ignored and solving twice changes nothing.
create or replace function public.log_solves(problems text[]) returns void
  language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Log in first' using errcode = '42501'; end if;
  insert into public.practice_solves (user_id, problem)
    select auth.uid(), p.id from public.practice_problems p where p.id = any (problems)
    on conflict do nothing;
end $$;

-- Join the ranking or change the name shown. An empty name leaves the ranking.
create or replace function public.set_practice_name(new_name text) returns void
  language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Log in first' using errcode = '42501'; end if;
  if coalesce(btrim(new_name), '') = '' then
    delete from public.practice_names where user_id = auth.uid();
  else
    insert into public.practice_names (user_id, name) values (auth.uid(), btrim(new_name))
      on conflict (user_id) do update set name = excluded.name;
  end if;
end $$;

-- The top 50 of the last 7 days or of all time, plus the caller's own row. No user ids or emails.
create or replace function public.practice_board(this_week boolean default false)
  returns table (place bigint, name text, points bigint, solved bigint, me boolean)
  language sql stable security definer set search_path = public as $$
  with totals as (
    select n.user_id, n.name, sum(p.points) as points, count(*) as solved, max(s.solved_at) as reached
    from public.practice_names n
    join public.practice_solves s on s.user_id = n.user_id
    join public.practice_problems p on p.id = s.problem
    where not this_week or s.solved_at > now() - interval '7 days'
    group by n.user_id, n.name
  ), ranked as (
    select row_number() over (order by t.points desc, t.reached, t.name) as place, t.* from totals t
  )
  select r.place, r.name, r.points, r.solved, coalesce(r.user_id = auth.uid(), false) as me
  from ranked r where r.place <= 50 or r.user_id = auth.uid() order by r.place
$$;

create or replace function public.my_practice_name() returns text
  language sql stable security definer set search_path = public as $$
  select name from public.practice_names where user_id = auth.uid()
$$;

revoke all on function public.log_solves(text[]), public.set_practice_name(text), public.my_practice_name(),
  public.practice_board(boolean) from public, anon, authenticated;
grant execute on function public.log_solves(text[]), public.set_practice_name(text), public.my_practice_name() to authenticated;
grant execute on function public.practice_board(boolean) to anon, authenticated;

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
  public.entitlements, public.experiments, public.exp_events, public.waitlist,
  public.bounties, public.bounty_entries,
  public.practice_problems, public.practice_solves, public.practice_names to service_role;
grant select on public.bounties to anon, authenticated;
grant insert, update, delete on public.bounties to authenticated;
