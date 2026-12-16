import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminClient, getServerClient } from '@/lib/supabase/server';

/**
 * POST   /api/push/register { token, platform } : notify this phone.
 * DELETE /api/push/register { token }           : stop (on sign-out).
 *
 * The table is closed to the browser: a token is an address anyone holding it
 * could be confused with, so only this route writes it, for the signed-in user.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Apple's is hexadecimal and Firebase's uses these characters. Checked because
// the Apple one is placed in a URL path when sending.
const token = z.string().min(32).max(4096);
const Body = z.discriminatedUnion('platform', [
  z.object({ platform: z.literal('ios'), token: token.regex(/^[0-9a-fA-F]+$/) }),
  z.object({ platform: z.literal('android'), token: token.regex(/^[\w:.-]+$/) }),
]);

async function currentUserId() {
  const { data } = await getServerClient().auth.getUser();
  return data.user?.id ?? null;
}

export async function POST(req: NextRequest) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  // One row per phone: if someone else signs in on it, it becomes theirs.
  const { error } = await (getAdminClient() as any).from('push_tokens').upsert(
    { ...parsed.data, user_id: userId, updated_at: new Date().toISOString() },
    { onConflict: 'token' },
  );
  if (error) {
    console.error('[push/register]', error.message);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = z.object({ token }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const { error } = await (getAdminClient() as any)
    .from('push_tokens')
    .delete()
    .eq('token', parsed.data.token)
    .eq('user_id', userId);
  if (error) {
    console.error('[push/register] delete:', error.message);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
