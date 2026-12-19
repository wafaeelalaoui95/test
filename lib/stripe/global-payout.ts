import type Stripe from 'stripe';
import { getStripe } from './server';
import { stripeV2, StripeV2Error, financialAccountId } from './global-api';
import { GLOBAL_PAYOUTS_ON, GLOBAL_BANK_FEE_CENTS } from './global-countries';
import { getAdminClient } from '@/lib/supabase/server';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';
import { emailTemplates } from '@/lib/email';
import { emailLang } from '@/lib/email/language';
import { firstName as personFirstName } from '@/lib/utils';
import type { PayoutResult } from './payout';

// =============================================================================
// Paying a traveller whose bank Stripe Connect cannot reach
// =============================================================================
// Three legs, none instant:
//   1. Jibly's payments balance → Global Payouts balance   (v1 Payout)
//   2. Global Payouts balance  → the traveller's bank      (v2 PayoutIntent)
//   3. the bank accepts, or sends it back days later       (OutboundPayment)
//
// Nothing waits: each call goes as far as it can and the hourly settle-payouts
// sweep picks it up from the recorded state. Creating money movement always
// carries an idempotency key derived from the row, so re-running a step cannot
// repeat it.
//
// Unlike a Connect transfer, money sent here CANNOT be reversed.

export type GlobalRecipient = {
  user_id: string;
  stripe_recipient_id: string;
  payout_method_id: string;
  country: string;
  currency: string;
  bank_name: string | null;
  bank_last4: string | null;
  status: 'pending' | 'active' | 'rejected';
};

const RECIPIENT_COLUMNS =
  'user_id, stripe_recipient_id, payout_method_id, country, currency, bank_name, bank_last4, status';

/**
 * This traveller's Global Payouts destination, if they chose one.
 * Throws on a failed read: "unreadable" must not be mistaken for "none".
 */
export async function getGlobalRecipient(
  userId: string
): Promise<GlobalRecipient | null> {
  if (!GLOBAL_PAYOUTS_ON) return null;
  const { data, error } = await getAdminClient()
    .from('global_payout_recipients')
    .select(RECIPIENT_COLUMNS)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(`global recipient read failed: ${error.message}`);
  return (data as GlobalRecipient | null) ?? null;
}

/** Re-ask Stripe about a recipient it was still checking. Never throws. */
export async function refreshGlobalRecipient(
  r: GlobalRecipient
): Promise<GlobalRecipient> {
  if (r.status !== 'pending') return r;
  try {
    const account = await stripeV2(
      'GET',
      `/v2/core/accounts/${r.stripe_recipient_id}?include[0]=configuration.recipient&include[1]=requirements`
    );
    if (!isRecipientActive(account)) return r;
    const { error } = await getAdminClient()
      .from('global_payout_recipients')
      .update({ status: 'active', updated_at: new Date().toISOString() })
      .eq('user_id', r.user_id)
      .eq('stripe_recipient_id', r.stripe_recipient_id);
    if (error) throw new Error(error.message);
    await setPayable(r.user_id, true);
    return { ...r, status: 'active' };
  } catch (e: any) {
    console.error(`[global-payout] refresh failed for ${r.user_id}:`, e?.message);
    return r;
  }
}

export function isRecipientActive(account: any): boolean {
  return (
    account?.configuration?.recipient?.capabilities?.bank_accounts?.local
      ?.status === 'active'
  );
}

/**
 * profiles.stripe_payouts_enabled is what the whole site reads as "can this
 * person be paid?", so it carries the answer for both routes.
 */
export async function setPayable(userId: string, payable: boolean) {
  const { error } = await getAdminClient()
    .from('profiles')
    .update({
      stripe_payouts_enabled: payable,
      stripe_onboarded_at: payable ? new Date().toISOString() : null,
    })
    .eq('id', userId);
  if (error) throw new Error(`could not update payable flag: ${error.message}`);
}

/**
 * Cents to keep ready beyond the payment and its fee: Stripe's conversion (up
 * to 1%) and the rate moving between the two legs. Out of Jibly's commission.
 */
