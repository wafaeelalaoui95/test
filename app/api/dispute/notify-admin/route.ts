import { NextResponse } from 'next/server';
import { getServerClient, getAdminClient } from '@/lib/supabase/server';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';
import { disputeOpenedAdminEmail, type DisputeParty } from '@/lib/email/templates';
import { formatName } from '@/lib/utils';

/**
 * POST /api/dispute/notify-admin  { disputeId }
 *
 * E-mails the operator the moment a member files a dispute, with both
 * parties' e-mail (and phone, when known) so they can be contacted directly.
 *
 * Disputes are inserted from the browser (DisputeModal → createDispute), so
 * the browser calls this right after. Only the reporter of that dispute can
 * trigger it, and only within a few minutes of filing, so it can't be used to
 * replay or spam operator e-mails.
 *
 * Recipients: ADMIN_NOTIFY_EMAIL (comma-separated) if set, otherwise the
 * auth e-mails of ADMIN_USER_IDS — the same people who can open /admin.
 *
 * Non-fatal like /api/notify: always 200 with { ok:false, reason } on failure.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CATEGORY_LABEL: Record<string, string> = {
  not_delivered: 'Colis non livré',
  damaged: 'Colis endommagé',
  wrong_item: 'Objet non conforme',
  late_delivery: 'Livraison en retard',
  no_show: 'Absent au rendez-vous',
  refused_at_handover: 'Refusé à la remise',
  travel_disruption: 'Voyage annulé ou perturbé',
  other: 'Autre problème',
};

export async function POST(req: Request) {
  try {
    const { disputeId } = (await req.json().catch(() => ({}))) as { disputeId?: string };
    if (!disputeId) return NextResponse.json({ ok: false, reason: 'missing_fields' });

    const {
      data: { user },
    } = await getServerClient().auth.getUser();
    if (!user) return NextResponse.json({ ok: false, reason: 'unauthorized' }, { status: 401 });

    const admin = getAdminClient() as any;
    const { data: dispute } = await admin
      .from('disputes')
      .select('id, booking_intent_id, reporter_id, reported_user_id, category, description, created_at')
      .eq('id', disputeId)
      .maybeSingle();
    if (!dispute) return NextResponse.json({ ok: false, reason: 'not_found' });
    if (dispute.reporter_id !== user.id) {
      return NextResponse.json({ ok: false, reason: 'forbidden' }, { status: 403 });
    }
    if (Date.now() - new Date(dispute.created_at).getTime() > 10 * 60 * 1000) {
      return NextResponse.json({ ok: false, reason: 'too_late' });
    }

    const { data: booking } = await admin
      .from('booking_intents')
      .select('id, sender_id, pickup_city, destination_city, proposed_price')
      .eq('id', dispute.booking_intent_id)
      .maybeSingle();

    const { data: profiles } = await admin
      .from('profiles')
      .select('id, full_name, phone')
      .in('id', [dispute.reporter_id, dispute.reported_user_id]);

    const party = async (id: string): Promise<DisputeParty> => {
      const prof = (profiles ?? []).find((p: any) => p.id === id);
      const { data } = await admin.auth.admin.getUserById(id);
      return {
        role: booking && booking.sender_id === id ? 'Expéditeur' : 'Voyageur',
        name: prof?.full_name ? formatName(prof.full_name) : null,
        email: data?.user?.email ?? null,
        phone: prof?.phone || data?.user?.phone || null,
      };
    };
    const [reporter, reported] = await Promise.all([
      party(dispute.reporter_id),
      party(dispute.reported_user_id),
    ]);

    let to = (process.env.ADMIN_NOTIFY_EMAIL ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!to.length) {
      const ids = (process.env.ADMIN_USER_IDS ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const emails: (string | null)[] = await Promise.all(
        ids.map(async (id) => (await admin.auth.admin.getUserById(id)).data?.user?.email ?? null)
      );
      to = emails.filter((e): e is string => !!e);
    }
    if (!to.length) {
      console.error('[dispute/notify-admin] no operator e-mail configured');
      return NextResponse.json({ ok: false, reason: 'no_admin_email' });
    }

    const template = disputeOpenedAdminEmail({
      categoryLabel: CATEGORY_LABEL[dispute.category] ?? dispute.category,
      description: dispute.description,
      reporter,
      reported,
      pickupCity: booking?.pickup_city ?? null,
      destinationCity: booking?.destination_city ?? null,
      proposedPrice: booking?.proposed_price ?? null,
      bookingId: dispute.booking_intent_id,
    });

    const { error } = await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      // "Répondre" in the operator's inbox goes straight to the member who reported.
      ...(reporter.email ? { replyTo: reporter.email } : {}),
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
    if (error) {
      console.error('[dispute/notify-admin] resend error:', error);
      return NextResponse.json({ ok: false, reason: 'send_failed' });
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error('[dispute/notify-admin] failed:', e?.message);
    return NextResponse.json({ ok: false, reason: 'error' });
  }
}
