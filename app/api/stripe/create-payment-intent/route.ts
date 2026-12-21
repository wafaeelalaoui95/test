import { hasTripDeparted } from '@/lib/trip-departure';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getStripe } from '@/lib/stripe/server';
import { getServerClient, getAdminClient } from '@/lib/supabase/server';
import { ensureCustomer, forgetCustomer } from '@/lib/stripe/customer';
import { priceBreakdown } from '@/lib/utils';
import { canSenderCounter, checkSenderOffer, roundEuros } from '@/lib/negotiation';
import { bookingPurchaseChargeCents, checkPurchaseBudget, purchaseChargeCents } from '@/lib/purchase';
import {
  CREDIT_MIN_CHARGE_CENTS,
  creditBalanceCents,
  releaseUnpaidReservations,
  reserveCredit,
} from '@/lib/credits';

/**
 * POST /api/stripe/create-payment-intent
 * Body: { tripId: string, description?: string }            — booking a traveller's trip
 *    or { bookingIntentId: string, description?: string }   — paying a traveller's proposal
 *
 * Creates a Stripe PaymentIntent in manual-capture mode. We *authorise* the
 * sender's card now (so they enter their details before knowing if the
 * traveler accepts), and capture later when the traveler accepts. If the
 * traveler declines, we cancel the authorisation and no money moves.
 *
 * THE AMOUNT IS DECIDED HERE, never by the browser. This route used to take
 * `amountCents` from the request body and charge exactly that, so anyone who
 * edited the request could book a 23,50 € trip for 1 €. The client now says
 * WHAT it is paying for, and the price is read from the database:
 *   - a trip: priceBreakdown(trip.compensation_min).total
 *   - a proposal: booking_intents.proposed_price (locked against client
 *     updates by the booking_intents_guard_price trigger)
 * What was priced is written into the PaymentIntent metadata, and
 * /api/stripe/capture and /api/booking/record-authorization check it before
 * any money is taken, so a PaymentIntent priced for one thing cannot be
 * attached to another.
 *
 * Returns the client_secret needed by Stripe Elements on the frontend.
 */
const schema = z.union([
  z.object({
    tripId: z.string().uuid(),
    // A lower price than the listing: the sender's offer, total incl. fee.
    offerTotal: z.number().positive().max(10_000).optional(),
    // « Achète-le pour moi »: the item budget the sender holds on top. The
    // booking must later carry the same budget (from its linked request) or
    // the capture refuses it — see lib/stripe/verify-intent.ts.
    purchaseBudgetEur: z.number().positive().max(10_000).optional(),
    description: z.string().max(500).optional(),
  }),
  z.object({
    bookingIntentId: z.string().uuid(),
    // A counter to the traveller's price (see lib/negotiation.ts).
    offerTotal: z.number().positive().max(10_000).optional(),
    description: z.string().max(500).optional(),
  }),
]);

/** Euros (possibly fractional) → integer cents, without float dust. */
function toCents(euros: number): number {
  return Math.round(Number(euros) * 100);
}

