import { createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getStripe } from '@/lib/stripe/server';
import { stripeV2, StripeV2Error } from '@/lib/stripe/global-api';
import { GLOBAL_COUNTRIES, isGlobalCountry } from '@/lib/stripe/global-countries';
import { isRecipientActive, setPayable } from '@/lib/stripe/global-payout';
import { toIban, usesRib } from '@/lib/stripe/bank-number';
import {
  clearConnectAccount,
  getStoredConnectAccountId,
  isAccountPayable,
  isMissingAccountError,
} from '@/lib/stripe/connect';
import { retryPendingPayouts } from '@/lib/stripe/payout';
import { getServerClient, getAdminClient } from '@/lib/supabase/server';

/**
 * Bank details for travellers outside Europe (Stripe Global Payouts).
 *
 *   GET  ?country=MA  → which bank fields that country needs
 *   POST              → create the recipient and attach the account
 *
 * The account number passes through this route on its way to Stripe (there is
 * no browser-side token for these accounts in our SDK). It is never stored and
 * must NEVER be logged.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BANK_FIELDS = [
  'account_number',
  'routing_number',
  'branch_number',
  'swift_code',
  'bank_account_type',
];

type BankField = {
  name: string;
  label: string;
  placeholder: string;
  regex: string | null;
};

const specCache = new Map<string, BankField[]>();

/** Asked from Stripe rather than written here: 20 countries, 20 formats. */
async function bankFields(country: string): Promise<BankField[]> {
  const cached = specCache.get(country);
  if (cached) return cached;
  const spec = await stripeV2(
    'GET',
    `/v2/money_management/payout_methods_bank_account_spec?countries[0]=${country}`
  );
  const currency = GLOBAL_COUNTRIES[country].currency;
  const countries = spec.countries ?? {};
  const raw: any[] =
    (countries[country] ?? countries[country.toLowerCase()])?.fields ?? [];
  const fields = raw
    .filter(
      (f) =>
        !f.currencies?.length ||
        f.currencies.some((c: string) => c.toLowerCase() === currency)
    )
    .filter((f) => BANK_FIELDS.includes(f.stripe_name))
    .map((f) => ({
      name: f.stripe_name as string,
      label: f.local_name_human?.content || f.local_name || f.stripe_name,
      placeholder: f.placeholder ?? '',
      regex: f.validation_regex || null,
    }));
  if (!fields.some((f) => f.name === 'account_number')) {
    throw new Error(`no bank spec for ${country}`);
  }
  specCache.set(country, fields);
  return fields;
}

const refuse = (code: string, status: number) =>
  NextResponse.json({ error: code, code }, { status });

/** Same rule as Connect: no money to someone whose identity was never checked. */
async function verifiedUser(): Promise<
  { user: { id: string; email: string } } | { refusal: NextResponse }
> {
  const supabase = getServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { refusal: refuse('unauthorized', 401) };
  const { data: profile } = await supabase
    .from('profiles')
    .select('identity_verified_at')
    .eq('id', user.id)
    .maybeSingle();
  if (!profile?.identity_verified_at) {
    return { refusal: refuse('identity_required', 403) };
  }
  return { user: { id: user.id, email: user.email } };
}

export async function GET(req: NextRequest) {
  const country = (req.nextUrl.searchParams.get('country') ?? '').toUpperCase();
  if (!isGlobalCountry(country)) return refuse('country_required', 400);
  const auth = await verifiedUser();
  if ('refusal' in auth) return auth.refusal;
  try {
    const fields = await bankFields(country);
    return NextResponse.json({
      fields: fields.map(({ name, label, placeholder }) => ({ name, label, placeholder })),
    });
  } catch (e: any) {
    console.error('[connect/global] spec', country, e?.code, e?.message);
    return refuse('spec_failed', 502);
  }
}

const schema = z.object({
  country: z.string().length(2).toUpperCase(),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  phone: z.string().trim().max(30).optional(),
  address: z
    .object({
      line1: z.string().trim().min(1).max(200),
      city: z.string().trim().min(1).max(100),
      postalCode: z.string().trim().max(20).optional(),
      state: z.string().trim().max(100).optional(),
    })
    .optional(),
  bank: z.record(z.string().trim().max(64)),
});

