import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminClient } from '@/lib/supabase/server';
import { getAdminContext } from '@/lib/admin';
import { transferToTraveler } from '@/lib/stripe/payout';
import { getGlobalRecipient } from '@/lib/stripe/global-payout';
import { getStripe } from '@/lib/stripe/server';
import { isAccountPayable, syncConnectAccount } from '@/lib/stripe/connect';
import type Stripe from 'stripe';
import { isDisputeSettled } from '@/lib/disputes';

/**
 * GET  /api/admin/disputes   — every report, newest first
 * POST /api/admin/disputes   — settle one
 *
 * The other half of the payout hold.
 *
 * lib/stripe/payout.ts refuses to transfer while a dispute on the booking is
 * unsettled, which is what the Marketplace Terms promise. On its own that is
 * only half a mechanism: nothing in the product could ever settle a dispute,
 * so the first person to report a problem would have frozen that booking's
 * money permanently and the traveller would simply never be paid. A hold with
 * no release is not a hold, it is a loss.
 *
 * So this route exists to end the argument. It writes the operator's decision
 * and then immediately retries the payout, rather than leaving the money to be
 * noticed by the hourly sweep — an operator who has just decided in the
 * traveller's favour should see that reflected, not be asked to trust a cron.
 *
 * Deliberately NOT a refund tool. Deciding for the sender means money going
 * back, and that already has a route with its own reversal logic
 * (/api/stripe/refund). Two tools that both move money in the same screen is
 * how one of them gets used by accident.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { isAdmin } = await getAdminContext();
  if (!isAdmin) {
    // Same shape as any unknown route, matching /api/admin/overview: an
    // operator console shouldn't confirm its own existence.
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const admin = getAdminClient();

  // select('*') rather than a column list: this table's schema lives outside
  // this repo (08_trust_and_safety.sql), so naming columns here is a guess
  // that fails the whole query if it is wrong.
  const { data: disputes, error } = await admin
    .from('disputes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('[admin/disputes] query failed:', error.message);
    return NextResponse.json({ error: 'Query failed' }, { status: 500 });
  }

  const rows = disputes ?? [];
  if (!rows.length) return NextResponse.json({ disputes: [] });

  // The booking is the context the decision actually turns on: was it
  // delivered, has the money moved, how much is being held.
  const bookingIds = [...new Set(rows.map((d: any) => d.booking_intent_id).filter(Boolean))];
  const { data: bookings } = bookingIds.length
    ? await admin
        .from('booking_intents')
        .select(
          'id, pickup_city, destination_city, item_title, payment_amount, payment_status, transfer_id, received_confirmed_at, auto_released_at, delivery_proof_url, delivery_proof_uploaded_at, traveler_user_id, sender_id'
        )
        .in('id', bookingIds)
    : { data: [] as any[] };
  const bookingById = new Map((bookings ?? []).map((b: any) => [b.id, b]));

  const personIds = [
    ...new Set(
      rows
        .flatMap((d: any) => [d.reporter_id, d.reported_user_id])
        .concat((bookings ?? []).map((b: any) => b.traveler_user_id))
        .filter(Boolean)
    ),
  ];
  const { data: people } = personIds.length
    ? await admin
        .from('profiles')
        .select('id, full_name, stripe_payouts_enabled')
        .in('id', personIds)
    : { data: [] as any[] };
  const nameById = new Map((people ?? []).map((p: any) => [p.id, p.full_name]));
  const payableById = new Map(
    (people ?? []).map((p: any) => [p.id, !!p.stripe_payouts_enabled])
  );

  // A booking is held if ANY report on it is still live, not just this one.
  const liveByBooking = new Set(
    rows.filter((d: any) => !isDisputeSettled(d.status)).map((d: any) => d.booking_intent_id)
  );

  return NextResponse.json({
    disputes: rows.map((d: any) => {
      const b = bookingById.get(d.booking_intent_id);
      const travelerSide = !b?.traveler_user_id
        ? null
        : d.reporter_id === b.traveler_user_id
          ? 'reporter'
          : d.reported_user_id === b.traveler_user_id
            ? 'reported'
            : null;
      return {
        id: d.id,
        bookingId: d.booking_intent_id,
        category: d.category,
        description: d.description,
        status: d.status,
        settled: isDisputeSettled(d.status),
        createdAt: d.created_at,
        adminNotes: d.admin_notes ?? null,
        photos: d.photos_urls ?? [],
        reporter: nameById.get(d.reporter_id) ?? null,
        reported: nameById.get(d.reported_user_id) ?? null,
        // Which name is the traveller, so the buttons can say « voyageur » /
        // « expéditeur » instead of « signaleur » / « autre partie ».
        travelerSide,
        booking: b
          ? {
              route: `${b.pickup_city} → ${b.destination_city}`,
              itemLabel: b.item_title,
              euros: (b.payment_amount ?? 0) / 100,
              paymentStatus: b.payment_status,
              // What the operator needs at a glance: is this booking's money
              // still sitting here because of THIS dispute, or has it already
              // gone out?
              paidOut: !!b.transfer_id,
              delivered: !!(b.received_confirmed_at || b.auto_released_at),
              hasProof: !!b.delivery_proof_url,
              payout: payoutLine(
                b,
                liveByBooking.has(b.id),
                b.traveler_user_id ? payableById.get(b.traveler_user_id) ?? null : null
              ),
            }
          : null,
      };
    }),
  });
}

const schema = z.object({
  disputeId: z.string().uuid(),
  // The statuses an operator can move a report to. 'open' is absent on
  // purpose: reopening is not a decision, and if it is ever needed it should
  // be its own deliberate action rather than a value in a dropdown.
  status: z.enum([
    'investigating',
    'resolved_for_reporter',
    'resolved_for_reported',
    'closed',
  ]),
  note: z.string().trim().max(2000).optional(),
  // The operator's tick-box « Envoyer le paiement au voyageur ». Explicit on
  // purpose: who "won" a report does not say by itself whether the money
  // should go, and the operator should never have to guess what a button does
  // to it.
  payTraveler: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const { isAdmin, userId } = await getAdminContext();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const admin = getAdminClient();

  const { data: dispute } = await admin
    .from('disputes')
    .select('*')
    .eq('id', body.disputeId)
    .maybeSingle();
  if (!dispute) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  // The status write is on its own, and it is the one that must succeed: it is
  // what the payout guard reads. Everything else about this decision is
  // commentary, and commentary must not be able to block the release of money.
  const { error: statusErr } = await admin
    .from('disputes')
    .update({ status: body.status })
    .eq('id', body.disputeId);

  if (statusErr) {
    console.error('[admin/disputes] status update failed:', statusErr.message);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }

  const settled = isDisputeSettled(body.status);

  // Best-effort, like the notification writes elsewhere: these columns are in
  // the same out-of-repo schema, and a decision that was recorded but not
  // annotated is still a decision.
  try {
    const extra: Record<string, unknown> = {};
    if (body.note) extra.admin_notes = body.note;
    if (settled && !dispute.resolved_at) extra.resolved_at = new Date().toISOString();
    if (Object.keys(extra).length) {
      const { error } = await admin.from('disputes').update(extra).eq('id', body.disputeId);
      if (error) {
        console.error('[admin/disputes] annotation failed (status is set):', error.message);
      }
    }
  } catch (e: any) {
    console.error('[admin/disputes] annotation threw (status is set):', e?.message);
  }

  // Settling lifts the payout hold, but lifting the hold is not paying: a
  // payout also needs the delivery to be over (code read out, or the
  // auto-release clock). A sender who refuses to type the code would leave a
  // traveller the operator had just sided with waiting days — or for ever, if
  // there was no proof.
  //
  // So the operator says it in so many words — « Envoyer le paiement au
  // voyageur » — and only then is the delivery closed (auto_released_at, the
  // column every payout path already reads as "closed without the code") and
  // the transfer attempted, right here. Only on a settled status: paying during
  // a live dispute is exactly what the hold exists to prevent. Without the box,
  // nothing moves beyond what the normal paths would do anyway.
  let payout: PayoutOutcome | null = null;
  if (settled && body.payTraveler) {
    try {
      payout = await payTravelerNow(admin, dispute.booking_intent_id);
    } catch (e: any) {
      console.error('[admin/disputes] payout failed:', e?.message);
      payout = { state: 'failed', detail: e?.message ?? 'erreur inconnue' };
    }
  }

  // No in-app notification to either party on purpose: the operator answers
  // members personally by e-mail, and a generic "report reviewed" line only
  // confuses them (the reported side never knew there was a report).

  console.log(
    `[admin/disputes] ${body.disputeId} → ${body.status} by ${userId}${
      payout ? ` (payout: ${payout.state}${payout.detail ? ` — ${payout.detail}` : ''})` : ''
    }`
  );

  return NextResponse.json({ ok: true, status: body.status, settled, payout });
}

// =============================================================================
// Paying the traveller on the operator's word
// =============================================================================

/** What the operator is told happened to the money, in their own words. */
type PayoutOutcome = {
  state: 'sent' | 'paid' | 'held' | 'failed' | 'no_booking';
  detail?: string;
};