const conversionReserve = (sendCents: number) => Math.ceil(sendCents * 0.015) + 20;

/** Everything one payment needs in the Global Payouts balance. */
const totalNeeded = (sendCents: number, bankFeeCents: number) =>
  sendCents + bankFeeCents + conversionReserve(sendCents);

/**
 * Pay (or keep paying) one delivered booking. Same contract as
 * transferToTraveler, which calls this after its own dispute checks.
 */
export async function sendGlobalPayout(params: {
  bookingIntentId: string;
  recipient: GlobalRecipient;
  travelerCents: number;
  feeCents: number;
  chargeId: string;
}): Promise<PayoutResult> {
  const { bookingIntentId, travelerCents, feeCents, chargeId } = params;
  const admin = getAdminClient();
  try {
    const recipient = await refreshGlobalRecipient(params.recipient);
    if (recipient.status !== 'active') {
      return { status: 'skipped', reason: 'not_onboarded' };
    }

    // Irreversible, so look at the booking as it is NOW, not as the caller
    // read it. A partial refund changes the amount owed: that needs a person.
    const { data: booking, error: bErr } = await admin
      .from('booking_intents')
      .select('payment_status, refunded_amount, transfer_id')
      .eq('id', bookingIntentId)
      .maybeSingle();
    if (bErr || !booking) return { status: 'failed', reason: 'booking unreadable' };
    if (booking.transfer_id) {
      return { status: 'already_sent', transferId: booking.transfer_id };
    }
    if (booking.payment_status !== 'captured' || (booking.refunded_amount ?? 0) > 0) {
      return { status: 'skipped', reason: 'global_needs_review' };
    }

    const sendCents = travelerCents - GLOBAL_BANK_FEE_CENTS;
    if (sendCents <= 0) {
      return { status: 'failed', reason: 'amount does not cover the bank fee' };
    }

    // The sender's card payment takes a few days to become spendable. Until
    // then, paying would spend money held for someone else's parcel.
    const charge = await getStripe().charges.retrieve(chargeId, {
      expand: ['balance_transaction'],
    });
    const bt = charge.balance_transaction as Stripe.BalanceTransaction | null;
    if (!bt || bt.available_on * 1000 > Date.now()) {
      return { status: 'skipped', reason: 'global_awaiting_funds' };
    }

    const { data: attempts, error: aErr } = await admin
      .from('global_payouts')
      .select('*')
      .eq('booking_intent_id', bookingIntentId)
      .order('created_at', { ascending: false })
      .limit(1);
    if (aErr) return { status: 'failed', reason: aErr.message };
    const last: any = attempts?.[0] ?? null;

    let row: any =
      last && !['failed', 'returned'].includes(last.status) ? last : null;
    if (row?.status === 'needs_review') {
      return { status: 'skipped', reason: 'global_needs_review' };
    }

    if (!row) {
      // A previous attempt that came back left its money in the Global Payouts
      // balance: only top up what is missing.
      const target = totalNeeded(sendCents, GLOBAL_BANK_FEE_CENTS);
      const { data: created, error: cErr } = await admin
        .from('global_payouts')
        .insert({
          booking_intent_id: bookingIntentId,
          user_id: recipient.user_id,
          recipient_id: recipient.stripe_recipient_id,
          payout_method_id: recipient.payout_method_id,
          currency: recipient.currency,
          send_cents: sendCents,
          bank_fee_cents: GLOBAL_BANK_FEE_CENTS,
          jibly_fee_cents: feeCents,
          funding_cents: Math.max(0, target - (last?.recovered_cents ?? 0)),
        })
        .select('*')
        .single();
      // 23505: another request opened this attempt a moment ago. Leave it to it.
      if (cErr?.code === '23505') {
        return { status: 'skipped', reason: 'global_in_progress' };
      }
      if (cErr) return { status: 'failed', reason: cErr.message };
      row = created;
    }

    // --- Leg 1 ---------------------------------------------------------------
    if (row.funding_cents > 0 && !row.payout_intent_id) {
      if (!row.funding_payout_id) {
        const balance = await getStripe().balance.retrieve();
        const eur = balance.available.find((b) => b.currency === 'eur')?.amount ?? 0;
        if (eur < row.funding_cents) {
          console.error(
            `[global-payout] booking ${bookingIntentId}: ${eur} EUR cents available, ` +
              `${row.funding_cents} needed. Is an automatic payout emptying the Stripe balance?`
          );
          return { status: 'skipped', reason: 'global_awaiting_funds' };
        }
        let created: Stripe.Payout;
        try {
          created = await getStripe().payouts.create(
            {
              amount: row.funding_cents,
              currency: 'eur',
              // Newer than the installed SDK's types.
              payout_method: financialAccountId(),
              description: `Jibly global payout · booking ${bookingIntentId}`,
              metadata: { bookingIntentId, globalPayoutId: row.id },
            } as Stripe.PayoutCreateParams,
            { idempotencyKey: `gp_fund_${row.id}_${row.funding_attempt}` }
          );
        } catch (e: any) {
          // A clear refusal is remembered against the key for a day, so the
          // next try needs a new one. A network error must KEEP the key: the
          // money may have moved.
          if (e?.type === 'StripeInvalidRequestError') {
            await updateRow(row.id, { funding_attempt: row.funding_attempt + 1 });
          }
          throw e;
        }
        await updateRow(row.id, { funding_payout_id: created.id });
        row.funding_payout_id = created.id;
      }

      const funding = await getStripe().payouts.retrieve(row.funding_payout_id);
      if (funding.status === 'failed' || funding.status === 'canceled') {
        // The money is back in the payments balance: fund again next time.
        await updateRow(row.id, {
          funding_payout_id: null,
          funding_attempt: row.funding_attempt + 1,
        });
        return { status: 'failed', reason: `funding ${funding.status}` };
      }
      if (funding.status !== 'paid') {
        return { status: 'skipped', reason: 'global_awaiting_funds' };
      }
    }

    // --- Leg 2 ---------------------------------------------------------------
    if (!row.payout_intent_id) {
      // The recipient as it is now: bank details may have changed while the
      // funding was on its way.
      const destination = {
        recipient_id: recipient.stripe_recipient_id,
        payout_method_id: recipient.payout_method_id,
        currency: recipient.currency,
      };
      const intent = await stripeV2('POST', '/v2/money_management/payout_intents', {
        idempotencyKey: `gp_send_${row.id}`,
        body: {
          from: { financial_account: financialAccountId(), currency: 'eur' },
          to: {
            recipient: destination.recipient_id,
            payout_method: destination.payout_method_id,
            currency: destination.currency,
          },
          amount: { value: row.send_cents, currency: 'eur' },
          // Manual: the fees are read before anything leaves (see advance).
          confirmation_method: 'manual',
          description: `Jibly payout · booking ${bookingIntentId}`,
          statement_descriptor: 'JIBLY',
          metadata: { bookingIntentId, globalPayoutId: row.id },
        },
      });
      const patch = { ...destination, payout_intent_id: intent.id, status: 'sending' };
      await updateRow(row.id, patch);
      Object.assign(row, patch);
    }

    const { error: recErr } = await admin
      .from('booking_intents')
      .update({
        transfer_id: row.payout_intent_id,
        transfer_amount: row.send_cents,
        platform_fee_amount: row.jibly_fee_cents,
        transferred_at: new Date().toISOString(),
      })
      .eq('id', bookingIntentId);
    if (recErr) {
      // The live row above is what prevents a second payment; the next sweep
      // writes this again.
      console.error(
        `[global-payout] ${row.payout_intent_id} not recorded on ${bookingIntentId}:`,
        recErr.message
      );
    }

    const state = await advance(row);
    if (state === 'needs_review') {
      return { status: 'skipped', reason: 'global_needs_review' };
    }
    if (state === 'failed' || state === 'returned') {
      return { status: 'failed', reason: 'bank details refused' };
    }
    return {
      status: 'sent',
      transferId: row.payout_intent_id,
      travelerCents: row.send_cents,
      feeCents: row.jibly_fee_cents,
    };
  } catch (e: any) {
    console.error(`[global-payout] booking ${bookingIntentId}:`, e?.code, e?.message);
    return { status: 'failed', reason: e?.message ?? 'global payout failed' };
  }
}