export async function POST(req: NextRequest) {
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return refuse('invalid_details', 400);
  }
  if (!isGlobalCountry(body.country)) return refuse('country_required', 400);
  const { currency, needsAddress } = GLOBAL_COUNTRIES[body.country];
  if (needsAddress && !body.address) return refuse('invalid_details', 400);

  const auth = await verifiedUser();
  if ('refusal' in auth) return auth.refusal;
  const { user } = auth;
  const admin = getAdminClient();

  try {
    // A working European account stays the one that is paid.
    const connectId = await getStoredConnectAccountId(user.id);
    if (connectId) {
      try {
        if (isAccountPayable(await getStripe().accounts.retrieve(connectId))) {
          return refuse('country_locked', 409);
        }
      } catch (e: any) {
        if (!isMissingAccountError(e)) throw e;
      }
    }

    const bank: Record<string, string> = {};
    for (const f of await bankFields(body.country)) {
      const rib = f.name === 'account_number' && usesRib(body.country);
      let value = body.bank[f.name] ?? '';
      if (rib) value = toIban(body.country, value) ?? '';
      else if (f.name !== 'bank_account_type') {
        value = value.toUpperCase().replace(/[\s.-]/g, '');
      }
      let ok = !!value;
      if (ok && f.regex) {
        try {
          ok = new RegExp(f.regex).test(value);
        } catch {
          /* a pattern JavaScript cannot read: Stripe checks it anyway */
        }
      }
      if (!ok) return refuse(rib ? 'invalid_rib' : 'invalid_bank', 400);
      bank[f.name] = value;
    }

    const phone = body.phone?.replace(/[^\d+]/g, '') || null;
    // A double click repeats the same request; corrected details are a new one.
    const key = createHash('sha256')
      .update(JSON.stringify([user.id, body, Math.floor(Date.now() / 60_000)]))
      .digest('hex');

    const account = await stripeV2('POST', '/v2/core/accounts', {
      idempotencyKey: `gp_acct_${key}`,
      body: {
        contact_email: user.email,
        // Stripe only takes the international format.
        ...(phone && /^\+\d{7,15}$/.test(phone) ? { contact_phone: phone } : {}),
        display_name: `${body.firstName} ${body.lastName}`,
        identity: {
          country: body.country.toLowerCase(),
          entity_type: 'individual',
          individual: {
            given_name: body.firstName,
            surname: body.lastName,
            ...(body.address
              ? {
                  address: {
                    country: body.country.toLowerCase(),
                    line1: body.address.line1,
                    city: body.address.city,
                    ...(body.address.postalCode
                      ? { postal_code: body.address.postalCode }
                      : {}),
                    ...(body.address.state ? { state: body.address.state } : {}),
                  },
                }
              : {}),
          },
        },
        configuration: {
          recipient: {
            capabilities: { bank_accounts: { local: { requested: true } } },
          },
        },
        metadata: { userId: user.id },
        include: ['configuration.recipient', 'requirements'],
      },
    });

    const setup = await stripeV2(
      'POST',
      '/v2/money_management/outbound_setup_intents',
      {
        idempotencyKey: `gp_bank_${key}`,
        onBehalfOf: account.id,
        body: {
          usage_intent: 'payment',
          payout_method_data: {
            type: 'bank_account',
            bank_account: { country: body.country, currency, ...bank },
          },
        },
      }
    );
    const method = setup.payout_method;
    if (setup.status !== 'succeeded' || !method?.id) {
      console.error(
        '[connect/global] setup not usable:',
        setup.status,
        setup.next_action?.type
      );
      return refuse('bank_refused', 400);
    }

    // A bank reachable only by £20 wire: not something we offer.
    const schemes: string[] = method.bank_account?.enabled_delivery_schemes ?? [];
    if (schemes.length && !schemes.includes('local')) {
      return refuse('bank_not_local', 400);
    }

    // One bank account per traveller, as on the Connect side.
    const fingerprint: string | null = method.bank_account?.fingerprint ?? null;
    if (fingerprint) {
      const { data: clash } = await admin
        .from('global_payout_recipients')
        .select('user_id')
        .eq('bank_fingerprint', fingerprint)
        .neq('user_id', user.id)
        .limit(1);
      if (clash?.length) return refuse('bank_already_used', 409);
    }

    // Read back: it may have become active since it was created.
    const fresh = await stripeV2(
      'GET',
      `/v2/core/accounts/${account.id}?include[0]=configuration.recipient&include[1]=requirements`
    );
    const active = isRecipientActive(fresh);
    if (!active) {
      console.warn(
        `[connect/global] recipient ${account.id} pending:`,
        (fresh.requirements?.entries ?? []).map((r: any) => r.description).join(', ')
      );
    }

    const { error } = await admin.from('global_payout_recipients').upsert({
      user_id: user.id,
      stripe_recipient_id: account.id,
      payout_method_id: method.id,
      country: body.country,
      currency,
      full_name: `${body.firstName} ${body.lastName}`,
      phone,
      bank_name: method.bank_account?.bank_name ?? null,
      bank_last4: method.bank_account?.last4 ?? null,
      bank_fingerprint: fingerprint,
      status: active ? 'active' : 'pending',
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);

    // Drops an unfinished European account, so exactly one route exists.
    if (connectId) await clearConnectAccount(user.id);
    await setPayable(user.id, active);
    if (active) await retryPendingPayouts(user.id);

    return NextResponse.json({ ok: true, payoutsEnabled: active });
  } catch (e: any) {
    console.error('[connect/global]', e?.status, e?.code, e?.message);
    const detailsRefused =
      e instanceof StripeV2Error && (e.status === 400 || e.status === 422);
    return detailsRefused ? refuse('bank_refused', 400) : refuse('save_failed', 500);
  }
}
