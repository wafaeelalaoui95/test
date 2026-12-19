import { hasTripDeparted } from '@/lib/trip-departure';
import type { SupabaseClient } from '@supabase/supabase-js';
import { findCountryByName } from '@/lib/countries';
import { formatName } from '@/lib/utils';
import { emailTemplates } from '@/lib/email';
import { emailLang } from '@/lib/email/language';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';

// =============================================================================
// Trip match alerts — "someone is travelling on (or near) your route"
// =============================================================================
// A sender posts Fès → Paris and waits. Days later a traveller posts a trip.
// Until now nothing connected the two: the sender only found out if they came
// back and looked.
//
// queueMatchAlertsForTrip() runs when a trip is published and writes one row
// per open request it could serve. It never emails. The operator reviews each
// row on /admin and sends or dismisses it (app/api/admin/match-alerts).
//
// "Nearby" = same departure country, same arrival city. Only for countries
// listed below, where a sender can realistically get a document to another
// city of departure (Fès → Agadir by CTM or a friend). Across France, Lille to
// Marseille is not "nearby" in the same sense.
//
// A parcel that already has a traveller on it (offer, negotiation, chat or
// booking) gets no alert: see alreadyEngaged().
//
// "Late" = exact route, but the trip leaves up to LATE_WINDOW_DAYS after the
// sender's date. The email says so and lets them decide whether it can wait.

const NEARBY_COUNTRY_CODES = new Set(['MA']);

/** How many days after the sender's date a trip on their exact route still counts. */
export const LATE_WINDOW_DAYS = 10;