async function updateRow(id: string, patch: Record<string, unknown>) {
  const { error } = await getAdminClient()
    .from('global_payouts')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(`global_payouts ${id}: ${error.message}`);
}

/** Failures only the traveller can fix, by giving other bank details. */
const isBankProblem = (reason: string) =>
  reason.startsWith('payout_method_') || reason === 'to_destination_invalid';

/** More than the local-rail price: a wire, at £20. Never confirm that. */
function feesTooHigh(intent: any): boolean {
  return (intent.estimated_fees ?? []).some(
    (f: any) =>
      f.type === 'wire_payout_fee' ||
      ['swift', 'fedwire'].includes(f.network_fee_details?.network) ||
      (f.type !== 'foreign_exchange_fee' &&
        ['gbp', 'eur', 'usd'].includes(f.amount?.currency) &&
        f.amount.value > 500)
  );
}

type RowState = 'sending' | 'posted' | 'failed' | 'returned' | 'needs_review';

/** Move one payment order forward, according to what Stripe says about it. */
async function advance(row: any): Promise<RowState> {
  const path = `/v2/money_management/payout_intents/${row.payout_intent_id}`;
  let intent = await stripeV2('GET', path);

  if (intent.status === 'requires_action') {
    const failure: string | undefined =
      intent.next_action?.handle_failure?.failure_reason;

    if (failure && isBankProblem(failure)) {
      // Closed before it is marked failed: an order left open could still be
      // confirmed later, next to the one that replaces it.
      await stripeV2('POST', `${path}/cancel`, { body: {} });
      return bounce(row, 'failed', failure);
    }
    if (failure && failure !== 'insufficient_funds') {
      return review(row, failure);
    }
    if (!failure && feesTooHigh(intent)) {
      await stripeV2('POST', `${path}/cancel`, { body: {} });
      return review(row, 'fee_above_local_rate');
    }
    try {
      if (intent.fx_quote?.lock_status === 'expired') {
        await stripeV2('POST', `${path}/refresh_fx_quote`, { body: {} });
      }
      intent = await stripeV2('POST', `${path}/confirm`, { body: {} });
    } catch (e: any) {
      if (!(e instanceof StripeV2Error)) throw e;
      // Still waiting for confirmation; the next sweep tries again.
      console.error(`[global-payout] confirm ${row.payout_intent_id}:`, e.code, e.message);
      return 'sending';
    }
  }

  if (intent.status === 'canceled') return review(row, 'canceled_in_stripe');

  const outboundId: string | null = intent.latest_payout?.outbound_payment ?? null;
  if (outboundId) {
    const out = await stripeV2(
      'GET',
      `/v2/money_management/outbound_payments/${outboundId}`
    );
    if (out.status === 'returned') {
      const reason = out.status_details?.returned?.reason ?? 'returned';
      return isBankProblem(reason)
        ? bounce(row, 'returned', reason)
        : review(row, reason);
    }
    if (out.status === 'posted' && row.status !== 'posted') {
      await updateRow(row.id, {
        status: 'posted',
        outbound_payment_id: outboundId,
        credited_amount: intent.to?.credited?.value ?? null,
        posted_at: new Date().toISOString(),
      });
      row.status = 'posted';
    }
  }
  return row.status === 'posted' ? 'posted' : 'sending';
}

