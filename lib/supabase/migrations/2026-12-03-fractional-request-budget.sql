-- URGENT. shipping_requests.budget must hold cents, like proposed_price.
-- Date: 2026-12-03
--
-- Booking a traveller straight from /envoyer (InstantBookModal) creates a
-- shipping_request with budget = the total the sender pays, e.g. 23.50 € for
-- a 20 € traveller. The column was `integer`, so Postgres refused the insert
-- ("invalid input syntax for type integer: \"23.5\"") AFTER Stripe had
-- authorised the card: the sender saw "Échec de la création", no booking was
-- made, and the amount stayed on hold on their card.
--
-- 2026-09-13-fractional-prices.sql widened booking_intents.proposed_price and
-- matches.agreed_compensation but missed this column, which the same flow
-- writes one step earlier.
--
-- Apply on the live Supabase database (SQL editor). Idempotent — safe to re-run.

alter table public.shipping_requests
  alter column budget type numeric(10,2);

alter table public.shipping_requests
  drop constraint if exists shipping_requests_budget_check;
alter table public.shipping_requests
  add constraint shipping_requests_budget_check
  check (budget >= 0);
