import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/server';
import { getAdminContext } from '@/lib/admin';
import { bookingRows } from '@/lib/admin-bookings';
import { GLOBAL_PAYOUTS_ON } from '@/lib/stripe/global-countries';

/**
 * POST /api/admin/person { q }   → members matching an e-mail, name, phone or id
 * GET  /api/admin/person?id=uuid → everything Jibly holds about one member
 *
 * The search is a POST on purpose: what the operator types is somebody's e-mail
 * address, and a query string ends up in every access log on the way.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_RESULTS = 8;

/** Lower case, no accents: « Hélène » is found by "helene". */
const plain = (v: unknown) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Digits only, without the leading zeros. */
const digits = (v: unknown) => String(v ?? '').replace(/\D/g, '').replace(/^0+/, '');

/** 06 12… and +33 6 12… are one number, whichever way round each was written. */
const samePhone = (stored: string, typed: string) =>
  stored.includes(typed) || (stored.length >= 8 && typed.endsWith(stored));

export async function POST(req: NextRequest) {
  const { isAdmin } = await getAdminContext();
  if (!isAdmin) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const q = plain(typeof body?.q === 'string' ? body.q.slice(0, 200) : '');
  if (q.length < 2) return NextResponse.json({ people: [] });

  const admin = getAdminClient();
  // E-mails live on auth.users, names and phones on profiles, and Supabase can
  // search neither across both: read them and match here. A few thousand
  // members at most, and only when the operator types.
  const emails = new Map<string, string>();
  const profiles: any[] = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error(error.message);
      for (const u of data.users) if (u.email) emails.set(u.id, u.email);
      if (data.users.length < 1000) break;
    }
    for (let from = 0; from < 20000; from += 1000) {
      const { data, error } = await admin
        .from('profiles')
        .select('id, full_name, phone, city, deleted_at')
        .order('id')
        .range(from, from + 999);
      if (error) throw new Error(error.message);
      profiles.push(...(data ?? []));
      if ((data ?? []).length < 1000) break;
    }
  } catch (e: any) {
    console.error('[admin/person] search failed:', e?.message);
    return NextResponse.json({ error: 'Query failed' }, { status: 500 });
  }

  const words = q.split(/\s+/);
  // Only something typed AS a number is compared with phones.
  const number = /^[+\d\s().-]+$/.test(q) ? digits(q) : '';
  const scored: { score: number; person: any }[] = [];
  for (const p of profiles) {
    const email = emails.get(p.id) ?? null;
    const mail = plain(email);
    const name = plain(p.full_name);
    const score =
      mail === q || p.id === q
        ? 0
        : mail.startsWith(q)
        ? 1
        : words.every((w) => name.includes(w))
        ? 2
        : mail.includes(q)
        ? 3
        : number.length >= 4 && samePhone(digits(p.phone), number)
        ? 4
        : -1;
    if (score >= 0)
      scored.push({
        score,
        person: { id: p.id, name: p.full_name, email, phone: p.phone, city: p.city, deleted: !!p.deleted_at },
      });
  }
  scored.sort((x, y) => x.score - y.score || plain(x.person.name).localeCompare(plain(y.person.name)));
  return NextResponse.json({
    people: scored.slice(0, MAX_RESULTS).map((x) => x.person),
    more: Math.max(0, scored.length - MAX_RESULTS),
  });
}

export async function GET(req: NextRequest) {
  const { isAdmin, userId } = await getAdminContext();
  if (!isAdmin) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const id = req.nextUrl.searchParams.get('id') ?? '';
  if (!UUID.test(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // The generated Database types miss the newer tables.
  const admin = getAdminClient() as any;
  try {
    const all = async (query: any, what: string): Promise<any[]> => {
      const { data, error } = await query;
      // An error must not read as "this person has none".
      if (error) throw new Error(`${what}: ${error.message}`);
      return data ?? [];
    };
    const newest = { ascending: false };
    const [profile, auth, bookings, requests, trips, disputes, reviews, recipient] = await Promise.all([
      all(admin.from('profiles').select('*').eq('id', id), 'profiles').then((r) => r[0] ?? null),
      admin.auth.admin.getUserById(id).then((r: any) => r.data?.user ?? null),
      all(
        admin
          .from('booking_intents')
          .select('*')
          .or(`sender_id.eq.${id},traveler_user_id.eq.${id}`)
          .order('created_at', newest)
          .limit(500),
        'booking_intents'
      ),
      all(admin.from('shipping_requests').select('*').eq('user_id', id).order('created_at', newest), 'shipping_requests'),
      all(admin.from('traveler_trips').select('*').eq('user_id', id).order('created_at', newest), 'traveler_trips'),
      all(
        admin.from('disputes').select('*').or(`reporter_id.eq.${id},reported_user_id.eq.${id}`).order('created_at', newest),
        'disputes'
      ),
      all(
        admin.from('reviews').select('*').or(`reviewer_id.eq.${id},reviewed_user_id.eq.${id}`).order('created_at', newest),
        'reviews'
      ),
      GLOBAL_PAYOUTS_ON
        ? all(
            admin
              .from('global_payout_recipients')
              .select('status, country, bank_name, bank_last4')
              .eq('user_id', id),
            'global_payout_recipients'
          ).then((r) => r[0] ?? null)
        : null,
    ]);
    if (!profile && !auth) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const otherIds = [
      ...new Set(
        [...disputes.flatMap((d) => [d.reporter_id, d.reported_user_id]), ...reviews.flatMap((r) => [r.reviewer_id, r.reviewed_user_id])].filter(
          (x) => x && x !== id
        )
      ),
    ];
    const others = otherIds.length
      ? await all(admin.from('profiles').select('id, full_name').in('id', otherIds), 'profiles')
      : [];

    const sent = bookings.filter((b) => b.sender_id === id);
    const carried = bookings.filter((b) => b.traveler_user_id === id);
    console.log(`[admin/person] ${id} opened by ${userId}`);
    return NextResponse.json({
      id,
      profile,
      account: auth && {
        email: auth.email ?? null,
        createdAt: auth.created_at,
        lastSignInAt: auth.last_sign_in_at ?? null,
        emailConfirmed: !!auth.email_confirmed_at,
        campaign: auth.user_metadata?.signup_source?.campaign ?? auth.user_metadata?.signup_source?.source ?? null,
      },
      // Same precedence as the payout itself: a bank outside Europe comes first.
      bank: recipient
        ? { active: 'ready', rejected: 'rejected' }[recipient.status as string] ?? 'checking'
        : profile?.stripe_account_id && profile?.stripe_payouts_enabled
        ? 'ready'
        : 'missing',
      bankLabel: recipient
        ? [recipient.bank_name, recipient.country, recipient.bank_last4 && `•••• ${recipient.bank_last4}`].filter(Boolean).join(' · ')
        : null,
      sent: await bookingRows(admin, sent),
      carried: await bookingRows(admin, carried),
      requests,
      trips,
      disputes,
      reviews,
      names: Object.fromEntries(others.map((o) => [o.id, o.full_name])),
    });
  } catch (e: any) {
    console.error('[admin/person] failed:', e?.message);
    return NextResponse.json({ error: 'Query failed' }, { status: 500 });
  }
}
