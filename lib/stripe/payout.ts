import { getStripe } from './server';
import { splitAmount, ensurePayoutDescriptorById } from './connect';
import { getGlobalRecipient, sendGlobalPayout, type GlobalRecipient } from './global-payout';
import { getAdminClient } from '@/lib/supabase/server';
import { DISPUTE_SETTLED_FILTER } from '@/lib/disputes';
import { isPurchase, purchaseBudgetCents, purchaseChargeCents } from '@/lib/purchase';
import { creditForPaymentIntent } from '@/lib/credits';

export type PayoutResult =
  | { status: 'sent'; transferId: string; travelerCents: number; feeCents: number }
  | { status: 'already_sent'; transferId: string }
  | {
      status: 'skipped';
      reason:
        | 'no_traveler'
        | 'not_onboarded'
        | 'no_charge'
        | 'disputed'
        | 'purchase_not_reported'
        // Payouts outside Europe (lib/stripe/global-payout.ts). The first two
        // sort themselves out on a later sweep; the last needs a person.
        | 'global_awaiting_funds'
        | 'global_in_progress'
        | 'global_needs_review';
    }
  | { status: 'failed'; reason: string };

/**
 * Move the traveler's share of a captured booking onto their connected
 * account. Idempotent and non-throwing: every failure mode is returned as a
 * value, because the callers (capture route, webhook retry) have already taken
 * the sender's money and must not surface a payout problem as a payment
 * problem.
 *
 * The commission stays behind in the Jibly balance simply by not being
 * transferred — with separate charges and transfers there is no
 * application_fee to declare.
 */