const HELD_REASONS: Record<string, string> = {
  not_onboarded:
    'le voyageur n’a pas fini son compte de versement (Stripe) — ça partira dès qu’il / elle l’aura fait',
  disputed: 'un autre signalement est encore ouvert sur cette réservation',
  no_charge: 'paiement introuvable chez Stripe',
  no_traveler: 'aucun voyageur sur la réservation',
  purchase_not_reported: 'achat « Achète-le pour moi » pas encore déclaré par le voyageur',
  global_awaiting_funds:
    'virement hors Europe : l’argent n’est pas encore disponible chez Stripe — ça partira tout seul',
  global_in_progress: 'virement hors Europe déjà en cours',
  global_needs_review: 'virement hors Europe bloqué — à vérifier dans Stripe (Global Payouts)',
};

async function payTravelerNow(
  admin: ReturnType<typeof getAdminClient>,
  bookingId: string
): Promise<PayoutOutcome> {
  const { data: booking } = await admin
    .from('booking_intents')
    .select(
      'id, traveler_user_id, payment_status, payment_intent_id, payment_amount, transfer_id, received_confirmed_at, auto_released_at, archived_at, refunded_amount'
    )
    .eq('id', bookingId)
    .maybeSingle();
  if (!booking) return { state: 'no_booking' };
  if (booking.transfer_id) return { state: 'paid' };

  if (booking.payment_status !== 'captured') {
    return { state: 'held', detail: `paiement ${paymentStatusLabel(booking.payment_status)}` };
  }
  if ((booking.refunded_amount ?? 0) > 0) {
    // A partial refund changes what the traveller is owed: a sum for a human,
    // not for a tick-box.
    return { state: 'held', detail: 'un remboursement partiel a déjà été fait — à régler à la main' };
  }
  if (booking.archived_at) {
    return { state: 'held', detail: 'réservation archivée' };
  }

  if (!booking.received_confirmed_at && !booking.auto_released_at) {
    // The operator's decision closes the delivery. Same null re-checks as the
    // auto-release cron: if the sender confirms at this very instant, their
    // confirmation stands and this writes nothing — either way it is closed.
    const { error } = await admin
      .from('booking_intents')
      .update({ auto_released_at: new Date().toISOString() })
      .eq('id', booking.id)
      .is('auto_released_at', null)
      .is('received_confirmed_at', null);
    if (error) return { state: 'failed', detail: error.message };
  }

  // Ask Stripe, not the profile. transferToTraveler reads the cached
  // profiles.stripe_payouts_enabled flag, which is only as fresh as the last
  // account.updated webhook — and a stale `false` showed an operator « compte
  // Stripe pas fini » for a traveller Stripe itself listed as enabled. Re-read
  // the account and re-sync the flag first, and if it really is not payable,
  // say exactly what Stripe is waiting for.
  // Not for a bank outside Europe: no Connect account exists, and
  // transferToTraveler checks that route itself.
  if (booking.traveler_user_id && !(await getGlobalRecipient(booking.traveler_user_id))) {
    const { data: traveler } = await admin
      .from('profiles')
      .select('stripe_account_id')
      .eq('id', booking.traveler_user_id)
      .maybeSingle();
    if (!traveler?.stripe_account_id) {
      return { state: 'held', detail: 'aucun compte Stripe enregistré sur le profil du voyageur' };
    }
    const account = await getStripe().accounts.retrieve(traveler.stripe_account_id);
    await syncConnectAccount(account);
    if (!isAccountPayable(account)) {
      return { state: 'held', detail: whyNotPayable(account) };
    }
  }

  // transferToTraveler re-checks everything that matters (already paid, live
  // dispute, payout account) and reports those as values, never throws.
  const pi = booking.payment_intent_id
    ? await getStripe().paymentIntents.retrieve(booking.payment_intent_id)
    : null;
  const result = await transferToTraveler({
    bookingIntentId: booking.id,
    travelerUserId: booking.traveler_user_id,
    existingTransferId: booking.transfer_id,
    amountCents: booking.payment_amount ?? 0,
    chargeId: pi
      ? typeof pi.latest_charge === 'string'
        ? pi.latest_charge
        : pi.latest_charge?.id ?? null
      : null,
  });

  if (result.status === 'sent') {
    return { state: 'sent', detail: formatCents(result.travelerCents) };
  }
  if (result.status === 'already_sent') return { state: 'paid' };
  if (result.status === 'skipped') {
    return { state: 'held', detail: HELD_REASONS[result.reason] ?? result.reason };
  }
  return { state: 'failed', detail: result.reason };
}

