import { createSign, sign as signData } from 'crypto';
import { connect } from 'http2';
import { getAdminClient } from '@/lib/supabase/server';

// Push notifications to the Jibly app: Apple directly (APNs), Android through
// Firebase (FCM). Server only. Best-effort like the e-mails: nothing here may
// break the booking or message that triggered it, so sendPush never throws.
// Without keys in the environment it does nothing.

export type Push = { title: string; body?: string | null; link?: string | null };
type Outcome = 'sent' | 'dead' | 'failed';

const APP_ID = 'io.jibly.app';
const TIMEOUT_MS = 5000;

const b64 = (v: string) => Buffer.from(v).toString('base64url');
// Vercel keeps pasted keys on one line, with the line breaks written "\n".
const pem = (v: string) => v.replace(/\\n/g, '\n').trim();
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

let apnsJwt: { value: string; at: number } | null = null;

function apnsToken(): string | null {
  const key = process.env.APNS_KEY;
  const keyId = process.env.APNS_KEY_ID?.trim();
  const teamId = process.env.APNS_TEAM_ID?.trim();
  if (!key || !keyId || !teamId) return null;
  // Apple wants the same token reused for 20 to 60 minutes.
  if (apnsJwt && Date.now() - apnsJwt.at < 40 * 60_000) return apnsJwt.value;
  const head = `${b64(JSON.stringify({ alg: 'ES256', kid: keyId }))}.${b64(
    JSON.stringify({ iss: teamId, iat: Math.floor(Date.now() / 1000) }),
  )}`;
  const sig = signData('sha256', Buffer.from(head), { key: pem(key), dsaEncoding: 'ieee-p1363' });
  apnsJwt = { value: `${head}.${sig.toString('base64url')}`, at: Date.now() };
  return apnsJwt.value;
}

function sendApple(token: string, push: Push): Promise<Outcome> {
  const jwt = apnsToken();
  if (!jwt) return Promise.resolve('failed');
  return new Promise((resolve) => {
    const client = connect('https://api.push.apple.com');
    let settled = false;
    const done = (o: Outcome) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      client.destroy();
      resolve(o);
    };
    const timer = setTimeout(() => done('failed'), TIMEOUT_MS);
    client.on('error', () => done('failed'));
    const req = client.request({
      ':method': 'POST',
      ':path': `/3/device/${token}`,
      authorization: `bearer ${jwt}`,
      'apns-topic': APP_ID,
      'apns-push-type': 'alert',
      'apns-priority': '10',
    });
    let status = 0;
    let text = '';
    req.setEncoding('utf8');
    req.on('response', (h) => {
      status = Number(h[':status']);
    });
    req.on('data', (d: string) => {
      text += d;
    });
    req.on('error', () => done('failed'));
    req.on('end', () => {
      if (status === 200) return done('sent');
      console.error('[push] Apple refused:', status, text);
      // 410: the app was uninstalled. The others: this token can never work.
      done(status === 410 || /BadDeviceToken|DeviceTokenNotForTopic/.test(text) ? 'dead' : 'failed');
    });
    req.end(
      JSON.stringify({
        aps: { alert: { title: push.title, body: push.body ?? '' }, sound: 'default' },
        link: push.link ?? undefined,
      }),
    );
  });
}

let fcmAuth: { value: string; project: string; until: number } | null = null;

async function fcmAccess(): Promise<{ value: string; project: string } | null> {
  const raw = process.env.FCM_SERVICE_ACCOUNT;
  if (!raw) return null;
  if (fcmAuth && Date.now() < fcmAuth.until) return fcmAuth;
  const sa = JSON.parse(raw) as { project_id: string; client_email: string; private_key: string };
  const now = Math.floor(Date.now() / 1000);
  const head = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  )}`;
  const sig = createSign('RSA-SHA256').update(head).sign(pem(sa.private_key)).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${head}.${sig}`,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`FCM auth ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  fcmAuth = {
    value: data.access_token,
    project: sa.project_id,
    until: Date.now() + (data.expires_in - 120) * 1000,
  };
  return fcmAuth;
}

async function sendAndroid(token: string, push: Push): Promise<Outcome> {
  const auth = await fcmAccess();
  if (!auth) return 'failed';
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${auth.project}/messages:send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${auth.value}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        token,
        notification: { title: push.title, body: push.body ?? '' },
        data: push.link ? { link: push.link } : {},
        android: { priority: 'HIGH', notification: { sound: 'default' } },
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (res.ok) return 'sent';
  const text = await res.text();
  console.error('[push] Firebase refused:', res.status, text.slice(0, 300));
  return /UNREGISTERED/.test(text) ? 'dead' : 'failed';
}

export async function sendPush(userId: string, input: Push): Promise<number> {
  try {
    if (!process.env.APNS_KEY && !process.env.FCM_SERVICE_ACCOUNT) return 0;
    // push_tokens is newer than the generated Database types.
    const admin = getAdminClient() as any;
    const { data, error } = await admin
      .from('push_tokens')
      .select('token, platform')
      .eq('user_id', userId)
      .limit(10);
    if (error) throw new Error(error.message);
    const push: Push = {
      title: clip(input.title, 120),
      body: input.body ? clip(input.body, 240) : null,
      link: input.link ?? null,
    };
    const rows = (data ?? []) as { token: string; platform: string }[];
    const outcomes = await Promise.all(
      rows.map((r) =>
        (r.platform === 'ios' ? sendApple(r.token, push) : sendAndroid(r.token, push)).catch(
          (e): Outcome => {
            console.error('[push] send failed:', e?.message);
            return 'failed';
          },
        ),
      ),
    );
    const dead = rows.filter((_, i) => outcomes[i] === 'dead').map((r) => r.token);
    if (dead.length) await admin.from('push_tokens').delete().in('token', dead);
    return outcomes.filter((o) => o === 'sent').length;
  } catch (e: any) {
    console.error('[push] failed:', e?.message);
    return 0;
  }
}
