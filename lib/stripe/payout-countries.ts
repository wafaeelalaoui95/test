import { GLOBAL_COUNTRIES, GLOBAL_PAYOUTS_ON } from './global-countries';

/**
 * Countries a traveler's bank account can be in for us to pay them.
 *
 * This is NARROWER than the Dashboard's onboarding country list, and
 * deliberately so. Stripe will happily create a connected account in, say, the
 * UAE or Japan, but transfers can't reach it — the account gets the payments
 * capability instead, which is useless to us and turns the traveler into a
 * merchant. Picking such a country fails with
 * capability_not_available_in_country AFTER the traveler has chosen something
 * that can never be changed.
 *
 * The authoritative list is in the Dashboard, under Connect → Onboarding
 * options → Countries: the "Transfers" product names exactly the countries it
 * can be added to, and warns about the rest. This mirrors it. Notably the US
 * and Canada are NOT in it, despite being in the cross-border payouts docs.
 *
 * Notably absent: MOROCCO, a core Jibly corridor. Stripe doesn't operate there
 * at all. A Morocco-resident traveler needs an account in one of these
 * countries — typically a French one, which many France-based travelers on that
 * route already have.
 */
export const PAYOUT_COUNTRIES = [
  'AT', 'BE', 'BG', 'CH', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES',
  'FI', 'FR', 'GB', 'GI', 'GR', 'HR', 'HU', 'IE', 'IT', 'LI',
  'LT', 'LU', 'LV', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SE',
  'SI', 'SK',
] as const;

/**
 * Is this country one we can pay into? Returns null — not false — when the
 * country is unknown or unmappable, so callers can tell "we know this won't
 * work" apart from "we have no idea", and only hard-block on the former.
 */
export function isPayoutCountry(code: string | null | undefined): boolean | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return null;
  return (PAYOUT_COUNTRIES as readonly string[]).includes(upper);
}

/** Every country we can pay into, by Connect or by Global Payouts. */
function reachableCountries(): string[] {
  return [
    ...PAYOUT_COUNTRIES,
    ...(GLOBAL_PAYOUTS_ON ? Object.keys(GLOBAL_COUNTRIES) : []),
  ];
}

/**
 * Localised country names for display, sorted alphabetically in the target
 * locale. Uses Intl rather than a hand-maintained translation table — 32
 * country names in every locale is exactly the sort of list that rots.
 */
export function payoutCountryOptions(
  locale: string
): { code: string; name: string }[] {
  let display: Intl.DisplayNames | null = null;
  try {
    display = new Intl.DisplayNames([locale], { type: 'region' });
  } catch {
    display = null;
  }
  return reachableCountries().map((code) => ({
    code,
    name: display?.of(code) ?? code,
  })).sort((a, b) => a.name.localeCompare(b.name, locale));
}

export function payoutCountryNames(locale: string): string[] {
  let display: Intl.DisplayNames | null = null;
  try {
    display = new Intl.DisplayNames([locale], { type: 'region' });
  } catch {
    // Unsupported locale: fall back to raw codes rather than rendering nothing.
    return reachableCountries();
  }
  return reachableCountries().map((c) => display!.of(c) ?? c).sort((a, b) =>
    a.localeCompare(b, locale)
  );
}
