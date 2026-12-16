-- Migration: contest entries (/concours)
-- Date: 2026-12-16
--
-- Apply on the live Supabase database (SQL editor) at once: the contest is open.
-- Additive and idempotent.

begin;

create table if not exists public.contest_entries (
  id             uuid primary key default uuid_generate_v4(),
  contest_id     text not null,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  -- The trip that earned the entry, with a copy of its route: the winner's
  -- ticket is checked against what was published, even if the trip is edited.
  trip_id        uuid references public.traveler_trips(id) on delete set null,
  departure_city text not null,
  arrival_city   text not null,
  departure_date date not null,
  -- The règlement in force, and when (created_at).
  rules_version  text not null,
  created_at     timestamptz not null default now(),
  unique (contest_id, user_id)
);

-- Server only: RLS on with no policy, and no grants to the browser roles.
alter table public.contest_entries enable row level security;
revoke all on public.contest_entries from anon, authenticated;

commit;

-- ---------------------------------------------------------------------------
-- List of entries (run any time)
-- ---------------------------------------------------------------------------
-- select e.created_at, p.full_name, u.email, e.departure_city, e.arrival_city,
--        e.departure_date, t.status as trip_status
-- from public.contest_entries e
-- join public.profiles p on p.id = e.user_id
-- join auth.users u on u.id = e.user_id
-- left join public.traveler_trips t on t.id = e.trip_id
-- where e.contest_id = 'billet-2026-12'
-- order by e.created_at;

-- ---------------------------------------------------------------------------
-- CATCH-UP. Run just before the draw: records anyone who published an eligible
-- trip but closed the page before their entry was saved. Safe to run twice.
-- Someone who asked not to take part must be added to the "not in" list of the
-- draw below (deleting their entry is not enough: this query adds it back).
-- ---------------------------------------------------------------------------
-- insert into public.contest_entries
--   (contest_id, user_id, trip_id, departure_city, arrival_city, departure_date, rules_version)
-- select distinct on (t.user_id)
--   'billet-2026-12', t.user_id, t.id, t.departure_city, t.arrival_city, t.departure_date, '2026-12-v4'
-- from public.traveler_trips t
-- where t.status in ('open', 'matched', 'in_transit', 'completed')
--   and t.created_at between '2026-12-16 00:00:00+01' and '2027-02-07 23:59:59+01'
--   and t.departure_date >= '2026-12-16'
-- order by t.user_id, t.created_at
-- on conflict (contest_id, user_id) do nothing;

-- ---------------------------------------------------------------------------
-- THE DRAW. Run ONCE, on the day, and keep the result: line 1 is the winner,
-- lines 2 to 4 the substitutes, in order. Running it again draws again.
-- Leaves out closed accounts and cancelled trips. Put the e-mails of the
-- organisers and their households in the "not in" list first.
-- ---------------------------------------------------------------------------
-- select row_number() over () as rang, d.*
-- from (
--   select p.full_name, u.email, e.departure_city, e.arrival_city,
--          e.departure_date, e.id as entry_id, now() as drawn_at
--   from public.contest_entries e
--   join public.profiles p on p.id = e.user_id
--   join auth.users u on u.id = e.user_id
--   join public.traveler_trips t on t.id = e.trip_id
--   where e.contest_id = 'billet-2026-12'
--     and p.deleted_at is null
--     and t.status <> 'cancelled'
--     and u.email not in ('organisateur@example.com')
--   order by gen_random_uuid()
--   limit 4
-- ) d;
