/**
 * Countries paid through Stripe Global Payouts rather than Connect.
 * Safe to import from the browser: no secrets, no server code.
 *
 * ONLY the countries Stripe reaches over its LOCAL rail, at £2.50 a payment
 * (decision 2026-12-15). The others need a £20 wire, more than many trips
 * earn, so they stay closed: UAE, Algeria, Egypt, Turkey, Nigeria...
 *
 * The US and Canada are absent too: Stripe lists them, but not what a UK
 * platform pays per payment.
 *
 * Source: docs.stripe.com/global-payouts/recipient-requirements, UK sender,
 * individual recipient.
 */
export const GLOBAL_COUNTRIES: Record<
  string,
  { currency: string; needsAddress?: boolean }
> = {
  AU: { currency: 'aud', needsAddress: true },
  BJ: { currency: 'xof', needsAddress: true },
  CI: { currency: 'xof' },
  CR: { currency: 'crc' },
  DO: { currency: 'dop', needsAddress: true },
  ID: { currency: 'idr' },
  IL: { currency: 'ils' },
  IN: { currency: 'inr' },
  JM: { currency: 'jmd' },
  MA: { currency: 'mad' },
  MX: { currency: 'mxn' },
  NE: { currency: 'xof' },
  NZ: { currency: 'nzd' },
  PE: { currency: 'pen' },
  PY: { currency: 'pyg' },
  SG: { currency: 'sgd' },
  SN: { currency: 'xof' },
  TN: { currency: 'tnd', needsAddress: true },
  TT: { currency: 'ttd' },
  UY: { currency: 'uyu' },
};

/**
 * Bank fee taken from the traveller on each payment: Stripe's £2.50, in euros
 * and rounded up for the exchange rate. Shown before they enter their account.
 * The currency conversion (up to 1%) is NOT in here: Jibly absorbs it.
 */
export const GLOBAL_BANK_FEE_CENTS = 300;

/**
 * The switch. NEXT_PUBLIC_ so the form and the server always agree. Baked in at
 * build time: changing it in Vercel needs a new deployment. On since 2026-12-16.
 */
export const GLOBAL_PAYOUTS_ON = process.env.NEXT_PUBLIC_GLOBAL_PAYOUTS === '1';

export function isGlobalCountry(code: string | null | undefined): boolean {
  return !!code && GLOBAL_PAYOUTS_ON && code.toUpperCase() in GLOBAL_COUNTRIES;
}
