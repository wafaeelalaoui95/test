import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { notificationText, savedLocale } from '@/lib/i18n/notification-copy';
import { sendPush } from '@/lib/push/send';
import { getAdminClient } from '@/lib/supabase/server';

/**
 * POST /api/push/notification
 *
 * Called by Supabase (Database Webhook, INSERT on public.notifications), so
 * every in-app notification also reaches the phone, whichever route or database
 * trigger created it. Setup: mobile/README.md.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function allowed(req: NextRequest): boolean {
  const secret = process.env.PUSH_WEBHOOK_SECRET?.trim();
  if (!secret) return false;
  const got = Buffer.from(req.headers.get('authorization')?.trim() ?? '');
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function POST(req: NextRequest) {
  if (!allowed(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const payload = await req.json().catch(() => null);
  const n = payload?.record;
  if (payload?.type !== 'INSERT' || payload?.table !== 'notifications' || !n?.user_id || !n?.title) {
    return NextResponse.json({ ok: true, sent: 0 });
  }
  // Same destination as tapping it in the bell menu. Dispute notices open a
  // popup there, so those go to the notifications page.
  const link =
    n.type === 'booking_request_received' && n.related_booking_id
      ? `/me?booking=${n.related_booking_id}`
      : /dispute|litige|problem|probleme/i.test(String(n.type)) || !n.link
        ? '/notifications'
        : n.link;
  const { data } = await getAdminClient().auth.admin.getUserById(n.user_id);
  const text = notificationText(n, savedLocale(data?.user));
  const sent = await sendPush(n.user_id, { ...text, link });
  return NextResponse.json({ ok: true, sent });
}
