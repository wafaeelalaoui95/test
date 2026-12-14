-- Migration: an offer expires when its traveller's flight leaves
-- Date: 2026-12-14
--
-- Adds the cancellation reason 'offer_expired', written by
-- /api/cron/expire-offers (lib/offer-expiry.ts) when it closes a pending
-- booking whose trip has already departed. Idempotent — safe to re-run.
--
-- Order does not matter: until this is applied the job still closes those
-- offers, just without a reason (the screens then say "declined").

begin;

alter table public.booking_intents
  drop constraint if exists booking_intents_cancellation_reason_check;

alter table public.booking_intents
  add constraint booking_intents_cancellation_reason_check
  check (
    cancellation_reason is null
    or cancellation_reason in (
      'flight_cancelled', 'plans_changed', 'no_space', 'safety_concern', 'other',
      'traveler_declined', 'sender_withdrew',
      'no_longer_needed', 'sent_another_way', 'cannot_make_handover',
      'traveller_unresponsive', 'handover_not_agreed',
      -- the trip left while the offer was still unanswered
      'offer_expired'
    )
  );

commit;

-- Check after applying:
--   select pg_get_constraintdef(oid) from pg_constraint
--   where conname = 'booking_intents_cancellation_reason_check';
