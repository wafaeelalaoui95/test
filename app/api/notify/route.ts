// app/api/notify/route.ts 
//
// Server-only endpoint for transactional emails. Resend can't be called
// directly from browser code (the API key would leak), so the client
// fetches this route which holds the key safely in environment vars.
//
// Two event types are supported via the `event` field:
//   - 'sender-got-proposal' : sent to the sender when a traveler proposes
//   - 'traveler-got-booking': sent to the traveler when a sender books
//
// Failures are intentionally NON-FATAL: the response is always 200 with
// `{ok: false, reason}` on failure. The booking shouldn't be rolled back
// just because an email failed to send — the in-app notification still
// works and the user will see it when they next open the app.

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getServerClient } from '@/lib/supabase/server';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';
import { travelerNetFromTotal, formatName } from '@/lib/utils';
import { bookingPurchaseChargeCents } from '@/lib/purchase';
import { emailTemplates } from '@/lib/email';
import { anItem, emailDate, emailLang, quoted, yourItem } from '@/lib/email/language';
import { getSiteUrl } from '@/lib/site-url';
export const dynamic = 'force-dynamic';

type NotifyPayload = {
  event:
    | 'sender-got-proposal'
    | 'traveler-got-booking'
    | 'booking-confirmed-sender'
    | 'booking-confirmed-traveler'
    | 'proposal-declined'
    | 'booking-declined-sender';
  bookingId: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as NotifyPayload;
    if (!body?.event || !body?.bookingId) {
      return NextResponse.json({ ok: false, reason: 'missing_fields' });
    }

    // The caller must be authenticated. This endpoint reads private emails
    // and (for confirmation events) embeds pickup/delivery codes, so it must
    // never be triggerable by an anonymous request guessing a bookingId.
    const authClient = getServerClient();
    const { data: { user } } = await authClient.auth.getUser();
    if (!user) {
      return NextResponse.json({ ok: false, reason: 'unauthorized' }, { status: 401 });
    }

    // Use the service-role key for this internal call. The API key is
    // never exposed to the browser — only the Vercel serverless runtime
    // ever sees it. RLS is bypassed so we can read both parties' emails.
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );

    // Fetch the booking to figure out who to email
   const { data: booking, error: bookingErr } = await supabase
      .from('booking_intents')
      .select(
        'id, sender_id, traveler_user_id, traveler_trip_id, pickup_city, destination_city, proposed_price, purchase_budget_eur, traveler_message, item_title, item_category, item_description, shipping_request_id, initiated_by, pickup_code, delivery_code, status, payment_intent_id, created_at'
      )
      .eq('id', body.bookingId)
      .maybeSingle();
    if (bookingErr || !booking) {
      return NextResponse.json({ ok: false, reason: 'booking_not_found' });
    }

    // If traveler_user_id isn't set directly, look it up via the trip
    let travelerId = booking.traveler_user_id;
    if (!travelerId && booking.traveler_trip_id) {
      const { data: trip } = await supabase
        .from('traveler_trips')
        .select('user_id')
        .eq('id', booking.traveler_trip_id)
        .maybeSingle();
      travelerId = trip?.user_id ?? null;
    }

    if (!travelerId) {
      return NextResponse.json({ ok: false, reason: 'no_traveler' });
    }

    // Authorisation: the caller must be a party (sender or traveler) of this
    // booking. Prevents enumerating bookingIds to spam emails or leak codes.
    if (user.id !== booking.sender_id && user.id !== travelerId) {
      return NextResponse.json({ ok: false, reason: 'forbidden' }, { status: 403 });
    }

    // Fetch both profiles + auth.users emails in one go
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name, identity_verified_at')
      .in('id', [booking.sender_id, travelerId]);

    const senderProfile = profiles?.find((p) => p.id === booking.sender_id);
    const travelerProfile = profiles?.find((p) => p.id === travelerId);

    // First name, title-cased. Splitting alone printed exactly what was typed,
    // so someone who signed up as "yassine" was greeted as "yassine" in every
    // email Jibly ever sent them — while seeing "Yassine" on their own profile.
    const firstName = (full?: string | null) =>
      full ? formatName(full).split(' ')[0] : null;

    // Look up the recipient's auth email (only the service role can read
    // auth.users; that's why we use the service-role client above).
    // Decide who receives this email based on the event
    const recipientId =
      body.event === 'sender-got-proposal' ||
      body.event === 'booking-confirmed-sender' ||
      body.event === 'booking-declined-sender'
        ? booking.sender_id
        : travelerId;

    const { data: userRes, error: userErr } =
      await supabase.auth.admin.getUserById(recipientId);

    if (userErr || !userRes?.user?.email) {
      return NextResponse.json({ ok: false, reason: 'no_email' });
    }
    const toEmail = userRes.user.email;
    const lang = emailLang(userRes.user);
    const emails = emailTemplates(lang);

    // Build the template based on the event
    let template: { subject: string; html: string; text: string };
    if (body.event === 'sender-got-proposal') {
      // An offer does not copy the title the sender gave the parcel: it stays
      // on their request.
      let itemTitle: string | null = booking.item_title;
      if (!itemTitle?.trim() && booking.shipping_request_id) {
        const { data: request } = await supabase
          .from('shipping_requests')
          .select('item_title')
          .eq('id', booking.shipping_request_id)
          .maybeSingle();
        itemTitle = request?.item_title ?? null;
      }
      template = emails.senderGotProposalEmail({
        senderFirstName: firstName(senderProfile?.full_name),
        travelerFirstName: firstName(travelerProfile?.full_name),
        pickupCity: booking.pickup_city,
        destinationCity: booking.destination_city,
        itemLabel: yourItem(itemTitle, booking.item_category, lang),
        // Same total as the payment window it opens.
        amountToPay:
          Math.round(Number(booking.proposed_price) * 100 + bookingPurchaseChargeCents(booking)) / 100,
        travelerMessage: booking.traveler_message,
        bookingId: booking.id,
      });
    } else if (body.event === 'traveler-got-booking') {
      template = emails.travelerGotBookingEmail({
        travelerFirstName: firstName(travelerProfile?.full_name),
        senderFirstName: firstName(senderProfile?.full_name),
        pickupCity: booking.pickup_city,
        destinationCity: booking.destination_city,
        travelerReceives: travelerNetFromTotal(booking.proposed_price, booking.created_at),
        itemDescription: booking.item_description,
        bookingId: booking.id,
        // Trips can be published before the identity check; accepting can't.
        identityRequired: !travelerProfile?.identity_verified_at,
      });
    } else if (body.event === 'booking-confirmed-sender') {
      // No code goes out here any more. The sender's DELIVERY code is held
      // back until the parcel is actually collected and sent by
      // /api/booking/confirm-pickup, so the two parties never juggle two
      // codes at once. The sender must in any case NEVER receive the pickup
      // code: that one is the traveler's, and if both parties hold it the
      // sender can confirm a handover that never happened.
      template = emails.bookingConfirmedSenderEmail({
        senderFirstName: firstName(senderProfile?.full_name),
        travelerFirstName: firstName(travelerProfile?.full_name),
        pickupCity: booking.pickup_city,
        destinationCity: booking.destination_city,
        proposedPrice: booking.proposed_price,
        bookingId: booking.id,
      });
    } else if (body.event === 'booking-confirmed-traveler') {
      // The TRAVELER holds the PICKUP code and reads it to the sender when
      // they collect the parcel. Mirror image of the sender above.
      if (!booking.pickup_code) {
        return NextResponse.json({ ok: false, reason: 'no_pickup_code' });
      }
      template = emails.bookingConfirmedTravelerEmail({
        travelerFirstName: firstName(travelerProfile?.full_name),
        senderFirstName: firstName(senderProfile?.full_name),
        pickupCity: booking.pickup_city,
        destinationCity: booking.destination_city,
        travelerReceives: travelerNetFromTotal(booking.proposed_price, booking.created_at),
        code: booking.pickup_code,
        bookingId: booking.id,
      });
    } else if (body.event === 'proposal-declined') {
      // Until now this said nothing. A traveller offered to carry a parcel,
      // the sender said no, and the traveller found out — if ever — by noticing
      // the offer had gone grey in a list they had no reason to reopen.
      //
      // It also makes a rule honest elsewhere: a sender can no longer withdraw
      // a parcel while an offer is live, they have to decline it first. That
      // only protects the traveller if declining actually reaches them.
      // For the in-app notification, which is French. The email has its own.
      const itemWords = booking.item_title?.trim() || booking.item_description?.trim();
      const itemLabel = itemWords ? `« ${itemWords} »` : 'ce colis';

      // What else is worth their trip. Same corridor, still open, still in
      // date — and never the one just declined.
      const today = new Date().toISOString().slice(0, 10);
      let altQuery = supabase
        .from('shipping_requests')
        .select('id, item_title, item_category, pickup_city, destination_city, budget, desired_delivery_date')
        .eq('pickup_city', booking.pickup_city)
        .eq('destination_city', booking.destination_city)
        .eq('status', 'pending')
        .gte('desired_delivery_date', today)
        .order('desired_delivery_date', { ascending: true })
        .limit(3);
      if (booking.shipping_request_id) {
        altQuery = altQuery.neq('id', booking.shipping_request_id);
      }
      const { data: alts } = await altQuery;

      template = emails.proposalDeclinedTravelerEmail({
        travelerFirstName: firstName(travelerProfile?.full_name),
        senderFirstName: firstName(senderProfile?.full_name),
        itemLabel: itemWords ? quoted(itemWords, lang) : lang === 'fr' ? 'ce colis' : 'this parcel',
        pickupCity: booking.pickup_city,
        destinationCity: booking.destination_city,
        alternatives: (alts ?? []).map((a: any) => ({
          itemLabel: anItem(a.item_title, null, lang),
          pickupCity: a.pickup_city,
          destinationCity: a.destination_city,
          budget: a.budget,
          byDate: emailDate(a.desired_delivery_date, lang, { day: 'numeric', month: 'short' }),
        })),
      });

      // In-app too. 'proposal_declined' is a type the notifications dropdown
      // already knows how to draw — it simply had nothing producing it.
      // Best-effort: the notifications table is managed outside this repo's
      // migrations, so it must not be able to take the email down with it.
      try {
        await supabase.from('notifications').insert({
          user_id: recipientId,
          type: 'proposal_declined',
          title: `Votre offre sur le trajet ${booking.pickup_city} → ${booking.destination_city} a été refusée`,
          body: `${firstName(senderProfile?.full_name) ?? 'L’expéditeur'} n’enverra pas ${itemLabel} avec vous. Rien n’a été facturé.`,
          link: '/voyager',
          related_booking_id: booking.id,
        });
      } catch (e: any) {
        console.error('[notify] proposal_declined notification failed:', e?.message);
      }
    } else if (body.event === 'booking-declined-sender') {
      // The traveller declined a booking request. Only the traveller can
      // trigger it, and only once the booking really is cancelled, so this
      // cannot be used to send a sender a false "declined" email.
      if (user.id !== travelerId || booking.status !== 'cancelled') {
        return NextResponse.json({ ok: false, reason: 'not_declined' }, { status: 403 });
      }
      // For the in-app notification, which is French. The email has its own.
      const itemLabel = yourItem(booking.item_title, booking.item_category, 'fr');

      // Other open trips on the same route, so "find another" has something
      // in it. Never the traveller who just said no, never the sender's own.
      const today = new Date().toISOString().slice(0, 10);
      const { data: altTrips } = await supabase
        .from('traveler_trips')
        .select('id, user_id, departure_city, arrival_city, departure_date, compensation_min')
        .eq('status', 'open')
        .eq('departure_city', booking.pickup_city)
        .eq('arrival_city', booking.destination_city)
        .gte('departure_date', today)
        .neq('user_id', travelerId)
        .neq('user_id', booking.sender_id)
        .order('departure_date', { ascending: true })
        .limit(3);
      const altIds = Array.from(new Set((altTrips ?? []).map((t: any) => t.user_id)));
      const { data: altProfiles } = altIds.length
        ? await supabase.from('profiles').select('id, full_name').in('id', altIds)
        : { data: [] as any[] };
      const altName = new Map((altProfiles ?? []).map((p: any) => [p.id, p.full_name]));

      template = emails.bookingDeclinedSenderEmail({
        senderFirstName: firstName(senderProfile?.full_name),
        travelerFirstName: firstName(travelerProfile?.full_name),
        itemLabel: yourItem(booking.item_title, booking.item_category, lang),
        pickupCity: booking.pickup_city,
        destinationCity: booking.destination_city,
        holdReleased: !!booking.payment_intent_id,
        alternatives: (altTrips ?? []).map((t: any) => ({
          travelerFirstName: firstName(altName.get(t.user_id)),
          departureCity: t.departure_city,
          arrivalCity: t.arrival_city,
          departureDate: emailDate(t.departure_date, lang, { day: 'numeric', month: 'short' }),
          compensationMin: t.compensation_min,
        })),
        searchUrl:
          `${getSiteUrl()}/envoyer?from=${encodeURIComponent(booking.pickup_city)}` +
          `&to=${encodeURIComponent(booking.destination_city)}`,
      });

      // In-app too, best-effort like the other notifications here.
      try {
        await supabase.from('notifications').insert({
          user_id: recipientId,
          type: 'booking_declined',
          title: `Demande refusée · ${booking.pickup_city} → ${booking.destination_city}`,
          body: `${firstName(travelerProfile?.full_name) ?? 'Le voyageur'} ne pourra pas transporter ${itemLabel}. ${
            booking.payment_intent_id ? 'Aucun montant ne vous a été prélevé.' : 'Rien ne vous a été facturé.'
          }`,
          link: '/envoyer',
          related_booking_id: booking.id,
        });
      } catch (e: any) {
        console.error('[notify] booking_declined notification failed:', e?.message);
      }
    } else {
      return NextResponse.json({ ok: false, reason: 'unknown_event' });
    }

    // Fire the email. Resend errors are non-fatal — log them and return ok.
    try {
      const resend = getResend();
      await resend.emails.send({
        from: FROM_EMAIL,
        to: toEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });
    } catch (e) {
      console.error('[notify] resend send failed:', e);
      return NextResponse.json({ ok: false, reason: 'resend_failed' });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[notify] handler error:', e);
    return NextResponse.json({ ok: false, reason: 'handler_error' });
  }
}
