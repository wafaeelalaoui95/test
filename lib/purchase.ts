// =============================================================================
// « Achète-le pour moi » — the traveller buys an item for the sender
// =============================================================================
// The sender sets a MAXIMUM budget for the item. That budget is charged with the
// traveller's fee in the same payment and held by Jibly. The traveller buys the
// item with their own money and declares the price paid (≤ budget) with a photo
// of the receipt. At delivery the traveller is reimbursed that price on top of
// their fee, and whatever is left of the budget goes back to the sender.
//
// Rules decided on 2026-12-02:
//   - no Jibly commission on the item — only the card processing cost is
//     passed on, so Jibly does not lose money holding it;
//   - budget capped at PURCHASE_MAX_EUR during the beta: the traveller advances
//     the money and the hold can last weeks.
//
// Everything about the traveller's fee (proposed_price, bargaining, the 15 %
// commission) is untouched: proposed_price stays the SERVICE total and the
// purchase charge is added on top only where Stripe is asked for money.

import { travelerNetFromTotal } from '@/lib/utils';

export const PURCHASE_MAX_EUR = 300;
export const PURCHASE_MIN_EUR = 1;
/** Card processing passed on to the sender on the item budget: 1.5 % + 0.25 €. */
export const PURCHASE_PROCESSING_BPS = 150;
export const PURCHASE_PROCESSING_FIXED_CENTS = 25;

type WithBudget = { purchase_budget_eur?: number | string | null };

/** The item budget in cents, or 0 when this is an ordinary parcel. */
export function purchaseBudgetCents(budgetEur: number | string | null | undefined): number {
  const v = Number(budgetEur ?? 0);
  if (!Number.isFinite(v) || v <= 0) return 0;
  return Math.round(v * 100);
}

/** Processing cost added on top of the budget, in cents. */
export function purchaseProcessingCents(budgetEur: number | string | null | undefined): number {
  const b = purchaseBudgetCents(budgetEur);
  if (!b) return 0;
  return Math.round((b * PURCHASE_PROCESSING_BPS) / 10000) + PURCHASE_PROCESSING_FIXED_CENTS;
}

/** What the purchase adds to the payment: budget + processing, in cents. */
export function purchaseChargeCents(budgetEur: number | string | null | undefined): number {
  const b = purchaseBudgetCents(budgetEur);
  return b ? b + purchaseProcessingCents(budgetEur) : 0;
}

/** Same, for a booking row. */
export function bookingPurchaseChargeCents(b: WithBudget | null | undefined): number {
  return purchaseChargeCents(b?.purchase_budget_eur);
}

/**
 * The part of a payment that pays for the SERVICE (traveller's fee + Jibly's
 * commission), i.e. what splitAmount / travelerNetFromTotal must be applied to.
 */
export function serviceCents(paymentAmountCents: number, b: WithBudget | null | undefined): number {
  return Math.max(0, paymentAmountCents - bookingPurchaseChargeCents(b));
}

export function isPurchase(b: WithBudget | null | undefined): boolean {
  return purchaseBudgetCents(b?.purchase_budget_eur) > 0;
}

/**
 * What the traveller is owed for a captured booking, in euros: their share of
 * the service price, plus the declared purchase price (reimbursement).
 */
export function travelerOwedEuros(
  b: WithBudget & {
    payment_amount?: number | null;
    purchase_paid_eur?: number | string | null;
    created_at?: string | null;
  }
): number {
  const service = travelerNetFromTotal(serviceCents(b.payment_amount ?? 0, b) / 100, b.created_at);
  return Math.round((service + Number(b.purchase_paid_eur ?? 0)) * 100) / 100;
}

/** Valid budget typed by a sender (whole or decimal euros). */
export function checkPurchaseBudget(v: number): boolean {
  return Number.isFinite(v) && v >= PURCHASE_MIN_EUR && v <= PURCHASE_MAX_EUR;
}
