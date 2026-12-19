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
