/**
 * Turning what is printed on a bank slip into what Stripe expects.
 *
 * People in Morocco, Tunisia and the CFA zone have a RIB. Stripe wants an IBAN.
 * The IBAN is the RIB with the country and two check digits in front, so ask
 * for the RIB they have and compute the rest.
 */

/** Full IBAN length where a RIB converts to an IBAN by adding a prefix. */
const IBAN_LENGTH: Record<string, number> = {
  MA: 28, TN: 24, SN: 28, CI: 28, BJ: 28, NE: 28,
};

/** Where the RIB ends in its own check digits (key), verifiable before sending. */
const RIB_HAS_MOD97_KEY = new Set(['MA', 'TN']);

export const usesRib = (country: string) => country.toUpperCase() in IBAN_LENGTH;

/** Remainder by 97 of a string of digits and letters (A=10 … Z=35). */
function mod97(s: string): number {
  let r = 0;
  for (const ch of s) {
    const v = parseInt(ch, 36);
    r = (r * (v > 9 ? 100 : 10) + v) % 97;
  }
  return r;
}

/**
 * The IBAN for a RIB or IBAN typed by hand, or null when it cannot be right.
 * A transfer to a wrong but existing account is not recoverable, so every check
 * digit available is checked.
 */
export function toIban(country: string, raw: string): string | null {
  const cc = country.toUpperCase();
  const total = IBAN_LENGTH[cc];
  const s = raw.toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (!total) return null;

  let bban: string;
  if (s.length === total && s.startsWith(cc)) {
    if (mod97(s.slice(4) + s.slice(0, 4)) !== 1) return null;
    bban = s.slice(4);
  } else if (s.length === total - 4) {
    bban = s;
  } else {
    return null;
  }

  if (RIB_HAS_MOD97_KEY.has(cc)) {
    if (!/^\d+$/.test(bban) || mod97(bban) !== 0) return null;
  }
  const check = String(98 - mod97(`${bban}${cc}00`)).padStart(2, '0');
  return `${cc}${check}${bban}`;
}
