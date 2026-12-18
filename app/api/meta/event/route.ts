import { NextResponse } from 'next/server';
import { getServerClient, getAdminClient } from '@/lib/supabase/server';
import { CONTEST } from '@/lib/contest';
import { metaEventId, type MetaEvent } from '@/lib/meta/shared';
import { justRegistered, personParams, registrationEvent, sendServerEvent } from '@/lib/meta/server';

/**
 * POST /api/meta/event — a conversion the browser says just happened.
 *
 * The server checks it really did (a fresh account, a trip of this person
 * published minutes ago), sends it to the Conversions API, and returns it so
 * the browser sends the same one, same id, through the Pixel. Anything else
 * answers { event: null }. The giveaway entry is not here: /api/contest/enter
 * reports it at the moment it records it.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const none = () => NextResponse.json({ event: null });

export async function POST(req: Request) {
  const {
    data: { user },
  } = await getServerClient().auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  let event: MetaEvent | null = null;

  if (body?.event === 'CompleteRegistration') {
    // Signed in straight away (no confirmation email): the account is minutes old.
    if (Date.now() - Date.parse(user.created_at) > 60 * 60_000 || !justRegistered(user)) return none();
    event = registrationEvent(user);
  } else if (body?.event === 'TripPublished' && typeof body.tripId === 'string') {
    const admin = getAdminClient();
    const { data: trip } = await admin
      .from('traveler_trips')
      .select('id, created_at')
      .eq('id', body.tripId)
      .eq('user_id', user.id)
      .maybeSingle();
    if (!trip || Date.now() - Date.parse(trip.created_at) > 15 * 60_000) return none();

    const [earlier, entry] = await Promise.all([
      admin
        .from('traveler_trips')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .lt('created_at', trip.created_at),
      admin
        .from('contest_entries')
        .select('created_at')
        .eq('contest_id', CONTEST.id)
        .eq('user_id', user.id)
        .maybeSingle(),
    ]);
    // Entered the giveaway BEFORE this trip: a traveller the giveaway brought who came back.
    const afterEntry = !!entry.data && Date.parse(entry.data.created_at) < Date.parse(trip.created_at);
    event = {
      name: 'TripPublished',
      id: metaEventId.trip(trip.id),
      custom: true,
      params: {
        ...personParams(user, body.utm),
        is_first_trip: (earlier.count ?? 0) === 0,
        giveaway_participant: afterEntry,
        giveaway_id: afterEntry ? CONTEST.id : null,
      },
    };
  } else {
    return none();
  }

  await sendServerEvent(event, user.id);
  return NextResponse.json({ event });
}
