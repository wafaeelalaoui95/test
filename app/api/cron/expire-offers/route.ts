import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/server';
import { expireDepartedOffers } from '@/lib/offer-expiry';

/**
 * GET /api/cron/expire-offers
 *
 * Closes every pending offer whose traveller's flight has already left and
 * releases any card hold on it (see lib/offer-expiry.ts). Runs every 10
 * minutes, so an offer is gone from both screens shortly after take-off; the
 * accept and pay routes refuse it in the meantime.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  const auth = req.headers.get('authorization')?.trim();
  if (!secret || auth !== `Bearer ${secret}`) {
    console.error('[cron/expire-offers] rejected — bad or missing CRON_SECRET');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const closed = await expireDepartedOffers(getAdminClient());
  return NextResponse.json({ closed });
}