/** isAccountPayable's checks, in words, with the account id to look it up. */
function whyNotPayable(account: Stripe.Account): string {
  const reasons: string[] = [];
  const req = account.requirements;
  if (account.payouts_enabled !== true) reasons.push('versements désactivés chez Stripe');
  if (account.details_submitted !== true) reasons.push('formulaire Stripe pas envoyé');
  if (req?.disabled_reason) reasons.push(`compte bloqué (${req.disabled_reason})`);
  const due = [...new Set([...(req?.currently_due ?? []), ...(req?.past_due ?? [])])];
  if (due.length) reasons.push(`Stripe demande : ${due.join(', ')}`);
  return `compte Stripe ${account.id} pas payable — ${reasons.join(' ; ') || 'raison inconnue'}`;
}

function paymentStatusLabel(s: string | null | undefined): string {
  switch (s) {
    case 'captured':
      return 'débité';
    case 'authorized':
      return 'autorisé, pas encore débité';
    case 'refunded':
      return 'remboursé';
    case 'canceled':
      return 'annulé';
    case 'unpaid':
      return 'jamais payé';
    case 'failed':
      return 'échoué';
    default:
      return s ?? 'inconnu';
  }
}

function formatCents(cents: number): string {
  return `${(cents / 100).toFixed(2).replace('.', ',')} €`;
}