export async function POST(req: NextRequest) {
  // Must be authenticated — anonymous users shouldn't be able to mint
  // PaymentIntents (would let scrapers spam Stripe).
  const supabase = getServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Identity, enforced HERE and not only in the UI. The gate on /envoyer,
  // /voyager and the traveler profile is a courtesy — it explains why the
  // button did nothing. This is the part that cannot be walked around by
  // calling the endpoint directly, and it is the right place for it: no
  // PaymentIntent means no booking, whatever the client does.
  //
  // A traveler putting a stranger's sealed parcel in their bag is trusting
  // that Jibly checked who the sender is. That promise has to hold on the
  // server.
  const { data: senderProfile } = await supabase
    .from('profiles')
    .select('identity_verified_at, full_name, stripe_customer_id')
    .eq('id', user.id)
    .maybeSingle();

  if (!senderProfile?.identity_verified_at) {
    return NextResponse.json({ error: 'identity_required' }, { status: 403 });
  }

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch (e: any) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  // ===== Price, from the database =====
  let amountCents: number;
  const pricedFor: Record<string, string> = {};

  if ('tripId' in body) {
    const { data: trip } = await supabase
      .from('traveler_trips')
      .select('id, user_id, status, compensation_min, departure_date, flight_time, departure_country, departure_city')
      .eq('id', body.tripId)
      .maybeSingle();
    if (!trip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }
    // A trip can carry several parcels, so 'matched' still takes bookings;
    // only a finished or withdrawn trip cannot be paid for.
    // Once the plane has left, the listing is gone: nobody can book it.
    if (trip.status === 'cancelled' || trip.status === 'completed' || hasTripDeparted(trip)) {
      return NextResponse.json({ error: 'trip_not_open' }, { status: 409 });
    }
    if (trip.user_id === user.id) {
      return NextResponse.json({ error: 'Cannot book your own trip' }, { status: 400 });
    }
    const listed = priceBreakdown(Number(trip.compensation_min)).total;
    if (body.offerTotal != null) {
      // Bargaining: the sender authorises THEIR price. Bounds are checked here
      // and again when the booking is created (/api/booking/negotiate).
      const err = checkSenderOffer(body.offerTotal, listed);
      if (err) return NextResponse.json({ error: err }, { status: 400 });
      amountCents = toCents(roundEuros(body.offerTotal));
      pricedFor.offer = 'sender';
    } else {
      amountCents = toCents(listed);
    }
    if (body.purchaseBudgetEur != null) {
      if (!checkPurchaseBudget(body.purchaseBudgetEur)) {
        return NextResponse.json({ error: 'invalid_price' }, { status: 400 });
      }
      const purchaseCents = purchaseChargeCents(body.purchaseBudgetEur);
      amountCents += purchaseCents;
      pricedFor.purchase = String(purchaseCents);
    }
    pricedFor.tripId = trip.id;
  } else {
    const { data: booking } = await supabase
      .from('booking_intents')
      .select('id, sender_id, status, initiated_by, payment_status, proposed_price, original_price, price_pending_by, sender_countered, traveler_countered, traveler_trip_id, purchase_budget_eur')
      .eq('id', body.bookingIntentId)
      .maybeSingle();
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    // A traveller's offer rides on their trip: once that trip has left, the
    // offer cannot be paid. Read with the admin client — a trip created to
    // answer a request is private and the sender cannot see it.
    if (booking.traveler_trip_id) {
      const { data: offerTrip } = await getAdminClient()
        .from('traveler_trips')
        .select('status, departure_date, flight_time, departure_country, departure_city')
        .eq('id', booking.traveler_trip_id)
        .maybeSingle();
      if (offerTrip && (offerTrip.status === 'cancelled' || hasTripDeparted(offerTrip))) {
        return NextResponse.json({ error: 'trip_not_open' }, { status: 409 });
      }
    }
    // Only the sender pays, and only for a proposal still waiting on them.
    if (booking.sender_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (booking.status !== 'pending' || (booking.payment_status && booking.payment_status !== 'unpaid')) {
      return NextResponse.json({ error: 'booking_not_payable' }, { status: 409 });
    }
    if (body.offerTotal != null) {
      // The sender counters the traveller's price instead of paying it.
      if (!canSenderCounter(booking)) {
        return NextResponse.json({ error: 'not_allowed' }, { status: 409 });
      }
      const err = checkSenderOffer(body.offerTotal, Number(booking.proposed_price));
      if (err) return NextResponse.json({ error: err }, { status: 400 });
      amountCents = toCents(roundEuros(body.offerTotal));
      pricedFor.offer = 'sender';
    } else {
      // Paying the price on the table. A price the SENDER proposed is not
      // theirs to pay again: it is waiting on the traveller.
      if (booking.price_pending_by === 'sender') {
        return NextResponse.json({ error: 'booking_not_payable' }, { status: 409 });
      }
      amountCents = toCents(Number(booking.proposed_price));
    }
    // « Achète-le pour moi »: the item budget (+ card processing) rides in the
    // same payment, on top of the service price. Bargaining never touches it.
    const purchaseCents = bookingPurchaseChargeCents(booking);
    if (purchaseCents) {
      amountCents += purchaseCents;
      pricedFor.purchase = String(purchaseCents);
    }
    pricedFor.bookingIntentId = booking.id;
  }

  // Stripe's own floor is 0,50 €; anything at or below it means bad data,
  // not a real price. Refuse rather than authorise a meaningless amount.
  if (!Number.isFinite(amountCents) || amountCents <= 50 || amountCents > 1_000_000) {
    console.error('[create-payment-intent] refused amount %s for %o', amountCents, pricedFor);
    return NextResponse.json({ error: 'invalid_price' }, { status: 400 });
  }

  // ===== Jibly credit (lib/credits.ts) =====
  // Taken off the card amount, never off the price: amountCents stays the
  // price. Only on the service part (an item budget is the traveller's money,
  // not ours to give), and never on a bargaining offer, which is checked to the
  // cent against what the card authorised.
  let creditCents = 0;
  if (!pricedFor.offer) {
    await releaseUnpaidReservations(user.id);
    const balance = await creditBalanceCents(user.id);
    const serviceCents = amountCents - Number(pricedFor.purchase || 0);
    creditCents = Math.max(0, Math.min(balance, serviceCents - CREDIT_MIN_CHARGE_CENTS));
  }

  const stripe = getStripe();

  // Who is paying, in Stripe's own terms. Best-effort: null just means the
  // payment is attached to a guest customer, exactly as before.
  let customerId = await ensureCustomer(
    user,
    senderProfile?.full_name,
    senderProfile?.stripe_customer_id
  );

  const create = (customer?: string, credit = creditCents) =>
    stripe.paymentIntents.create({
      amount: amountCents - credit,
      currency: 'eur',
      capture_method: 'manual', // authorise now, capture later
      automatic_payment_methods: { enabled: true },
      description: body.description ?? `Jibly booking`,
      customer,
      // Keep the metadata even with a customer attached: it's what let us
      // trace the payments made before customers existed, and it survives a
      // customer being deleted. tripId / bookingIntentId record what this
      // amount was computed for — the capture routes refuse a mismatch.
      metadata: {
        userId: user.id,
        bookingIntentId: pricedFor.bookingIntentId ?? '',
        tripId: pricedFor.tripId ?? '',
        pricedBy: 'server',
        // 'sender' when this authorises a price the sender proposed (an
        // offer or counter). Only /api/booking/negotiate may attach such an
        // intent; record-authorization refuses it (its amount is below the
        // price on the table) and the capture check requires an exact match.
        offer: pricedFor.offer ?? '',
        // Cents of this amount that are the item budget + processing
        // (« Achète-le pour moi »), '' for an ordinary parcel.
        purchase: pricedFor.purchase ?? '',
        // Cents of Jibly credit taken off this payment, '' for none. The
        // price is amount + credit: intentPriceCents in lib/credits.ts.
        credit: credit ? String(credit) : '',
      },
    });

  try {
    let intent;
    try {
      intent = await create(customerId ?? undefined);
    } catch (e: any) {
      // The stored id points at a customer that Stripe no longer has —
      // deleted from the dashboard, or belonging to the other mode's keys.
      // Drop it, mint a new one, and let the payment through.
      if (e?.code === 'resource_missing' && customerId) {
        await forgetCustomer(user.id);
        customerId = await ensureCustomer(user, senderProfile?.full_name, null);
        intent = await create(customerId ?? undefined);
      } else {
        throw e;
      }
    }

    // Hold the credit for this intent. Another checkout may have spent it in
    // the meantime: this one is then replaced by a full-price intent.
    if (creditCents && !(await reserveCredit(user.id, intent.id, creditCents))) {
      await stripe.paymentIntents.cancel(intent.id).catch(() => {});
      creditCents = 0;
      intent = await create(customerId ?? undefined, 0);
    }

    return NextResponse.json({
      clientSecret: intent.client_secret,
      paymentIntentId: intent.id,
      // The price, the credit taken off it, and what the card is asked for.
      amountCents,
      creditCents,
      chargeCents: amountCents - creditCents,
    });
  } catch (e: any) {
    console.error('Stripe create intent error:', e?.message);
    return NextResponse.json(
      { error: e?.message ?? 'Stripe error' },
      { status: 500 }
    );
  }
}
