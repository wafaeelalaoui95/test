import { getAdminClient } from '@/lib/supabase/server';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';
import { emailTemplates } from '@/lib/email';
import { emailLang } from '@/lib/email/language';
import { formatName, travelerNetFromTotal } from '@/lib/utils';

/**
 * A sender has just accepted a traveller's offer by paying it: tell both.
 * The traveller gets their pickup code by email and a line in the bell menu
 * (which also reaches the phone); the sender gets their confirmation.
 *
 * Server-only, called by /api/booking/record-authorization once the booking is
 * confirmed. From the server and not the sender's browser: the traveller must
 * hear about it even if the sender closes the page right after paying.
 *
 * Never throws: a lost email must not undo a payment. Failures are logged.
 */
export async function notifyOfferPaid(bookingId: string): Promise<void> {
  try {
    const admin = getAdminClient();
    const { data: b, error } = await admin
      .from('booking_intents')
      .select(
        'id, sender_id, traveler_user_id, traveler_trip_id, pickup_city, destination_city, proposed_price, pickup_code, created_at'
      )
      .eq('id', bookingId)
      .maybeSingle();
    if (error || !b) throw new Error(error?.message ?? 'booking not found');

    let travelerId: string | null = b.traveler_user_id;
    if (!travelerId && b.traveler_trip_id) {
      const { data: trip } = await admin
        .from('traveler_trips')
        .select('user_id')
        .eq('id', b.traveler_trip_id)
        .maybeSingle();
      travelerId = trip?.user_id ?? null;
    }
    if (!travelerId) throw new Error('no traveller on the booking');

    const { data: people } = await admin
      .from('profiles')
      .select('id, full_name')
      .in('id', [b.sender_id, travelerId]);
    const first = (id: string) => {
      const full = (people ?? []).find((p: any) => p.id === id)?.full_name;
      return full ? formatName(full).split(' ')[0] : null;
    };
    const names = { senderFirstName: first(b.sender_id), travelerFirstName: first(travelerId) };
    const route = { pickupCity: b.pickup_city, destinationCity: b.destination_city };

    const send = async (
      userId: string,
      build: (emails: ReturnType<typeof emailTemplates>) => { subject: string; html: string; text: string }
    ) => {
      const { data } = await admin.auth.admin.getUserById(userId);
      const to = data?.user?.email;
      if (!to) throw new Error('no email address');
      const { subject, html, text } = build(emailTemplates(emailLang(data.user)));
      // Resend reports a refusal in `error`; it does not throw.
      const res = await getResend().emails.send({ from: FROM_EMAIL, to, subject, html, text });
      if (res.error) throw new Error(res.error.message);
    };

    const traveler = travelerId;
    const jobs: [string, Promise<void>][] = [
      [
        'traveller email',
        send(traveler, (emails) => {
          if (!b.pickup_code) throw new Error('no pickup code');
          return emails.bookingConfirmedTravelerEmail({
            ...names,
            ...route,
            travelerReceives: travelerNetFromTotal(b.proposed_price, b.created_at),
            code: b.pickup_code,
            bookingId: b.id,
            offerAccepted: true,
          });
        }),
      ],
      [
        'sender email',
        send(b.sender_id, (emails) =>
          emails.bookingConfirmedSenderEmail({
            ...names,
            ...route,
            proposedPrice: b.proposed_price,
            bookingId: b.id,
          })
        ),
      ],
      ['traveller notification', notifyInApp(admin, b, traveler, names.senderFirstName)],
    ];
    const results = await Promise.allSettled(jobs.map(([, job]) => job));
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        console.error('[offer-paid] %s for %s failed: %s', jobs[i][0], bookingId, r.reason?.message);
      }
    });
  } catch (e: any) {
    console.error('[offer-paid] notify for %s failed: %s', bookingId, e?.message);
  }
}

async function notifyInApp(
  admin: ReturnType<typeof getAdminClient>,
  b: { id: string; pickup_city: string; destination_city: string },
  travelerId: string,
  senderFirstName: string | null
): Promise<void> {
  // Some notifications come from database triggers that are not in this repo.
  // If one already announced this, do not say it twice.
  const { data: already } = await admin
    .from('notifications')
    .select('id')
    .eq('user_id', travelerId)
    .eq('related_booking_id', b.id)
    .in('type', ['proposal_accepted', 'booking_accepted'])
    .limit(1);
  if (already?.length) return;
  // Translated when shown: see TITLE_BY_TYPE in lib/i18n/notification-copy.ts.
  const { error } = await admin.from('notifications').insert({
    user_id: travelerId,
    type: 'proposal_accepted',
    title: 'Votre offre est acceptée',
    body: `${senderFirstName ?? 'L’expéditeur'} · ${b.pickup_city} → ${b.destination_city}`,
    link: `/me?booking=${b.id}`,
    related_booking_id: b.id,
  });
  if (error) throw new Error(error.message);
}
