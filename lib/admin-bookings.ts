import { DISPUTE_SETTLED_FILTER } from '@/lib/disputes';
import { nextStep, statusOf, type StepFacts } from '@/lib/admin-transactions';
import { GLOBAL_PAYOUTS_ON } from '@/lib/stripe/global-countries';

// =============================================================================
// Bookings as the operator sees them — database side
// =============================================================================
// Server only. Shared by /api/admin/transactions and /api/admin/person, so a
// booking reads the same wherever it is found. The rules are in
// lib/admin-transactions.ts.

const uniq = (ids: (string | null | undefined)[]) => [...new Set(ids.filter(Boolean))] as string[];

/** `in` lists travel in the URL, so a long one is read in slices. */
async function readIn(
  admin: any,
  table: string,
  columns: string,
  column: string,
  ids: string[],
  refine: (q: any) => any = (q) => q
): Promise<any[]> {
  const slices: string[][] = [];
  for (let i = 0; i < ids.length; i += 100) slices.push(ids.slice(i, i + 100));
  const out = await Promise.all(
    slices.map(async (part) => {
      const { data, error } = await refine(admin.from(table).select(columns).in(column, part));
      // Thrown, not skipped: with a fact missing, the list would tell the
      // operator to chase someone who has done nothing wrong.
      if (error) throw new Error(`${table}: ${error.message}`);
      return data ?? [];
    })
  );
  return out.flat();
}

/** Everything nextStep needs to know, for any number of bookings. */
export async function gatherFacts(admin: any, rows: any[]) {
  // Only money still held needs its trip and its payout looked at.
  const held = rows.filter((b) => b.payment_status === 'captured' && !b.transfer_id);
  const [disputes, people, trips, recipients, attempts] = await Promise.all([
    readIn(admin, 'disputes', 'booking_intent_id', 'booking_intent_id', uniq(rows.map((b) => b.id)), (q) =>
      q.not('status', 'in', DISPUTE_SETTLED_FILTER)
    ),
    readIn(
      admin,
      'profiles',
      'id, full_name, stripe_account_id, stripe_payouts_enabled',
      'id',
      uniq(rows.flatMap((b) => [b.sender_id, b.traveler_user_id]))
    ),
    readIn(admin, 'traveler_trips', 'id, departure_date, arrival_date', 'id', uniq(held.map((b) => b.traveler_trip_id))),
    GLOBAL_PAYOUTS_ON
      ? readIn(admin, 'global_payout_recipients', 'user_id, status', 'user_id', uniq(held.map((b) => b.traveler_user_id)))
      : [],
    GLOBAL_PAYOUTS_ON
      ? readIn(admin, 'global_payouts', 'booking_intent_id, status, created_at', 'booking_intent_id', uniq(held.map((b) => b.id)), (q) =>
          q.order('created_at', { ascending: true })
        )
      : [],
  ]);

  const disputed = new Set(disputes.map((d) => d.booking_intent_id));
  const personById = new Map<string, any>(people.map((p) => [p.id, p]));
  const tripById = new Map<string, any>(trips.map((t) => [t.id, t]));
  const recipientByUser = new Map<string, string>(recipients.map((r) => [r.user_id, r.status]));
  // Oldest first, so the latest attempt is the one left in the map.
  const attemptByBooking = new Map<string, string>(attempts.map((a) => [a.booking_intent_id, a.status]));

  const bankOf = (userId: string): StepFacts['bank'] => {
    // A bank outside Europe takes precedence, as it does in the payout itself.
    const recipient = recipientByUser.get(userId);
    if (recipient === 'active') return 'ready';
    if (recipient === 'rejected') return 'rejected';
    if (recipient) return 'checking';
    const p = personById.get(userId);
    return p?.stripe_account_id && p.stripe_payouts_enabled ? 'ready' : 'missing';
  };

  return {
    nameOf: (id: string | null): string | null => (id ? personById.get(id)?.full_name ?? null : null),
    factsOf: (b: any): StepFacts => {
      const t = tripById.get(b.traveler_trip_id);
      return {
        openDispute: disputed.has(b.id),
        bank: bankOf(b.traveler_user_id),
        globalStatus: attemptByBooking.get(b.id) ?? null,
        tripDate: t?.arrival_date ?? t?.departure_date ?? null,
      };
    },
  };
}

/** One list line per booking: who, what, how much, where it stands. Throws. */
export async function bookingRows(admin: any, rows: any[]) {
  const { factsOf, nameOf } = await gatherFacts(admin, rows);
  return rows.map((b) => {
    const facts = factsOf(b);
    return {
      id: b.id as string,
      createdAt: b.created_at as string,
      route: `${b.pickup_city ?? '?'} → ${b.destination_city ?? '?'}`,
      item: b.item_title || b.item_category,
      euros: b.payment_amount != null ? b.payment_amount / 100 : b.proposed_price ?? null,
      paid: b.payment_amount != null,
      senderName: nameOf(b.sender_id),
      travelerName: nameOf(b.traveler_user_id),
      hasPhoto: !!b.photo_url || !!b.delivery_proof_url,
      status: statusOf(b, facts.openDispute),
      step: nextStep(b, facts),
    };
  });
}
