// Meta Conversions API: the server's copy of each conversion. See lib/meta/shared.ts.
//
// Sent only when the visitor's browser carries the advertising consent cookie,
// with no name, email or phone: Meta matches on its own browser cookies
// (_fbp, _fbc), the IP and browser, and a hashed account id.

import { createHash } from 'crypto';
import { cookies, headers } from 'next/headers';
import type { User } from '@supabase/supabase-js';
import { CONTEST } from '@/lib/contest';
import {
  CONSENT_COOKIE,
  META_PIXEL_ID,
  cleanTag,
  type MetaEvent,
  type MetaParams,
} from './shared';

const GRAPH = 'https://graph.facebook.com/v21.0';

/** The browser that made this request accepted advertising cookies. */
export function requestHasAdConsent(): boolean {
  return cookies().get(CONSENT_COOKIE)?.value === 'ads';
}

/**
 * What every conversion says about the person, nothing identifying:
 * registration_source (giveaway / regular) and the campaign link they came by.
 * The campaign saved on the account at signup wins; `utm` from the browser is
 * the fallback for accounts made before tags were saved.
 */
export function personParams(user: User, utm?: unknown): MetaParams {
  const meta = (user.user_metadata ?? {}) as Record<string, any>;
  const saved = meta.signup_source ?? null;
  const fromBrowser = utm && typeof utm === 'object' ? (utm as Record<string, unknown>) : null;
  const tags = saved ?? fromBrowser ?? {};
  return {
    registration_source: meta.signup_context === 'giveaway' ? 'giveaway' : 'regular',
    utm_source: cleanTag(tags.source),
    utm_medium: cleanTag(tags.medium),
    utm_campaign: cleanTag(tags.campaign),
  };
}

export function registrationEvent(user: User): MetaEvent {
  const params = personParams(user);
  return {
    name: 'CompleteRegistration',
    id: `reg-${user.id}`,
    custom: false,
    params: {
      ...params,
      content_name: params.registration_source === 'giveaway' ? 'giveaway_signup' : 'signup',
      giveaway_id: params.registration_source === 'giveaway' ? CONTEST.id : null,
    },
  };
}

/** A registration that just completed: email confirmed in the last 10 minutes, account under 7 days. */
export function justRegistered(user: User): boolean {
  const now = Date.now();
  const confirmed = Date.parse(user.email_confirmed_at ?? user.confirmed_at ?? '');
  const created = Date.parse(user.created_at ?? '');
  return now - confirmed < 10 * 60_000 && now - created < 7 * 86_400_000;
}

function sha256(v: string) {
  return createHash('sha256').update(v).digest('hex');
}

function drop(params: MetaParams) {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== null && v !== ''));
}

/**
 * Sends one conversion to the Conversions API. Never throws and gives up after
 * 3 s: the user's action has already succeeded and must not wait on Meta.
 */
export async function sendServerEvent(ev: MetaEvent, userId: string): Promise<void> {
  const token = process.env.META_CAPI_TOKEN?.trim();
  if (!META_PIXEL_ID || !token || !requestHasAdConsent()) return;
  try {
    const c = cookies();
    const h = headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || undefined;
    const body: Record<string, unknown> = {
      data: [
        {
          event_name: ev.name,
          event_id: ev.id,
          event_time: Math.floor(Date.now() / 1000),
          action_source: 'website',
          event_source_url: h.get('referer') ?? undefined,
          user_data: {
            client_ip_address: ip,
            client_user_agent: h.get('user-agent') ?? undefined,
            fbp: c.get('_fbp')?.value,
            fbc: c.get('_fbc')?.value,
            external_id: [sha256(userId)],
          },
          custom_data: drop(ev.params),
        },
      ],
    };
    const testCode = process.env.META_TEST_EVENT_CODE?.trim();
    if (testCode) body.test_event_code = testCode;
    const res = await fetch(`${GRAPH}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) console.error(`[meta] ${ev.name} rejected:`, res.status, (await res.text()).slice(0, 300));
  } catch (e) {
    console.error(`[meta] ${ev.name} not sent:`, e instanceof Error ? e.message : e);
  }
}
