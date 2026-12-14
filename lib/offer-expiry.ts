import type { SupabaseClient } from '@supabase/supabase-js';
import { getStripe } from '@/lib/stripe/server';
import { syncRequestVisibility } from '@/lib/listings';
import { hasTripDeparted } from '@/lib/trip-departure';

// =============================================================================
// An offer dies with its flight
// =============================================================================
// Every booking rides on a traveller's trip. While it is still 'pending' —
// a traveller's offer waiting on the sender, a sender's booking or price
// waiting on the traveller, a counter either way — nobody has committed both
// sides. Once that trip's plane has left, nobody can carry the parcel, so the
// offer is over: it must not be accepted, paid or countered any more.
//
// expireDepartedOffers() closes them for good (cancelled, reason
// 'offer_expired', any card hold released). It runs every few minutes from
// /api/cron/expire-offers. In between, offerTripHasLeft() is checked by every
// route that would move a pending booking forward, so the few minutes before
// the job runs are covered too.

const MAX_PER_RUN = 500;

type TripRow = {
  id: string;
  status: string;
  departure_date: string;
  flight_time: string | null;
  departure_country: string | null;
  departure_city: string | null;
};

const TRIP_COLUMNS = 'id, status, departure_date, flight_time, departure_country, departure_city';

/** True once the booking's trip has taken off (or the booking has no trip to ride on). */
export async function offerTripHasLeft(
  admin: SupabaseClient,
  tripId: string | null | undefined,
  now: Date = new Date()
): Promise<boolean> {
  if (!tripId) return false;
  const { data: trip } = await admin.from('traveler_trips').select(TRIP_COLUMNS).eq('id', tripId).maybeSingle();
  if (!trip) return false;
  return hasTripDeparted(trip as TripRow, now);
}

/**
 * Close every pending booking whose trip has already left. Returns how many
 * were closed. Safe to run as often as wanted: the update is conditional on
 * the row still being pending.
 */
export async function expireDepartedOffers(admin: SupabaseClient, now: Date = new Date()): Promise<number> {
  const { data: pending, error } = await admin
    .from('booking_intents')
    .select('id, traveler_trip_id, payment_intent_id, payment_status')
    .eq('status', 'pending')
    .not('traveler_trip_id', 'is', null)
    .limit(MAX_PER_RUN);
  if (error) {
    console.error('[offer-expiry] query failed:', error.message);
    return 0;
  }
  if (!pending?.length) return 0;

  const tripIds = [...new Set(pending.map((b) => b.traveler_trip_id as string))];
  const { data: trips } = await admin.from('traveler_trips').select(TRIP_COLUMNS).in('id', tripIds);
  const left = new Set(
    ((trips ?? []) as TripRow[]).filter((t) => hasTripDeparted(t, now)).map((t) => t.id)
  );

  const stripe = getStripe();
  let closed = 0;
  for (const b of pending) {
    if (!left.has(b.traveler_trip_id as string)) continue;

    const holdReleased = b.payment_status === 'authorized';
    const patch: Record<string, unknown> = {
      status: 'cancelled',
      price_pending_by: null,
      cancelled_at: now.toISOString(),
      cancellation_reason: 'offer_expired',
      ...(holdReleased ? { payment_status: 'canceled' } : {}),
    };
    let { data: updated, error: updErr } = await admin
      .from('booking_intents')
      .update(patch)
      .eq('id', b.id)
      .eq('status', 'pending')
      .select('id');
    if (updErr) {
      // The 'offer_expired' reason needs migration 2026-12-14-offer-expiry.sql.
      // Until it is applied, close the offer anyway, without a reason.
      console.error('[offer-expiry] %s: %s — retrying without a reason', b.id, updErr.message);
      ({ data: updated, error: updErr } = await admin
        .from('booking_intents')
        .update({ ...patch, cancellation_reason: null })
        .eq('id', b.id)
        .eq('status', 'pending')
        .select('id'));
    }
    if (updErr || !updated?.length) continue;
    closed += 1;

    // DB first, then the hold. If the release fails the authorisation lapses
    // on its own — never a charge.
    if (holdReleased && b.payment_intent_id) {
      await stripe.paymentIntents.cancel(b.payment_intent_id).catch((e: any) => {
        console.error('[offer-expiry] could not release %s: %s', b.payment_intent_id, e?.message);
      });
    }
    await syncRequestVisibility(b.id);
  }
  if (closed) console.log('[offer-expiry] closed %d offer(s) whose flight had left', closed);
  return closed;
}
