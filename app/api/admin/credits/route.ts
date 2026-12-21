import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminClient } from '@/lib/supabase/server';
import { getAdminContext } from '@/lib/admin';
import { CREDIT_MAX_GRANT_CENTS, creditBalanceCents, releaseUnpaidReservations } from '@/lib/credits';
import { sendCreditGrantedEmail } from '@/lib/email/credit';

/**
 * GET  /api/admin/credits?id=uuid          → a member's Jibly credit: balance and history
 * POST /api/admin/credits { userId, euros, reason, notify }
 *                                          → give credit (a commercial gesture)
 *
 * Operator only. How the credit is spent: lib/credits.ts.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function summary(userId: string) {
  // Free credit held by checkouts that were opened and never paid, so the
  // balance shown is the one the member will actually get.
  await releaseUnpaidReservations(userId);
  const admin = getAdminClient();
  const { data: rows, error } = await admin
    .from('user_credits')
    .select('id, kind, amount_cents, reason, payment_intent_id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return { ready: false, balanceCents: 0, history: [] };

  const intents = (rows ?? []).map((r) => r.payment_intent_id).filter(Boolean) as string[];
  const { data: bookings } = intents.length
    ? await admin
        .from('booking_intents')
        .select('id, payment_intent_id, payment_status, pickup_city, destination_city')
        .in('payment_intent_id', intents)
    : { data: [] as any[] };
  const byIntent = new Map((bookings ?? []).map((b: any) => [b.payment_intent_id, b]));

  return {
    ready: true,
    balanceCents: await creditBalanceCents(userId),
    history: (rows ?? []).map((r) => {
      const b: any = r.payment_intent_id ? byIntent.get(r.payment_intent_id) : null;
      return {
        id: r.id,
        kind: r.kind,
        cents: r.amount_cents,
        reason: r.reason,
        createdAt: r.created_at,
        booking: b ? { id: b.id, route: `${b.pickup_city} → ${b.destination_city}`, status: b.payment_status } : null,
        // A use whose booking was cancelled or refunded in full gave the credit back.
        returned: !!b && ['canceled', 'failed', 'refunded'].includes(b.payment_status),
      };
    }),
  };
}

export async function GET(req: NextRequest) {
  const { isAdmin } = await getAdminContext();
  if (!isAdmin) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const id = req.nextUrl.searchParams.get('id') ?? '';
  if (!UUID.test(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  return NextResponse.json(await summary(id));
}

const schema = z.object({
  userId: z.string().regex(UUID),
  euros: z.number().positive().max(CREDIT_MAX_GRANT_CENTS / 100),
  reason: z.string().trim().min(3).max(300),
  notify: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const { isAdmin, userId: operatorId } = await getAdminContext();
  if (!isAdmin) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  }
  const cents = Math.round(body.euros * 100);

  const admin = getAdminClient();
  const { data: profile } = await admin.from('profiles').select('id').eq('id', body.userId).maybeSingle();
  if (!profile) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  const { error } = await admin.from('user_credits').insert({
    user_id: body.userId,
    kind: 'grant',
    amount_cents: cents,
    reason: body.reason,
    granted_by: operatorId,
  });
  if (error) {
    console.error('[admin/credits] grant failed:', error.message);
    return NextResponse.json(
      { error: error.code === '42P01' || error.code === 'PGRST205' ? 'migration_missing' : 'grant_failed' },
      { status: 500 }
    );
  }

  const emailed = body.notify ? await sendCreditGrantedEmail(body.userId, cents) : false;
  return NextResponse.json({ ok: true, emailed, ...(await summary(body.userId)) });
}
