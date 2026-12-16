/**
 * Minimal client for Stripe's v2 API, which Global Payouts lives on. The
 * installed SDK (v17) predates it, and upgrading the SDK that also moves the
 * live card payments, for a handful of calls, is not worth the risk.
 *
 * Request shapes were taken from the types in stripe-node 23.3.0-beta.1.
 */
const VERSION = '2026-11-18.preview';

export class StripeV2Error extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
  }
}

export async function stripeV2<T = any>(
  method: 'GET' | 'POST',
  path: string,
  opts: { body?: unknown; idempotencyKey?: string; onBehalfOf?: string } = {}
): Promise<T> {
  // Stripe recommends a restricted key for payouts in live mode; the main key
  // is used when none is set. Restricted key in Vercel since 2026-12-16.
  const key = (
    process.env.STRIPE_GLOBAL_PAYOUTS_KEY || process.env.STRIPE_SECRET_KEY
  )?.trim();
  if (!key) throw new Error('No Stripe key for Global Payouts');

  const res = await fetch(`https://api.stripe.com${path}`, {
    method,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${key}`,
      'Stripe-Version': VERSION,
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.idempotencyKey ? { 'Idempotency-Key': opts.idempotencyKey } : {}),
      ...(opts.onBehalfOf ? { 'Stripe-Context': opts.onBehalfOf } : {}),
    },
    ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new StripeV2Error(
      res.status,
      data?.error?.code ?? `http_${res.status}`,
      data?.error?.message ?? 'Stripe v2 request failed'
    );
  }
  return data as T;
}

/** The Global Payouts balance (fa_…) payments are sent from. */
export function financialAccountId(): string {
  const id = process.env.STRIPE_FINANCIAL_ACCOUNT_ID?.trim();
  if (!id) throw new Error('STRIPE_FINANCIAL_ACCOUNT_ID is not set');
  return id;
}