/** Stop and wait for a person. Keeps the booking out of every retry. */
async function review(row: any, reason: string): Promise<RowState> {
  await updateRow(row.id, { status: 'needs_review', failure_reason: reason });
  console.error(
    `[global-payout] NEEDS REVIEW: booking ${row.booking_intent_id}, ${row.payout_intent_id}: ${reason}`
  );
  return 'needs_review';
}

/**
 * The bank refused it. The booking is owed again, but retrying the same account
 * would fail the same way at £2.50 a time: hold until new details are given.
 */
async function bounce(
  row: any,
  status: 'failed' | 'returned',
  reason: string
): Promise<RowState> {
  const admin = getAdminClient();

  // Matches nothing if they already replaced their details since this was sent.
  const { data: current, error: rErr } = await admin
    .from('global_payout_recipients')
    .update({ status: 'rejected', updated_at: new Date().toISOString() })
    .eq('user_id', row.user_id)
    .eq('payout_method_id', row.payout_method_id)
    .select('user_id');
  if (rErr) throw new Error(rErr.message);
  if (current?.length) await setPayable(row.user_id, false);

  // Closed before the booking is owed again, so the next attempt never finds
  // this one still live.
  await updateRow(row.id, {
    status,
    failure_reason: reason,
    // Returned: Stripe keeps its fees, so only the payment itself came back.
    recovered_cents:
      status === 'returned'
        ? row.send_cents
        : totalNeeded(row.send_cents, row.bank_fee_cents),
  });

  const { error } = await admin
    .from('booking_intents')
    .update({
      transfer_id: null,
      transfer_amount: null,
      platform_fee_amount: null,
      transferred_at: null,
    })
    .eq('id', row.booking_intent_id)
    .eq('transfer_id', row.payout_intent_id);
  if (error) throw new Error(error.message);

  console.error(
    `[global-payout] ${status.toUpperCase()}: booking ${row.booking_intent_id}: ${reason}`
  );
  if (current?.length) await emailBankRefused(row);
  return status;
}