export async function transferToTraveler(params: {
  bookingIntentId: string;
  travelerUserId: string | null;
  existingTransferId: string | null;
  amountCents: number;
  chargeId: string | null;
}): Promise<PayoutResult> {
  const { bookingIntentId, travelerUserId, existingTransferId, amountCents, chargeId } =
    params;

  // Idempotency: never pay the same booking twice. This is the single most
  // expensive bug available in this file, so it is the first check.
  if (existingTransferId) {
    return { status: 'already_sent', transferId: existingTransferId };
  }
  if (!travelerUserId) {
    console.warn(`[payout] booking ${bookingIntentId} has no traveler to pay`);
    return { status: 'skipped', reason: 'no_traveler' };
  }
  if (!chargeId) {
    // Without the charge we cannot set source_transaction, and the transfer
    // would draw on the platform's general balance instead of these funds.
    console.warn(`[payout] booking ${bookingIntentId} has no charge id`);
    return { status: 'skipped', reason: 'no_charge' };
  }

  const admin = getAdminClient();

  // A booking somebody is still arguing about does not pay out.
  //
  // The guard lives HERE rather than in the callers because there are three
  // doors into this transfer — the traveller entering the delivery code
  // (/api/confirm-receipt), the hourly sweep picking up a proved delivery that
  // ran its course (/api/cron/settle-payouts), and the account.updated webhook
  // paying someone who has just finished onboarding. Only /api/cron/auto-release
  // ever checked, which meant a dispute stopped the CLOCK and nothing else: a
  // sender could report a problem and the traveller could still be paid minutes
  // later by reading out a code. The terms promise a hold; a promise that
  // depends on which door was used is not one.
  //
  // Phrased as "not settled" rather than "is open" — see lib/disputes.ts, which
  // owns that list because it was previously written out here and in
  // auto-release with two status names the schema has never had.
  //
  // Nothing needs to unblock it afterwards. Resolving the dispute leaves the
  // booking captured, delivered and untransferred, which is precisely what the
  // hourly sweep looks for — so the money moves on the next pass, by itself.
  const { data: liveDispute, error: disputeErr } = await admin
    .from('disputes')
    .select('id')
    .eq('booking_intent_id', bookingIntentId)
    .not('status', 'in', DISPUTE_SETTLED_FILTER)
    .limit(1);

  if (disputeErr) {
    // An unreadable disputes table is not permission to pay. Holding costs a
    // traveller a few hours; releasing during a live dispute costs the money.
    console.error(
      `[payout] dispute check failed for ${bookingIntentId}, holding:`,
      disputeErr.message
    );
    return { status: 'skipped', reason: 'disputed' };
  }
  if (liveDispute?.length) {
    console.warn(`[payout] booking ${bookingIntentId} held — dispute under review`);
    return { status: 'skipped', reason: 'disputed' };
  }

  // « Achète-le pour moi » (lib/purchase.ts): part of this payment is the item
  // budget. The traveller is reimbursed the price they declared (with a
  // receipt), the unused budget goes back to the sender, and only the rest —
  // the service price — is split with Jibly's commission.
  const { data: purchaseRow } = await admin
    .from('booking_intents')
    .select('payment_intent_id, purchase_budget_eur, purchase_paid_eur, purchase_refunded_at, created_at')
    .eq('id', bookingIntentId)
    .maybeSingle();

  let reimburseCents = 0;
  let serviceAmountCents = amountCents;
  if (isPurchase(purchaseRow)) {
    const budgetCents = purchaseBudgetCents(purchaseRow!.purchase_budget_eur);
    const paidCents = Math.round(Number(purchaseRow!.purchase_paid_eur ?? 0) * 100);
    if (!paidCents || paidCents > budgetCents) {
      // Nothing to reimburse against: hold the whole payment until the
      // purchase is declared (or an operator sorts it out).
      console.warn(`[payout] booking ${bookingIntentId} held — purchase not reported`);
      return { status: 'skipped', reason: 'purchase_not_reported' };
    }

    // Unused budget back to the sender — once, BEFORE any transfer exists, so
    // refundBooking's proportional reversal logic never sees it.
    if (!purchaseRow!.purchase_refunded_at) {
      const leftover = budgetCents - paidCents;
      try {
        if (leftover > 0 && purchaseRow!.payment_intent_id) {
          await getStripe().refunds.create(
            {
              payment_intent: purchaseRow!.payment_intent_id,
              amount: leftover,
              metadata: { bookingIntentId, reason: 'purchase_budget_unused' },
            },
            { idempotencyKey: `purchase_refund_${bookingIntentId}` }
          );
        }
        const { error: refErr } = await admin
          .from('booking_intents')
          .update({
            purchase_refund_cents: leftover,
            purchase_refunded_at: new Date().toISOString(),
          })
          .eq('id', bookingIntentId);
        if (refErr) {
          console.error(`[payout] unused budget refunded but NOT recorded for ${bookingIntentId}:`, refErr);
        }
      } catch (e: any) {
        console.error(`[payout] unused-budget refund failed for ${bookingIntentId}:`, e?.message);
        return { status: 'failed', reason: e?.message ?? 'purchase refund failed' };
      }
    }

    reimburseCents = paidCents;
    serviceAmountCents = Math.max(
      0,
      amountCents - purchaseChargeCents(purchaseRow!.purchase_budget_eur)
    );
  }

  // Same split whichever way the money travels.
  const split = splitAmount(serviceAmountCents, purchaseRow?.created_at);
  const feeCents = split.feeCents;
  const travelerCents = split.travelerCents + reimburseCents;

  // A bank outside Europe goes through Global Payouts instead.
  let globalRecipient: GlobalRecipient | null;
  try {
    globalRecipient = await getGlobalRecipient(travelerUserId);
  } catch (e: any) {
    return { status: 'failed', reason: e?.message ?? 'recipient unreadable' };
  }
  if (globalRecipient) {
    return sendGlobalPayout({
      bookingIntentId,
      recipient: globalRecipient,
      travelerCents,
      feeCents,
      chargeId,
    });
  }

  // After the unused-budget refund on purpose: the sender gets their change
  // at delivery even if the traveller has not finished payout setup yet.
  const { data: traveler } = await admin
    .from('profiles')
    .select('stripe_account_id, stripe_payouts_enabled')
    .eq('id', travelerUserId)
    .maybeSingle();

  if (!traveler?.stripe_account_id || !traveler.stripe_payouts_enabled) {
    // Expected, not exceptional: the traveler can finish onboarding later and
    // the webhook will retry. The money is held by us until then.
    console.warn(
      `[payout] traveler ${travelerUserId} not payable yet (booking ${bookingIntentId})`
    );
    return { status: 'skipped', reason: 'not_onboarded' };
  }

  // Make sure the payout this transfer leads to reads "JIBLY" on the
  // traveler's bank statement, even on an account no webhook has touched since
  // the descriptor was introduced. Never throws.
  await ensurePayoutDescriptorById(traveler.stripe_account_id);

  // Jibly credit (lib/credits.ts): the card paid less than the price, and the
  // traveller's share can be more than that charge (5 € off a 17,75 € trip
  // leaves 12,75 € charged for a 15 € share). Stripe refuses a transfer larger
  // than its source_transaction, so a credited booking is paid from the Jibly
  // balance instead. A balance too low makes the transfer fail, and the hourly
  // sweep tries again.
  const creditCents = await creditForPaymentIntent(purchaseRow?.payment_intent_id);

  try {
    const transfer = await getStripe().transfers.create(
      {
        amount: travelerCents,
        currency: 'eur',
        destination: traveler.stripe_account_id,
        // Ties the transfer to the specific charge, so Stripe releases it as
        // those funds settle rather than drawing on our floating balance.
        ...(creditCents ? {} : { source_transaction: chargeId }),
        description: `Jibly payout · booking ${bookingIntentId}`,
        metadata: { bookingIntentId, travelerUserId },
      },
      {
        // Belt-and-braces against a double capture racing this function: Stripe
        // itself refuses a second transfer for the same booking.
        //
        // Scoped to the destination as well, because a booking can legitimately
        // need paying twice: reverse a transfer, and the traveler is owed again.
        // Keyed on the booking alone, Stripe answered that second attempt from
        // its 24-hour idempotency cache — the parameters no longer matched
        // (a recreated account has a new id), so it refused outright and the
        // traveler stayed unpaid with the sweep reporting success.
        //
        // Paying the same account twice for one booking is still blocked, by
        // the existingTransferId check at the top of this function. That is the
        // real guard; this one only stops a race.
        idempotencyKey: `payout_${bookingIntentId}_${traveler.stripe_account_id}`,
      }
    );

    const { error } = await admin
      .from('booking_intents')
      .update({
        transfer_id: transfer.id,
        transfer_amount: travelerCents,
        platform_fee_amount: feeCents,
        transferred_at: new Date().toISOString(),
      })
      .eq('id', bookingIntentId);

    if (error) {
      // Money moved but we failed to record it. The idempotency key above is
      // what stops a retry from paying twice, so log the key explicitly.
      console.error(
        `[payout] transfer ${transfer.id} sent but NOT recorded for booking ${bookingIntentId}:`,
        error
      );
    }

    return { status: 'sent', transferId: transfer.id, travelerCents, feeCents };
  } catch (e: any) {
    console.error(`[payout] transfer failed for ${bookingIntentId}:`, e?.message);
    return { status: 'failed', reason: e?.message ?? 'transfer failed' };
  }
}