/** YYYY-MM-DD plus `days` (negative to go back). */
function shiftDate(ymd: string, days: number): string {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to`, both YYYY-MM-DD. */
function daysBetween(from: string, to: string): number {
  return Math.round(
    (new Date(`${to}T12:00:00Z`).getTime() - new Date(`${from}T12:00:00Z`).getTime()) / 86_400_000
  );
}

function sameText(a: string | null | undefined, b: string | null | undefined) {
  return (a ?? '').trim().toLowerCase() === (b ?? '').trim().toLowerCase();
}

/**
 * Which of these parcels have already had their alert email. One per parcel,
 * ever: a sender who ignored it is not asked again, whatever trips come next.
 * Throws when the check fails, so a database error can never cause a repeat.
 */
async function alreadyEmailed(admin: SupabaseClient, requestIds: string[]): Promise<Set<string>> {
  if (!requestIds.length) return new Set();
  const { data, error } = await admin
    .from('trip_match_alerts')
    .select('request_id')
    .in('request_id', requestIds)
    .eq('status', 'sent');
  if (error) throw new Error(`[match-alerts] already-emailed check failed: ${error.message}`);
  return new Set((data ?? []).map((a: any) => a.request_id));
}

/**
 * Which of these parcels already have a traveller on them: a booking, an offer
 * or a negotiation (any booking_intent not cancelled), and with it a chat.
 * shipping_requests.status stays 'pending' until a booking is accepted, so the
 * status alone would pitch another traveller to a sender already talking to one.
 *
 * Matched on the parcel itself, and also on the sender + same route: a sender
 * who booked straight from a traveller's profile has a booking with no
 * shipping_request_id, while their posted parcel is still open.
 * Throws when the check fails, so a database error never sends a wrong email.
 */
async function alreadyEngaged(
  admin: SupabaseClient,
  requests: {
    id: string;
    user_id: string;
    pickup_city: string | null;
    destination_city: string | null;
    created_at: string;
  }[]
): Promise<Set<string>> {
  if (!requests.length) return new Set();
  const { data, error } = await admin
    .from('booking_intents')
    .select('sender_id, shipping_request_id, pickup_city, destination_city, created_at, received_confirmed_at')
    .in('sender_id', [...new Set(requests.map((r) => r.user_id))])
    .neq('status', 'cancelled');
  if (error) throw new Error(`[match-alerts] engaged check failed: ${error.message}`);
  const intents = data ?? [];
  return new Set(
    requests
      .filter((r) =>
        intents.some(
          (i: any) =>
            i.shipping_request_id === r.id ||
            (i.sender_id === r.user_id &&
              sameText(i.pickup_city, r.pickup_city) &&
              sameText(i.destination_city, r.destination_city) &&
              // Only one started since this parcel was posted and not yet
              // delivered: a regular sender's past trips must not block it.
              Date.parse(i.created_at) >= Date.parse(r.created_at) &&
              !i.received_confirmed_at)
        )
      )
      .map((r) => r.id)
  );
}

export async function queueMatchAlertsForTrip(
  admin: SupabaseClient,
  tripId: string
): Promise<{ queued: number }> {
  const { data: trip } = await admin
    .from('traveler_trips')
    .select('id, user_id, departure_country, departure_city, arrival_city, departure_date, flight_time, accepted_categories, status')
    .eq('id', tripId)
    .maybeSingle();
  if (!trip || trip.status !== 'open' || hasTripDeparted(trip)) return { queued: 0 };

  const nearbyAllowed = NEARBY_COUNTRY_CODES.has(
    findCountryByName(trip.departure_country)?.code ?? ''
  );

  // Same arrival city, still open, and the trip lands before the sender's
  // deadline. The departure side is filtered below so exact and nearby come
  // out of one query.
  let query = admin
    .from('shipping_requests')
    .select('id, user_id, pickup_country, pickup_city, destination_city, item_category, created_at')
    .eq('destination_city', trip.arrival_city)
    .eq('status', 'pending')
    .gte('desired_delivery_date', trip.departure_date)
    .neq('user_id', trip.user_id)
    .limit(100);
  query = nearbyAllowed
    ? query.eq('pickup_country', trip.departure_country)
    : query.eq('pickup_city', trip.departure_city);
  const { data: onTime } = await query;

  // "Better late than never": same exact route, but the trip leaves after the
  // sender's date — by at most LATE_WINDOW_DAYS. Exact cities only: asking
  // someone to wait AND to get their parcel to another city is too much.
  // Queued as tier 'exact'; how late it is is worked out again from the dates
  // when the email is built, so nothing extra needs storing.
  const { data: late } = await admin
    .from('shipping_requests')
    .select('id, user_id, pickup_country, pickup_city, destination_city, item_category, created_at')
    .eq('destination_city', trip.arrival_city)
    .eq('pickup_city', trip.departure_city)
    .eq('status', 'pending')
    .lt('desired_delivery_date', trip.departure_date)
    .gte('desired_delivery_date', shiftDate(trip.departure_date, -LATE_WINDOW_DAYS))
    .neq('user_id', trip.user_id)
    .limit(100);
  const requests = [...(onTime ?? []), ...(late ?? [])];

  const accepted: string[] | null = Array.isArray(trip.accepted_categories) && trip.accepted_categories.length
    ? trip.accepted_categories
    : null;

  let emailed: Set<string>;
  let engaged: Set<string>;
  try {
    emailed = await alreadyEmailed(admin, requests.map((r: any) => r.id));
    engaged = await alreadyEngaged(admin, requests as any[]);
  } catch (e: any) {
    console.error(e?.message);
    return { queued: 0 };
  }

  const rows = requests
    .filter((r: any) => !emailed.has(r.id))
    // Already talking to (or booked with) a traveller: don't pitch another one.
    .filter((r: any) => !engaged.has(r.id))
    // A traveller who said "documents only" should not be pitched for keys.
    .filter((r: any) => !accepted || accepted.includes(r.item_category))
    .map((r: any) => ({
      trip_id: trip.id,
      request_id: r.id,
      sender_id: r.user_id,
      tier: sameText(r.pickup_city, trip.departure_city) ? 'exact' : 'nearby',
    }));
  if (!rows.length) return { queued: 0 };

  const { error } = await admin
    .from('trip_match_alerts')
    .upsert(rows, { onConflict: 'trip_id,request_id', ignoreDuplicates: true });
  if (error) {
    console.error('[match-alerts] queue failed:', error.message);
    return { queued: 0 };
  }
  return { queued: rows.length };
}

/**
 * Re-run the pairing for every trip still on the market.
 *
 * Publishing a trip is the only other moment alerts are queued, and that misses
 * two cases: a parcel posted AFTER the trip it could ride on (nothing fires —
 * the trip is already published), and a queue call that failed or never ran.
 * Both leave a sender waiting on a route someone is already flying. Run from
 * the admin list, so whatever the operator sees is current.
 *
 * Idempotent: the upsert ignores pairs already queued, so a dismissed alert
 * stays dismissed and a sent one is never queued twice.
 */
export async function requeueOpenTrips(admin: SupabaseClient): Promise<{ queued: number }> {
  const today = new Date().toISOString().slice(0, 10);
  const { data: trips } = await admin
    .from('traveler_trips')
    .select('id')
    .eq('status', 'open')
    .gte('departure_date', today)
    .limit(200);
  let queued = 0;
  for (const t of trips ?? []) {
    queued += (await queueMatchAlertsForTrip(admin, t.id)).queued;
  }
  return { queued };
}

/**
 * Everything the operator needs to judge one alert, and the exact email that
 * would go out. Used for the preview and for the send, so what is approved is
 * what is sent. `stale` is set when the pairing no longer makes sense (trip
 * cancelled, parcel booked) — those can only be dismissed.
 */
export async function buildMatchAlert(admin: SupabaseClient, alert: any) {
  const [{ data: trip }, { data: request }] = await Promise.all([
    admin
      .from('traveler_trips')
      .select('id, user_id, departure_city, arrival_city, departure_date, status')
      .eq('id', alert.trip_id)
      .maybeSingle(),
    admin
      .from('shipping_requests')
      .select('id, user_id, item_title, item_description, pickup_city, destination_city, desired_delivery_date, status, created_at')
      .eq('id', alert.request_id)
      .maybeSingle(),
  ]);
  if (!trip || !request) return null;

  const { data: profiles } = await admin
    .from('profiles')
    .select('id, full_name')
    .in('id', [trip.user_id, request.user_id]);
  const firstName = (id: string) => {
    const full = (profiles ?? []).find((p: any) => p.id === id)?.full_name;
    return full ? formatName(full).split(' ')[0] : null;
  };

  const { data: userRes } = await admin.auth.admin.getUserById(request.user_id);
  const toEmail = userRes?.user?.email ?? null;

  // > 0 when the trip leaves after the sender's date (see LATE_WINDOW_DAYS).
  const daysLate = Math.max(0, daysBetween(request.desired_delivery_date, trip.departure_date));

  const template = emailTemplates(emailLang(userRes?.user)).tripMatchSenderEmail({
    senderFirstName: firstName(request.user_id),
    travelerFirstName: firstName(trip.user_id),
    tier: alert.tier,
    daysLate,
    requestDate: request.desired_delivery_date,
    tripDepartureCity: trip.departure_city,
    tripArrivalCity: trip.arrival_city,
    tripDate: trip.departure_date,
    requestPickupCity: request.pickup_city,
    itemLabel: request.item_title?.trim() || request.item_description?.trim() || null,
    bookUrlPath: `/u/${trip.user_id}?book=${trip.id}`,
  });

  const stale =
    trip.status !== 'open' ||
    request.status !== 'pending' ||
    trip.departure_date < new Date().toISOString().slice(0, 10);

  return {
    id: alert.id as string,
    tier: alert.tier as 'exact' | 'nearby',
    daysLate,
    createdAt: alert.created_at as string,
    toEmail,
    stale,
    trip: `${trip.departure_city} → ${trip.arrival_city} · ${trip.departure_date}`,
    request: `${request.pickup_city} → ${request.destination_city} · avant le ${request.desired_delivery_date}`,
    template,
    requestRow: {
      id: request.id as string,
      user_id: request.user_id as string,
      pickup_city: request.pickup_city as string | null,
      destination_city: request.destination_city as string | null,
      created_at: request.created_at as string,
    },
  };
}

/**
 * Send one pending alert. Shared by the operator's "Envoyer" button and the
 * automatic sends below, so both go through the same checks.
 *
 * The row is claimed (pending → sent) before Resend is called, so a double
 * click or two overlapping runs cannot email twice; a failed send puts it back.
 *
 * One email per parcel, ever. Once it is out, the parcel's other pending alerts
 * are dismissed. An alert beyond LATE_WINDOW_DAYS is dismissed, not sent.
 */
export async function sendMatchAlert(
  admin: SupabaseClient,
  row: any
): Promise<{ ok: true } | { ok: false; reason: 'stale' | 'no_email' | 'handled' | 'send_failed' }> {
  const alert = await buildMatchAlert(admin, row);
  if (!alert || alert.stale) return { ok: false, reason: 'stale' };
  if (!alert.toEmail) return { ok: false, reason: 'no_email' };

  let emailed: Set<string>;
  let engaged: Set<string>;
  try {
    emailed = await alreadyEmailed(admin, [row.request_id]);
    engaged = await alreadyEngaged(admin, [alert.requestRow]);
  } catch (e: any) {
    console.error(e?.message);
    return { ok: false, reason: 'send_failed' };
  }
  // Checked again here, not only when queued: the sender may have started a
  // chat with a traveller between the queueing and this send.
  if (emailed.size || engaged.size || alert.daysLate > LATE_WINDOW_DAYS) {
    await admin
      .from('trip_match_alerts')
      .update({ status: 'dismissed', decided_at: new Date().toISOString() })
      .eq('id', row.id)
      .eq('status', 'pending');
    return { ok: false, reason: 'handled' };
  }

  const { data: claimed } = await admin
    .from('trip_match_alerts')
    .update({ status: 'sent', decided_at: new Date().toISOString() })
    .eq('id', row.id)
    .eq('status', 'pending')
    .select('id');
  if (!claimed?.length) return { ok: false, reason: 'handled' };

  try {
    // Resend reports a refused email in `error` rather than throwing.
    const { error } = await getResend().emails.send({
      from: FROM_EMAIL,
      to: alert.toEmail,
      subject: alert.template.subject,
      html: alert.template.html,
      text: alert.template.text,
    });
    if (error) throw new Error(error.message);
  } catch (e: any) {
    console.error('[match-alerts] send failed:', e?.message);
    await admin
      .from('trip_match_alerts')
      .update({ status: 'pending', decided_at: null })
      .eq('id', row.id);
    return { ok: false, reason: 'send_failed' };
  }

  await admin
    .from('trip_match_alerts')
    .update({ status: 'dismissed', decided_at: new Date().toISOString() })
    .eq('request_id', row.request_id)
    .eq('status', 'pending');
  return { ok: true };
}

// Bounded so one bad run cannot turn into a mass mailing.
const AUTO_SEND_MAX_PER_RUN = 50;

/**
 * Email exact-route alerts without waiting for the operator — on time or up to
 * LATE_WINDOW_DAYS late. "Nearby" alerts are never sent here: whether someone
 * can get a parcel to another city is a judgement call, so those stay on
 * /admin for a human.
 *
 * Stale pairings (trip cancelled or gone, parcel booked) are left pending for
 * the operator to dismiss rather than dismissed silently.
 */
export async function autoSendExactAlerts(
  admin: SupabaseClient,
  opts: { tripId?: string } = {}
): Promise<{ sent: number }> {
  let q = admin
    .from('trip_match_alerts')
    .select('*')
    .eq('status', 'pending')
    .eq('tier', 'exact')
    .order('created_at', { ascending: true })
    .limit(AUTO_SEND_MAX_PER_RUN);
  if (opts.tripId) q = q.eq('trip_id', opts.tripId);
  const { data: rows } = await q;

  let sent = 0;
  for (const row of rows ?? []) {
    // sendMatchAlert refuses a parcel that has already had its one email.
    if ((await sendMatchAlert(admin, row)).ok) sent += 1;
  }
  return { sent };
}