async function emailBankRefused(row: any) {
  try {
    const admin = getAdminClient();
    const { data: u } = await admin.auth.admin.getUserById(row.user_id);
    if (!u?.user?.email) return;
    const { data: p } = await admin
      .from('profiles')
      .select('full_name')
      .eq('id', row.user_id)
      .maybeSingle();
    const { error } = await getResend().emails.send({
      from: FROM_EMAIL,
      to: u.user.email,
      ...emailTemplates(emailLang(u.user)).payoutBankRefusedEmail({
        firstName: p?.full_name ? personFirstName(p.full_name) : null,
        amountEur: row.send_cents / 100,
      }),
    });
    if (error) console.error('[global-payout] resend error:', error);
  } catch (e: any) {
    console.error('[global-payout] could not email the traveller:', e?.message);
  }
}

/**
 * Hourly: follow payments Stripe has but the bank has not settled. A bank can
 * send money back days after Stripe calls it posted, hence the two weeks.
 */
export async function trackGlobalPayouts(): Promise<{
  tracked: number;
  problems: number;
}> {
  const tally = { tracked: 0, problems: 0 };
  if (!GLOBAL_PAYOUTS_ON) return tally;
  const admin = getAdminClient();

  const { data: pending } = await admin
    .from('global_payout_recipients')
    .select(RECIPIENT_COLUMNS)
    .eq('status', 'pending')
    .limit(50);
  for (const r of pending ?? []) await refreshGlobalRecipient(r as GlobalRecipient);

  const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const { data: rows, error } = await admin
    .from('global_payouts')
    .select('*')
    .not('payout_intent_id', 'is', null)
    .or(`status.eq.sending,and(status.eq.posted,posted_at.gte.${since})`)
    .order('updated_at', { ascending: true })
    .limit(100);
  if (error) {
    console.error('[global-payout] tracking query failed:', error.message);
    return tally;
  }
  for (const row of (rows ?? []) as any[]) {
    tally.tracked++;
    try {
      const state = await advance(row);
      if (state !== 'posted' && state !== 'sending') tally.problems++;
      // Moves it to the back of the queue.
      else await updateRow(row.id, {});
    } catch (e: any) {
      tally.problems++;
      console.error(`[global-payout] tracking ${row.id}:`, e?.message);
    }
  }
  return tally;
}
