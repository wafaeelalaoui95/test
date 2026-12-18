// Meta Pixel in the browser. See lib/meta/shared.ts for the rules.

import { nativePlatform } from '@/lib/native';
import { readUtm } from '@/lib/utm';
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE,
  META_PIXEL_ID,
  PENDING_COOKIE,
  type Consent,
  type MetaEvent,
  type MetaParams,
} from './shared';

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

export const CONSENT_EVENT = 'jibly-consent';
export const CONSENT_OPEN_EVENT = 'jibly-consent-open';

function readCookie(name: string): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

function writeCookie(name: string, value: string, maxAge: number, domain?: string) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  const dom = domain ? `; Domain=${domain}` : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}${dom}`;
}

/** True where the Pixel may exist at all: an id is set and this is not the phone app. */
export function metaAvailable(): boolean {
  return typeof window !== 'undefined' && !!META_PIXEL_ID && !nativePlatform();
}

export function getConsent(): Consent | null {
  if (typeof document === 'undefined') return null;
  const v = readCookie(CONSENT_COOKIE);
  return v === 'ads' || v === 'none' ? v : null;
}

export function setConsent(v: Consent): void {
  writeCookie(CONSENT_COOKIE, v, CONSENT_MAX_AGE);
  if (v === 'none') {
    // Withdrawn: stop the Pixel and remove the cookies it set.
    window.fbq?.('consent', 'revoke');
    const host = location.hostname;
    const domains = [undefined, host, `.${host.replace(/^www\./, '')}`];
    for (const c of ['_fbp', '_fbc']) for (const d of domains) writeCookie(c, '', 0, d);
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function metaActive(): boolean {
  return metaAvailable() && getConsent() === 'ads';
}

let loaded = false;

/** Loads Meta's script once, after consent. Sends nothing by itself. */
export function loadPixel(): void {
  if (loaded || !metaActive()) return;
  loaded = true;
  if (!window.fbq) {
    // Meta's standard loader: queues calls until fbevents.js arrives.
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) (fbq.callMethod as (...a: unknown[]) => void).apply(fbq, args);
      else fbq.queue!.push(args);
    } as Fbq;
    window.fbq = fbq;
    window._fbq = fbq;
    Object.assign(fbq, { push: fbq, loaded: true, version: '2.0', queue: [] });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
  }
  window.fbq!('consent', 'grant');
  // No automatic button/form events: only the conversions below count.
  window.fbq!('set', 'autoConfig', false, META_PIXEL_ID);
  window.fbq!('init', META_PIXEL_ID);
}

export function trackPageView(): void {
  if (!metaActive()) return;
  loadPixel();
  window.fbq?.('track', 'PageView');
}

export function trackViewContent(params: Record<string, unknown>): void {
  if (!metaActive()) return;
  loadPixel();
  window.fbq?.('track', 'ViewContent', params);
}

const SENT_KEY = 'jibly_meta_sent';

/** Sends a conversion through the Pixel, once per id in this browser. */
export function trackConversion(ev: MetaEvent): void {
  if (!metaActive()) return;
  try {
    const sent: string[] = JSON.parse(localStorage.getItem(SENT_KEY) ?? '[]');
    if (sent.includes(ev.id)) return;
    localStorage.setItem(SENT_KEY, JSON.stringify([...sent, ev.id].slice(-100)));
  } catch {}
  loadPixel();
  window.fbq?.(ev.custom ? 'trackCustom' : 'track', ev.name, ev.params, { eventID: ev.id });
}

/** Conversions the server recorded during a redirect (auth/callback), sent now. */
export function flushPendingConversions(): void {
  if (!metaAvailable()) return;
  try {
    const raw = readCookie(PENDING_COOKIE);
    if (!raw) return;
    writeCookie(PENDING_COOKIE, '', 0);
    const list = JSON.parse(raw) as MetaEvent[];
    for (const ev of list) trackConversion(ev);
  } catch {}
}

/**
 * Asks the server to confirm a conversion (it checks it really happened and
 * sends it to the Conversions API), then sends the same one through the Pixel.
 * Never throws: tracking must not break what the visitor is doing.
 */
export async function reportConversion(
  event: 'CompleteRegistration' | 'TripPublished',
  extra: { tripId?: string } = {},
): Promise<void> {
  if (!metaAvailable()) return;
  try {
    const res = await fetch('/api/meta/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, ...extra, utm: readUtm() }),
      keepalive: true,
    });
    if (!res.ok) return;
    const data = (await res.json()) as { event: MetaEvent | null };
    if (data.event) trackConversion(data.event);
  } catch {}
}
