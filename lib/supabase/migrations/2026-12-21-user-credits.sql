-- Migration: Jibly credit (a commercial gesture spent on the next booking)
-- Date: 2026-12-21
--
-- Apply on the live Supabase database (SQL editor). Additive and idempotent.
-- Until it runs, the code finds no table, sees a balance of 0 and changes nothing.
--
-- One ledger, two kinds of rows:
--   grant: the operator gave credit (/admin, "Offrir un crédit").
--   use:   credit taken off a payment, keyed on its Stripe PaymentIntent.
--          Written by /api/stripe/create-payment-intent when the intent is created.
--
-- A use row is never deleted when a booking is cancelled. The balance simply
-- stops counting it once the booking holding that payment is canceled, failed or
-- refunded in full, so every way a booking can end gives the credit back.
-- A partial refund leaves the booking 'captured': the credit stays spent.

begin;

create table if not exists public.user_credits (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles(id) on delete cascade,
  kind              text not null check (kind in ('grant', 'use')),
  amount_cents      integer not null check (amount_cents > 0 and amount_cents <= 100000),
  payment_intent_id text unique,
  reason            text,
  granted_by        uuid,
  created_at        timestamptz not null default now(),
  check ((kind = 'use') = (payment_intent_id is not null))
);

create index if not exists user_credits_user_idx on public.user_credits (user_id);

-- Server only: RLS on with no policy, and no grants to the browser roles.
alter table public.user_credits enable row level security;
revoke all on public.user_credits from anon, authenticated;

-- What the member can still spend, in cents.
create or replace function public.credit_balance(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(sum(case when c.kind = 'grant' then c.amount_cents else -c.amount_cents end), 0)::integer
  from public.user_credits c
  where c.user_id = p_user
    and (
      c.kind = 'grant'
      or not exists (
        select 1 from public.booking_intents b
        where b.payment_intent_id = c.payment_intent_id
          and b.payment_status in ('canceled', 'failed', 'refunded')
      )
    );
$$;

-- Take credit for one PaymentIntent, only if the balance still covers it.
-- Locked per member, so two checkouts opened at once cannot both spend it.
create or replace function public.reserve_credit(p_user uuid, p_intent text, p_cents integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('jibly_credit:' || p_user::text));
  if p_cents <= 0 or public.credit_balance(p_user) < p_cents then
    return false;
  end if;
  insert into public.user_credits (user_id, kind, amount_cents, payment_intent_id)
  values (p_user, 'use', p_cents, p_intent);
  return true;
end;
$$;

revoke execute on function public.credit_balance(uuid) from public, anon, authenticated;
revoke execute on function public.reserve_credit(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.credit_balance(uuid) to service_role;
grant execute on function public.reserve_credit(uuid, text, integer) to service_role;

commit;

-- ---------------------------------------------------------------------------
-- Every credit given and spent (run any time)
-- ---------------------------------------------------------------------------
-- select c.created_at, u.email, c.kind, c.amount_cents / 100.0 as euros, c.reason,
--        b.id as booking, b.payment_status
-- from public.user_credits c
-- join auth.users u on u.id = c.user_id
-- left join public.booking_intents b on b.payment_intent_id = c.payment_intent_id
-- order by c.created_at desc;
