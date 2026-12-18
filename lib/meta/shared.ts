// Meta Pixel + Conversions API: what the browser and the server share.
//
// Everything is OFF until NEXT_PUBLIC_META_PIXEL_ID is set, and then only for a
// visitor who accepted advertising cookies (the banner, components/CookieConsent).
// Never in the phone app: Apple requires its own tracking prompt there.
//
// Each conversion has an id built from what it is about (the account, the
// entry, the trip), so the Pixel and the Conversions API send the SAME id and
// Meta counts it once, and a refresh or a second click can never count it twice.

const raw = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '').trim();
export const META_PIXEL_ID = /^\d{8,20}$/.test(raw) ? raw : '';

/** 'ads' = accepted, 'none' = refused. No cookie = not asked yet. */
export const CONSENT_COOKIE = 'jibly_consent';
export type Consent = 'ads' | 'none';
/** 6 months, then we ask again (CNIL guidance). */
export const CONSENT_MAX_AGE = 182 * 86_400;

/** A conversion the server recorded, for the browser to send through the Pixel. */
export const PENDING_COOKIE = 'jibly_meta_evt';

export type MetaParams = Record<string, string | number | boolean | null>;

export type MetaEvent = {
  name: 'CompleteRegistration' | 'GiveawayEntry' | 'TripPublished';
  /** Shared by the Pixel and the Conversions API: Meta keeps one. */
  id: string;
  /** Custom events go through fbq('trackCustom'). */
  custom: boolean;
  params: MetaParams;
};

export const metaEventId = {
  registration: (userId: string) => `reg-${userId}`,
  giveaway: (contestId: string, userId: string) => `giveaway-${contestId}-${userId}`,
  trip: (tripId: string) => `trip-${tripId}`,
};

/** A utm tag, cleaned the way lib/utm.ts stores it. */
export function cleanTag(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim().toLowerCase().slice(0, 80);
  return /^[a-z0-9 ._~+-]+$/.test(s) ? s : null;
}
