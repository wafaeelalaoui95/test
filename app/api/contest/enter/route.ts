import { NextResponse } from 'next/server';
import { getServerClient, getAdminClient } from '@/lib/supabase/server';
import { CONTEST, contestPhase } from '@/lib/contest';

/**
 * GET  /api/contest/enter — has this person entered, and with which trip?
 * POST /api/contest/enter  { accepted: true } — enter the contest.
 *
 * The browser never says which trip counts: the server finds one that meets
 * the règlement (published during the contest, any route, any future date).
 * One entry per account, by unique index.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Admin = ReturnType<typeof getAdminClient>;

async function currentUserId(): Promise<string | null> {
  const {
    data: { user },
  } = await getServerClient().auth.getUser();
  return user?.id ?? null;
}

async function findEntry(admin: Admin, userId: string) {
  return admin
    .from('contest_entries')
    .select('departure_city, arrival_city, departure_date')
    .eq('contest_id', CONTEST.id)
    .eq('user_id', userId)
    .maybeSingle();
}

async function findEligibleTrip(admin: Admin, userId: string) {
  return admin
    .from('traveler_trips')
    .select('id, departure_city, arrival_city, departure_date')
    .eq('user_id', userId)
    .in('status', ['open', 'matched', 'in_transit', 'completed'])
    .gte('created_at', CONTEST.startsAt)
    .lte('created_at', CONTEST.endsAt)
    .gte('departure_date', CONTEST.firstDeparture)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();
}

const toTrip = (r: any) =>
  r ? { from: r.departure_city, to: r.arrival_city, date: r.departure_date } : null;

function serverError(where: string, message: string) {
  console.error(`[contest] ${where} failed:`, message);
  return NextResponse.json({ error: 'server_error' }, { status: 500 });
}

export async function GET() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const admin = getAdminClient();
  const [entry, trip] = await Promise.all([
    findEntry(admin, userId),
    findEligibleTrip(admin, userId),
  ]);
  if (entry.error) return serverError('entry lookup', entry.error.message);
  if (entry.data) return NextResponse.json({ entered: true, trip: toTrip(entry.data) });

  if (trip.error) return serverError('trip lookup', trip.error.message);
  return NextResponse.json({ entered: false, trip: toTrip(trip.data) });
}

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (body?.accepted !== true) {
    return NextResponse.json({ error: 'rules_not_accepted' }, { status: 400 });
  }
  if (contestPhase() !== 'open') {
    return NextResponse.json({ error: 'contest_closed' }, { status: 409 });
  }

  const admin = getAdminClient();
  const trip = await findEligibleTrip(admin, userId);
  if (trip.error) return serverError('trip lookup', trip.error.message);
  if (!trip.data) return NextResponse.json({ error: 'no_trip' }, { status: 409 });

  const { error } = await admin.from('contest_entries').insert({
    contest_id: CONTEST.id,
    user_id: userId,
    trip_id: trip.data.id,
    departure_city: trip.data.departure_city,
    arrival_city: trip.data.arrival_city,
    departure_date: trip.data.departure_date,
    rules_version: CONTEST.rulesVersion,
  });
  // 23505: already entered (double tap, second tab). The entry exists.
  if (error && error.code !== '23505') return serverError('insert', error.message);
  return NextResponse.json({ entered: true, trip: toTrip(trip.data) });
}