/**
 * Pay out every delivered booking of this traveler that never got transferred.
 *
 * The retry path for payouts skipped as 'not_onboarded' at delivery time: the
 * traveler carried the parcel before sorting their bank details, so the money
 * stayed in the platform balance waiting for them to finish.
 *
 * Called from the account.updated webhook and from /api/connect/status. The
 * second caller matters more than it looks: the webhook only fires when Stripe
 * decides something changed, so without it a traveler could complete setup,
 * see "all set", and still not be paid until some unrelated event happened to
 * fire. transferToTraveler is idempotent, so calling this often is harmless.
 *
 * Bounded to 50 so a pathological account can't stall the webhook past
 * Stripe's timeout — the rest are picked up on the next call.
 */
export async function retryPendingPayouts(
  travelerUserId: string
): Promise<{ attempted: number; sent: number; failed: number; skipped: number }> {
  const tally = { attempted: 0, sent: 0, failed: 0, skipped: 0 };
  const admin = getAdminClient();
  const { data: pending } = await admin
    .from('booking_intents')
    .select('id, traveler_user_id, payment_intent_id, payment_amount, transfer_id')
    .eq('traveler_user_id', travelerUserId)
    .eq('payment_status', 'captured')
    .is('transfer_id', null)
    // Archived bookings are ones a human has decided will never settle — a
    // test row, or a traveler who cannot be paid. Without this they are
    // retried on every sweep, forever, and crowd out the real ones.
    .is('archived_at', null)
    // DELIVERED ONLY. Capture happens when the traveler accepts, so 'captured'
    // on its own says nothing about whether the parcel arrived — without this
    // filter, a traveler finishing payout setup would be paid for every parcel
    // they had merely agreed to carry.
    //
    // Delivered means either the recipient read out the delivery code
    // (received_confirmed_at) or a proved delivery ran its course unconfirmed
    // and uncontested (auto_released_at — see /api/cron/auto-release). This is
    // the filter that actually decides who gets paid; the sweep in
    // /api/cron/settle-payouts only picks which travelers to look at, so both
    // have to know about both columns or the second one silently does nothing.
    .or('received_confirmed_at.not.is.null,auto_released_at.not.is.null')
    .limit(50);

  if (!pending?.length) return tally;

  console.log(`[payout] retrying ${pending.length} payout(s) for ${travelerUserId}`);

  const stripe = getStripe();
  for (const booking of pending) {
    if (!booking.payment_intent_id || !booking.payment_amount) {
      tally.skipped++;
      continue;
    }
    tally.attempted++;
    // We need the charge id for source_transaction, and it isn't stored on the
    // booking — re-read the PaymentIntent to get it.
    const pi = await stripe.paymentIntents.retrieve(booking.payment_intent_id);
    // transferToTraveler reports every failure as a RETURN VALUE, never a
    // throw — so a caller that only counts exceptions reports success while
    // the traveler goes unpaid. That is exactly what happened: the sweep said
    // "failed: 0" on a run where the only transfer it attempted was refused.
    const result = await transferToTraveler({
      bookingIntentId: booking.id,
      travelerUserId,
      existingTransferId: booking.transfer_id,
      amountCents: booking.payment_amount,
      chargeId:
        typeof pi.latest_charge === 'string'
          ? pi.latest_charge
          : pi.latest_charge?.id ?? null,
    });

    if (result.status === 'sent' || result.status === 'already_sent') tally.sent++;
    else if (result.status === 'failed') tally.failed++;
    else tally.skipped++;
  }

  return tally;
}