/**
 * One line the operator can read: where is this booking's money right now?
 * Same order of checks as payTravelerNow and transferToTraveler, so the screen
 * says what the tick-box would run into.
 */
function payoutLine(
  b: any,
  liveDispute: boolean,
  travelerPayable: boolean | null
): { tone: 'done' | 'wait' | 'block'; text: string } {
  if (b.transfer_id) return { tone: 'done', text: 'Versé au voyageur' };
  if (b.payment_status !== 'captured') {
    return {
      tone: 'block',
      text: `Paiement ${paymentStatusLabel(b.payment_status)} — rien à verser`,
    };
  }
  if (liveDispute) {
    return { tone: 'block', text: 'Argent débité, versement bloqué par le signalement' };
  }
  if (!(b.received_confirmed_at || b.auto_released_at)) {
    return {
      tone: 'wait',
      text: b.delivery_proof_uploaded_at
        ? 'Argent débité, livraison pas close (preuve déposée, code pas saisi)'
        : 'Argent débité, livraison pas close (pas de preuve, code pas saisi)',
    };
  }
  if (travelerPayable === false) {
    return {
      tone: 'block',
      text: 'Livraison close — le voyageur n’a pas fini son compte Stripe',
    };
  }
  return { tone: 'wait', text: 'Livraison close, versement en attente (passage horaire)' };
}
