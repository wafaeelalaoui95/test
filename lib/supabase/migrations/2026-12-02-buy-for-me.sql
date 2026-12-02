-- Migration: « Achète-le pour moi » — a traveller buys an item for the sender
-- Date: 2026-12-02
--
-- Apply on the live Supabase database (SQL editor) BEFORE deploying the
-- matching app code: the app writes these columns. Idempotent — safe to re-run.
--
-- The sender posts a request with a MAXIMUM budget for the item. The budget is
-- charged with the traveller's fee (see lib/purchase.ts) and held by Jibly. The
-- traveller declares the price actually paid with a photo of the receipt
-- (/api/booking/report-purchase); at delivery they are reimbursed that price
-- and the rest of the budget is refunded to the sender (lib/stripe/payout.ts).
--
-- booking_intents rows are inserted by the browser (the traveller answering a
-- request). The budget on the booking decides how much is charged and what the
-- traveller sees, so it is NOT taken from the browser: a trigger copies it from
-- the request on insert, and the purchase columns are server-owned on update.

begin;

-- ---- Request ---------------------------------------------------------------
alter table public.shipping_requests
  add column if not exists purchase_budget_eur numeric(10,2),
  add column if not exists purchase_item_link  text;

alter table public.shipping_requests
  drop constraint if exists shipping_requests_purchase_budget_check;
alter table public.shipping_requests
  add constraint shipping_requests_purchase_budget_check
  check (purchase_budget_eur is null or (purchase_budget_eur >= 1 and purchase_budget_eur <= 300));

-- ---- Booking ---------------------------------------------------------------
alter table public.booking_intents
  add column if not exists purchase_budget_eur   numeric(10,2),
  add column if not exists purchase_item_link    text,
  add column if not exists purchase_paid_eur     numeric(10,2),
  add column if not exists purchase_receipt_url  text,
  add column if not exists purchase_reported_at  timestamptz,
  -- Unused budget refunded to the sender at delivery, in cents.
  add column if not exists purchase_refund_cents integer,
  add column if not exists purchase_refunded_at  timestamptz;

alter table public.booking_intents
  drop constraint if exists booking_intents_purchase_paid_check;
alter table public.booking_intents
  add constraint booking_intents_purchase_paid_check
  check (purchase_paid_eur is null
         or (purchase_paid_eur > 0 and purchase_paid_eur <= coalesce(purchase_budget_eur, 0)));

-- Copy the budget from the request on insert, whatever the client sent.
create or replace function public.booking_intents_copy_purchase()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.shipping_request_id is not null then
    select r.purchase_budget_eur, r.purchase_item_link
      into new.purchase_budget_eur, new.purchase_item_link
      from public.shipping_requests r
     where r.id = new.shipping_request_id;
  else
    new.purchase_budget_eur := null;
    new.purchase_item_link  := null;
  end if;
  new.purchase_paid_eur     := null;
  new.purchase_receipt_url  := null;
  new.purchase_reported_at  := null;
  new.purchase_refund_cents := null;
  new.purchase_refunded_at  := null;
  return new;
end;
$$;

drop trigger if exists booking_intents_copy_purchase_ins on public.booking_intents;
create trigger booking_intents_copy_purchase_ins
  before insert on public.booking_intents
  for each row execute function public.booking_intents_copy_purchase();

-- Purchase columns are server-owned on update (same pattern as
-- booking_intents_guard_price, 2026-11-23-guard-booking-price.sql).
create or replace function public.booking_intents_guard_purchase()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') = 'service_role'
     or current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if new.purchase_budget_eur   is distinct from old.purchase_budget_eur
  or new.purchase_item_link    is distinct from old.purchase_item_link
  or new.purchase_paid_eur     is distinct from old.purchase_paid_eur
  or new.purchase_receipt_url  is distinct from old.purchase_receipt_url
  or new.purchase_reported_at  is distinct from old.purchase_reported_at
  or new.purchase_refund_cents is distinct from old.purchase_refund_cents
  or new.purchase_refunded_at  is distinct from old.purchase_refunded_at then
    raise exception 'purchase columns are server-owned';
  end if;
  return new;
end;
$$;

drop trigger if exists booking_intents_guard_purchase_upd on public.booking_intents;
create trigger booking_intents_guard_purchase_upd
  before update on public.booking_intents
  for each row execute function public.booking_intents_guard_purchase();

commit;
