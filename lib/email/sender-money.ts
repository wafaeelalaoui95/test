import { getAdminClient } from '@/lib/supabase/server';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';
import { emailTemplates } from '@/lib/email';
import { emailLang, yourItem } from '@/lib/email/language';
import { getSiteUrl } from '@/lib/site-url';
import { formatName } from '@/lib/utils';

// =============================================================================
// Emails to a sender about their own cancellation and their refund
// =============================================================================
// Both best-effort: the cancellation or the refund has already happened when
// these run, and a mail failure must never make the route report otherwise.

type BookingForEmail = {
  id: string;
  sender_id: string;
  item_title: string | null;
  item_category: string | null;
  pickup_city: string;
  destination_city: string;
};

export const SENDER_EMAIL_COLUMNS =
  'id, sender_id, item_title, item_category, pickup_city, destination_city';

async function sendToSender(
  booking: BookingForEmail,
  tag: string,
  build: (ctx: {
    lang: 'fr' | 'en';
    senderFirstName: string | null;
    itemLabel: string;
    bookingUrl: string;
  }) => { subject: string; html: string; text: string }
): Promise<boolean> {
  try {
    const admin = getAdminClient();
    const { data: userData } = await admin.auth.admin.getUserById(booking.sender_id);
    const to = userData?.user?.email;
    if (!to) {
      console.warn(`[${tag}] no email for sender`, booking.sender_id);
      return false;
    }
    const { data: profile } = await admin
      .from('profiles')
      .select('full_name')
      .eq('id', booking.sender_id)
      .maybeSingle();

    const lang = emailLang(userData?.user);
    const template = build({
      lang,
      senderFirstName: profile?.full_name ? formatName(profile.full_name).split(' ')[0] : null,
      itemLabel: yourItem(booking.item_title, booking.item_category, lang),
      bookingUrl: `${getSiteUrl()}/me?booking=${booking.id}`,
    });

    const { error } = await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
    if (error) {
      console.error(`[${tag}] resend error:`, error);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error(`[${tag}] email failed for`, booking.id, e?.message);
    return false;
  }
}

/** The sender cancelled: confirm it, say what happens to the money. */
export function sendSenderCancelledEmail(
  booking: BookingForEmail,
  opts: { reason: string; money: 'hold_released' | 'under_review' | 'none'; amountCents: number }
) {
  return sendToSender(booking, 'booking/cancel', (ctx) =>
    emailTemplates(ctx.lang).bookingCancelledBySenderEmail({
      senderFirstName: ctx.senderFirstName,
      itemLabel: ctx.itemLabel,
      pickupCity: booking.pickup_city,
      destinationCity: booking.destination_city,
      reason: opts.reason,
      money: opts.money,
      amountCents: opts.amountCents,
      bookingUrl: ctx.bookingUrl,
    })
  );
}

/** The operator refunded the sender: tell them how much and when. */
export function sendRefundIssuedEmail(
  booking: BookingForEmail,
  opts: { refundedCents: number; paidCents: number }
) {
  return sendToSender(booking, 'stripe/refund', (ctx) =>
    emailTemplates(ctx.lang).refundIssuedSenderEmail({
      senderFirstName: ctx.senderFirstName,
      itemLabel: ctx.itemLabel,
      pickupCity: booking.pickup_city,
      destinationCity: booking.destination_city,
      refundedCents: opts.refundedCents,
      paidCents: opts.paidCents,
      bookingUrl: ctx.bookingUrl,
    })
  );
}
