import { NextRequest, NextResponse } from 'next/server';
import { getServerClient, getAdminClient } from '@/lib/supabase/server';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';
import { emailTemplates } from '@/lib/email';
import { emailLang } from '@/lib/email/language';
import { firstName as personFirstName } from '@/lib/utils';
import { isPurchase, purchaseBudgetCents } from '@/lib/purchase';

/**
 * POST /api/booking/report-purchase   (multipart form)
 * Fields: bookingIntentId, paidEur, receipt (image)
 *
 * « Achète-le pour moi »: the TRAVELLER declares the price they paid for the
 * item, with a photo of the receipt. This replaces the pickup handover — there
 * is no parcel to collect from the sender — so it also records
 * pickup_confirmed_at and releases the sender's delivery code by email, exactly
 * like /api/booking/confirm-pickup does for an ordinary parcel.
 *
 * The declared price (≤ the budget) is what the traveller is reimbursed at
 * delivery; the rest of the budget goes back to the sender
 * (lib/stripe/payout.ts). Written with the service-role client: the purchase
 * columns are server-owned (2026-12-02-buy-for-me.sql).
 */
const STORAGE_BUCKET = 'delivery-proofs';
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export async function POST(req: NextRequest) {
  const supabase = getServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const bookingIntentId = form.get('bookingIntentId');
  const paidRaw = form.get('paidEur');
  const photo = form.get('receipt');
  if (typeof bookingIntentId !== 'string' || typeof paidRaw !== 'string') {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  if (!(photo instanceof File)) {
    return NextResponse.json({ error: 'receipt_missing' }, { status: 400 });
  }
  if (photo.size > MAX_PHOTO_BYTES) {
    return NextResponse.json({ error: 'photo_too_large' }, { status: 400 });
  }
  if (!ALLOWED_MIME.includes(photo.type)) {
    return NextResponse.json({ error: 'photo_format' }, { status: 400 });
  }
  const paidEur = Math.round(Number(paidRaw.replace(',', '.')) * 100) / 100;
  if (!Number.isFinite(paidEur) || paidEur <= 0) {
    return NextResponse.json({ error: 'purchase_price_invalid' }, { status: 400 });
  }

  const admin = getAdminClient();
  const { data: b } = await admin
    .from('booking_intents')
    .select(
      'id, status, payment_status, sender_id, traveler_user_id, traveler_trip_id, item_title, destination_city, delivery_code, purchase_budget_eur, purchase_reported_at'
    )
    .eq('id', bookingIntentId)
    .maybeSingle();
  if (!b) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  // Only the traveller of this booking.
  let travelerId: string | null = b.traveler_user_id ?? null;
  if (!travelerId && b.traveler_trip_id) {
    const { data: trip } = await admin
      .from('traveler_trips')
      .select('user_id')
      .eq('id', b.traveler_trip_id)
      .maybeSingle();
    travelerId = trip?.user_id ?? null;
  }
  if (travelerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!isPurchase(b)) return NextResponse.json({ error: 'not_a_purchase' }, { status: 400 });
  if (b.purchase_reported_at) return NextResponse.json({ ok: true, already: true });
  // The budget must actually be held before anyone spends their own money.
  if (b.status !== 'confirmed' || b.payment_status !== 'captured') {
    return NextResponse.json({ error: 'booking_not_paid' }, { status: 409 });
  }
  if (Math.round(paidEur * 100) > purchaseBudgetCents(b.purchase_budget_eur)) {
    return NextResponse.json({ error: 'purchase_over_budget' }, { status: 400 });
  }

  const ext = photo.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const filename = `${bookingIntentId}/receipt-${Date.now()}.${ext}`;
  const { error: uploadErr } = await admin.storage
    .from(STORAGE_BUCKET)
    .upload(filename, await photo.arrayBuffer(), { contentType: photo.type, upsert: false });
  if (uploadErr) {
    console.error('[report-purchase] upload failed:', uploadErr.message);
    return NextResponse.json({ error: 'upload_failed' }, { status: 500 });
  }
  const receiptUrl = admin.storage.from(STORAGE_BUCKET).getPublicUrl(filename).data.publicUrl;

  const now = new Date().toISOString();
  const patch = {
    purchase_paid_eur: paidEur,
    purchase_receipt_url: receiptUrl,
    purchase_reported_at: now,
    // The purchase stands in for the handover with the sender.
    pickup_confirmed_at: now,
    pickup_confirmed_by: user.id,
  };
  const { data: updated, error: updErr } = await admin
    .from('booking_intents')
    .update(patch)
    .eq('id', b.id)
    .is('purchase_reported_at', null)
    .select('id');
  if (updErr) {
    console.error('[report-purchase] DB update failed:', updErr.message);
    return NextResponse.json({ error: 'unknown' }, { status: 500 });
  }
  if (!updated?.length) return NextResponse.json({ ok: true, already: true });

  // Release the sender's delivery code. Never fails the request: the purchase
  // is recorded, and the code is also shown on /me from now on.
  try {
    const { data: userData } = await admin.auth.admin.getUserById(b.sender_id);
    const email = userData?.user?.email;
    if (email && b.delivery_code) {
      const { data: profiles } = await admin
        .from('profiles')
        .select('id, full_name')
        .in('id', [b.sender_id, user.id]);
      const firstName = (id: string) => {
        const name = profiles?.find((p) => p.id === id)?.full_name;
        return name ? personFirstName(name) : null;
      };
      const template = emailTemplates(emailLang(userData?.user)).purchaseReportedSenderEmail({
        senderFirstName: firstName(b.sender_id),
        travelerFirstName: firstName(user.id),
        itemTitle: b.item_title,
        destinationCity: b.destination_city,
        paidEur,
        budgetEur: Number(b.purchase_budget_eur),
        code: b.delivery_code,
      });
      const { error: sendErr } = await getResend().emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });
      if (sendErr) console.error('[report-purchase] email failed for', b.id, sendErr);
    }
  } catch (e: any) {
    console.error('[report-purchase] email threw for', b.id, e?.message);
  }

  return NextResponse.json({ ok: true, patch });
}
