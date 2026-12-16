import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/server';
import { getAdminContext } from '@/lib/admin';
import { nextStep, refundableEuros, refundBlocked, statusOf, type StepFacts } from '@/lib/admin-transactions';
import { bookingRows, gatherFacts } from '@/lib/admin-bookings';
import { travelerOwedEuros } from '@/lib/purchase';

/**
 * GET /api/admin/transactions            → every booking, newest first, with a
 *                                          status and the operator's next step
 * GET /api/admin/transactions?id=<uuid>  → one booking with everything attached to it
 *
 * The operator asked to see EVERYTHING people typed into a transaction, the
 * photos and where it stands. So the detail deliberately reads `select('*')`
 * from every table the booking touches rather than a column list: a column
 * added next month shows up here without anyone remembering to add it. The
 * client shows the useful ones first and keeps the complete rows under
 * « Détails techniques », so nothing is ever silently missing.
 *
 * Photos live in private buckets. Every stored-object URL found anywhere in the
 * detail is swapped for a one-hour signed URL, so a photo column nobody listed
 * still renders.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SIGN_TTL = 60 * 60;

/** bucket + path from a stored Supabase object URL, or null. */
function parseStoredUrl(url: string): { bucket: string; path: string } | null {
  const m = url.match(/\/storage\/v1\/object\/(?:public|sign)\/([^/?#]+)\/([^?#]+)/);
  if (!m) return null;
  let path: string;
  try {
    path = decodeURIComponent(m[2]);
  } catch {
    return null;
  }
  if (!path || path.includes('..') || path.startsWith('/')) return null;
  return { bucket: m[1], path };
}

/** Collect every storage URL in a value, recursively. */
function collectUrls(v: any, out: Set<string>) {
  if (typeof v === 'string') {
    if (v.includes('/storage/v1/object/')) out.add(v);
  } else if (Array.isArray(v)) {
    v.forEach((x) => collectUrls(x, out));
  } else if (v && typeof v === 'object') {
    Object.values(v).forEach((x) => collectUrls(x, out));
  }
}

/** select('*') where a related table may not exist on every deployment. */
async function rowsFor(admin: any, table: string, column: string, value: string, order = 'created_at') {
  const { data, error } = await admin.from(table).select('*').eq(column, value).order(order, { ascending: true });
  if (error) {
    console.warn(`[admin/transactions] ${table}: ${error.message}`);
    return [];
  }
  return data ?? [];
}

export async function GET(req: NextRequest) {
  const { isAdmin, userId } = await getAdminContext();
  if (!isAdmin) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const admin = getAdminClient();
  const id = req.nextUrl.searchParams.get('id');

  // ---------------------------------------------------------------- list
  if (!id) {
    const { data: bookings, error } = await admin
      .from('booking_intents')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) {
      console.error('[admin/transactions] list failed:', error.message);
      return NextResponse.json({ error: 'Query failed' }, { status: 500 });
    }
    const rows: any[] = bookings ?? [];
    try {
      return NextResponse.json({ transactions: await bookingRows(admin, rows) });
    } catch (e: any) {
      console.error('[admin/transactions] facts failed:', e?.message);
      return NextResponse.json({ error: 'Query failed' }, { status: 500 });
    }
  }

  // -------------------------------------------------------------- detail
  if (!UUID.test(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const { data: booking } = await admin.from('booking_intents').select('*').eq('id', id).maybeSingle();
  if (!booking) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let facts: StepFacts;
  try {
    facts = (await gatherFacts(admin, [booking])).factsOf(booking);
  } catch (e: any) {
    console.error('[admin/transactions] facts failed:', e?.message);
    return NextResponse.json({ error: 'Query failed' }, { status: 500 });
  }

  const one = async (table: string, rowId: string | null) => {
    if (!rowId) return null;
    const { data } = await admin.from(table).select('*').eq('id', rowId).maybeSingle();
    return data ?? null;
  };

  const [trip, request, sender, traveler, attestations, disputes, reviews, offers, conversations] =
    await Promise.all([
      one('traveler_trips', booking.traveler_trip_id),
      one('shipping_requests', booking.shipping_request_id),
      one('profiles', booking.sender_id),
      one('profiles', booking.traveler_user_id),
      rowsFor(admin, 'booking_attestations', 'booking_intent_id', id),
      rowsFor(admin, 'disputes', 'booking_intent_id', id),
      rowsFor(admin, 'reviews', 'booking_intent_id', id),
      rowsFor(admin, 'price_offers', 'booking_intent_id', id),
      rowsFor(admin, 'conversations', 'booking_intent_id', id),
    ]);

  // Emails live on auth.users, not on profiles.
  const emailOf = async (uid: string | null) => {
    if (!uid) return null;
    const { data } = await admin.auth.admin.getUserById(uid);
    return data?.user?.email ?? null;
  };
  const [senderEmail, travelerEmail] = await Promise.all([
    emailOf(booking.sender_id),
    emailOf(booking.traveler_user_id),
  ]);

  const convIds = conversations.map((c: any) => c.id);
  const { data: messages } = convIds.length
    ? await admin
        .from('messages')
        .select('*')
        .in('conversation_id', convIds)
        .order('created_at', { ascending: true })
        .limit(1000)
    : { data: [] as any[] };
  if (convIds.length) console.log(`[admin/transactions] booking ${id} chat read by ${userId}`);

  const row: any = booking;
  const detail = {
    booking,
    status: statusOf(row, facts.openDispute),
    step: nextStep(row, facts),
    // Only meaningful while money is held: 'missing' on a paid booking would
    // only mean nobody looked.
    bank: row.payment_status === 'captured' && !row.transfer_id ? facts.bank : null,
    // What the traveller was sent once it has left, what they are due before.
    travelerEuros: row.transfer_amount != null ? row.transfer_amount / 100 : travelerOwedEuros(row),
    refundableEuros: refundableEuros(row),
    refundBlocked: refundBlocked(row, facts),
    sender: sender ? { ...sender, email: senderEmail } : null,
    traveler: traveler ? { ...traveler, email: travelerEmail } : null,
    trip,
    request,
    attestations,
    disputes,
    reviews,
    offers,
    messages: messages ?? [],
  };

  // Sign every stored photo found anywhere above.
  const urls = new Set<string>();
  collectUrls(detail, urls);
  const signed: Record<string, string> = {};
  await Promise.all(
    [...urls].map(async (u) => {
      const p = parseStoredUrl(u);
      if (!p) return;
      const { data } = await admin.storage.from(p.bucket).createSignedUrl(p.path, SIGN_TTL);
      if (data?.signedUrl) signed[u] = data.signedUrl;
    })
  );

  return NextResponse.json({ ...detail, signed });
}
