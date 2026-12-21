import type Stripe from 'stripe';
import { getAdminClient } from '@/lib/supabase/server';
import { getStripe } from '@/lib/stripe/server';

// =============================================================================
// Jibly credit: euros the operator gives a member, spent on their next payment
// =============================================================================
// Ledger and balance: lib/supabase/migrations/2026-12-21-user-credits.sql.
//
// How a credit travels:
//   1. /api/stripe/create-payment-intent takes it off the card amount, writes
//      `credit` (cents) into the PaymentIntent metadata and reserves it
//      (a 'use' row keyed on the intent).
//   2. Everything that stores the booking's price adds the credit back
//      (intentPriceCents), so payment_amount stays THE PRICE. The traveller's
//      share, the wallet and the commission are computed on the full price:
//      Jibly pays for the gesture, never the traveller.
//   3. Refunds give back only what the card paid (lib/stripe/release.ts).
//      A booking cancelled or refunded in full drops out of the balance
//      query, so the credit comes back by itself.
//
// Never on a bargaining offer: those prices are checked to the cent against
// pi.amount in /api/booking/negotiate, and a credit there would read as a
// lower offer.
//
// Every helper here fails closed to "no credit": before the migration runs,
// or if the table cannot be read, checkout charges the full price as before.

/** The card must still pay this much: a card payment needs a real amount. */
export const CREDIT_MIN_CHARGE_CENTS = 100;
/** The most one gesture can be, so a typo in /admin cannot give 500 €. */
export const CREDIT_MAX_GRANT_CENTS = 10_000;

/** Credit (cents) taken off this PaymentIntent, from its metadata. */
export function intentCreditCents(pi: Pick<Stripe.PaymentIntent, 'metadata'>): number {
  const n = Number(pi.metadata?.credit || 0);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

/**
 * The booking's price for an amount Stripe reports: what the card paid plus
 * the credit. Use it wherever payment_amount is written from a PaymentIntent.
 */
export function intentPriceCents(
  pi: Pick<Stripe.PaymentIntent, 'metadata' | 'amount'>,
  amount: number = pi.amount
): number {
  return amount + intentCreditCents(pi);
}

/** What the member can spend now, in cents. 0 on any error. */
export async function creditBalanceCents(userId: string): Promise<number> {
  const { data, error } = await getAdminClient().rpc('credit_balance', { p_user: userId });
  if (error) {
    // 42883/42P01: the migration has not run yet. Anything else is worth a line.
    if (!['42883', '42P01', 'PGRST202'].includes(error.code ?? '')) {
      console.error('[credits] balance unreadable:', error.message);
    }
    return 0;
  }
  return Math.max(0, Number(data) || 0);
}

/**
 * Reserve `cents` of credit for this PaymentIntent. False when the balance no
 * longer covers it (another checkout took it) or the ledger is unreachable.
 */
export async function reserveCredit(userId: string, paymentIntentId: string, cents: number): Promise<boolean> {
  const { data, error } = await getAdminClient().rpc('reserve_credit', {
    p_user: userId,
    p_intent: paymentIntentId,
    p_cents: cents,
  });
  if (error) {
    console.error('[credits] reserve failed:', error.message);
    return false;
  }
  return data === true;
}

/** Credit spent on this PaymentIntent, from the ledger (0 when none). */
export async function creditForPaymentIntent(paymentIntentId: string | null | undefined): Promise<number> {
  if (!paymentIntentId) return 0;
  const { data, error } = await getAdminClient()
    .from('user_credits')
    .select('amount_cents')
    .eq('payment_intent_id', paymentIntentId)
    .maybeSingle();
  if (error) {
    if (!['42P01', 'PGRST205'].includes(error.code ?? '')) {
      console.error('[credits] use unreadable for', paymentIntentId, error.message);
    }
    return 0;
  }
  return data?.amount_cents ?? 0;
}

/**
 * Null when the credit on this intent is backed by a reservation in the ledger,
 * otherwise why not. Checked before any capture: a released reservation means
 * the same euros were given to another checkout, and the price is then short.
 */
export async function creditMismatch(pi: Stripe.PaymentIntent): Promise<string | null> {
  const credit = intentCreditCents(pi);
  if (!credit) return null;
  const { data, error } = await getAdminClient()
    .from('user_credits')
    .select('user_id, amount_cents')
    .eq('payment_intent_id', pi.id)
    .maybeSingle();
  if (error) return 'credit reservation unreadable';
  if (!data) return 'credit reservation missing';
  if (data.amount_cents !== credit) return 'credit does not match its reservation';
  if (pi.metadata?.userId && data.user_id !== pi.metadata.userId) return 'credit reserved for someone else';
  return null;
}

/**
 * Give back credit held by checkouts that were opened and never paid.
 *
 * Each time the payment form opens it creates a PaymentIntent, and one carrying
 * credit reserves it. Close the form and reopen it, and without this the second
 * one would find the credit already taken. An intent still waiting for a card
 * is cancelled (so it cannot be paid later at the reduced price) and its
 * reservation dropped. Authorised ones are kept: their booking is on its way.
 */
export async function releaseUnpaidReservations(userId: string): Promise<void> {
  try {
    const admin = getAdminClient();
    const { data: uses, error } = await admin
      .from('user_credits')
      .select('payment_intent_id')
      .eq('user_id', userId)
      .eq('kind', 'use');
    if (error || !uses?.length) return;

    const ids = uses.map((u) => u.payment_intent_id as string);
    const { data: booked } = await admin
      .from('booking_intents')
      .select('payment_intent_id')
      .in('payment_intent_id', ids);
    const attached = new Set((booked ?? []).map((b) => b.payment_intent_id));

    const stripe = getStripe();
    for (const id of ids.filter((i) => !attached.has(i)).slice(0, 10)) {
      const pi = await stripe.paymentIntents.retrieve(id).catch(() => null);
      if (!pi) continue;
      const unpaid = ['requires_payment_method', 'requires_confirmation', 'requires_action'].includes(pi.status);
      if (unpaid) {
        try {
          await stripe.paymentIntents.cancel(id);
        } catch {
          continue; // paid meanwhile, or Stripe unreachable: keep the reservation
        }
      } else if (pi.status !== 'canceled') {
        continue;
      }
      await admin.from('user_credits').delete().eq('payment_intent_id', id).eq('kind', 'use');
    }
  } catch (e: any) {
    console.error('[credits] releasing unpaid reservations failed:', e?.message);
  }
}
