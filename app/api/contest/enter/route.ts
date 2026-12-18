import { NextResponse } from 'next/server';
import { getServerClient, getAdminClient } from '@/lib/supabase/server';
import { CONTEST, contestPhase } from '@/lib/contest';
import { metaEventId, type MetaEvent } from '@/lib/meta/shared';
import { personParams, sendServerEvent } from '@/lib/meta/server';

/**
 * POST /api/contest/enter — this person's place in the contest.
 *
 * Publishing a trip IS the entry (the règlement says so, and the publish step
 * announces it), so there is nothing to confirm: while the contest is open,
 * anyone with an eligible trip is recorded by this call. It runs on the "trip
 * published" screen and again on /concours, in case that screen was closed too
 * fast. The migration file has a catch-up query to run before the draw.
 *
 * The browser never says which trip counts: the server finds one published
 * during the contest, any route, any future date. One entry per account, by
 * unique index.
 *
 * The call that records the entry also reports it to Meta (Conversions API)
 * and returns it as `newEntry`, for the browser to send through the Pixel
 * with the same id. Only that call: an entry already there returns none.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Admin = ReturnType<typeof getAdminClient>;

async function currentUser() {
  const {
    data: { user },
  } = await getServerClient().auth.getUser();
  return user;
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

export async function POST(req: Request) {
  const user = await currentUser();
  const userId = user?.id;
  if (!user || !userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const admin = getAdminClient();
  const entry = await findEntry(admin, userId);
  if (entry.error) return serverError('entry lookup', entry.error.message);
  if (entry.data) return NextResponse.json({ entered: true, trip: toTrip(entry.data) });
  if (contestPhase() !== 'open') return NextResponse.json({ entered: false, trip: null });

  const trip = await findEligibleTrip(admin, userId);
  if (trip.error) return serverError('trip lookup', trip.error.message);
  if (!trip.data) return NextResponse.json({ entered: false, trip: null });

  const { error } = await admin.from('contest_entries').insert({
    contest_id: CONTEST.id,
    user_id: userId,
    trip_id: trip.data.id,
    departure_city: trip.data.departure_city,
    arrival_city: trip.data.arrival_city,
    departure_date: trip.data.departure_date,
    rules_version: CONTEST.rulesVersion,
  });
  // 23505: recorded meanwhile by another tab. The entry exists.
  if (error && error.code !== '23505') return serverError('insert', error.message);
  if (error) return NextResponse.json({ entered: true, trip: toTrip(trip.data) });

  // Recorded by this call: the giveaway conversion.
  const body = await req.json().catch(() => ({}));
  const newEntry: MetaEvent = {
    name: 'GiveawayEntry',
    id: metaEventId.giveaway(CONTEST.id, userId),
    custom: true,
    params: {
      ...personParams(user, body?.utm),
      giveaway_id: CONTEST.id,
      // An account opened since the giveaway started, or one from before.
      user_type: Date.parse(user.created_at) >= Date.parse(CONTEST.startsAt) ? 'new' : 'existing',
    },
  };
  await sendServerEvent(newEntry, userId);
  return NextResponse.json({ entered: true, trip: toTrip(trip.data), newEntry });
}
