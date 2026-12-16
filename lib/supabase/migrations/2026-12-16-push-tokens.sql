-- Migration: phones that receive push notifications (iPhone / Android app)
-- Date: 2026-12-16
--
-- Apply on the live Supabase database (SQL editor) BEFORE switching push on
-- (NEXT_PUBLIC_PUSH_PLATFORMS). Additive and idempotent. Until then nothing
-- reads or writes this table.

begin;

create table if not exists public.push_tokens (
  token      text primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  platform   text not null check (platform in ('ios', 'android')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists push_tokens_user_idx on public.push_tokens (user_id);

-- Server only: RLS on with no policy, and no grants to the browser roles.
alter table public.push_tokens enable row level security;
revoke all on public.push_tokens from anon, authenticated;

commit;
