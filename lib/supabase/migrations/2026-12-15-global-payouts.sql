-- Migration: pay travellers outside Europe through Stripe Global Payouts
-- Date: 2026-12-15
--
-- Apply on the live Supabase database (SQL editor) BEFORE switching the feature
-- on (NEXT_PUBLIC_GLOBAL_PAYOUTS=1). Additive and idempotent. While the switch
-- is off the code never reads these tables.
--
-- Stripe Connect cannot reach a Moroccan, Tunisian or Senegalese bank account
-- from a UK platform. Global Payouts can, as a separate product: a "recipient"
-- with a bank account, paid from a pre-funded balance.

begin;

-- One bank destination per traveller. NO ACCOUNT NUMBER here: it goes to
-- Stripe, and only the last four characters and Stripe's fingerprint come back.
create table if not exists public.global_payout_recipients (
  user_id             uuid primary key references public.profiles(id) on delete cascade,
  stripe_recipient_id text not null,
  payout_method_id    text not null,
  country             text not null,
  currency            text not null,
  full_name           text,
  phone               text,
  bank_name           text,
  bank_last4          text,
  bank_fingerprint    text,
  -- pending : Stripe is still checking; active : payable;
  -- rejected: the bank refused a payment, new details are needed.
  status              text not null default 'pending'
                      check (status in ('pending', 'active', 'rejected')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists global_payout_recipients_fingerprint_idx
  on public.global_payout_recipients (bank_fingerprint)
  where bank_fingerprint is not null;

-- One row per ATTEMPT to pay a booking.
create table if not exists public.global_payouts (
  id                  uuid primary key default gen_random_uuid(),
  booking_intent_id   uuid not null references public.booking_intents(id) on delete restrict,
  user_id             uuid references public.profiles(id) on delete set null,
  recipient_id        text not null,
  payout_method_id    text not null,
  currency            text not null,
  -- All EUR cents. send = what leaves for the traveller, after the bank fee.
  send_cents          integer not null,
  bank_fee_cents      integer not null,
  jibly_fee_cents     integer not null,
  -- Moved from the payments balance to the Global Payouts balance.
  funding_cents       integer not null,
  funding_payout_id   text,
  funding_attempt     integer not null default 0,
  payout_intent_id    text unique,
  outbound_payment_id text,
  -- funding      : money on its way to the Global Payouts balance
  -- sending      : Stripe has the payment order
  -- posted       : sent to the bank
  -- failed / returned : did not arrive; owed again
  -- needs_review : stopped for a human, never retried alone
  status              text not null default 'funding'
                      check (status in ('funding','sending','posted','failed','returned','needs_review')),
  failure_reason      text,
  -- What came back to the Global Payouts balance, reused by the next attempt.
  recovered_cents     integer not null default 0,
  credited_amount     integer,
  posted_at           timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- THE guard against paying twice: one live attempt per booking, in the database.
create unique index if not exists global_payouts_one_live_per_booking
  on public.global_payouts (booking_intent_id)
  where status in ('funding', 'sending', 'posted', 'needs_review');

create index if not exists global_payouts_status_idx
  on public.global_payouts (status, created_at);

-- Server only.
alter table public.global_payout_recipients enable row level security;
alter table public.global_payouts enable row level security;
revoke all on public.global_payout_recipients from anon, authenticated;
revoke all on public.global_payouts from anon, authenticated;

commit;

-- Check: both should be 0 on a first run.
select
  (select count(*) from public.global_payout_recipients) as recipients,
  (select count(*) from public.global_payouts) as payouts;
