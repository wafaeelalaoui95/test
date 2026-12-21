import { getAdminClient } from '@/lib/supabase/server';
import { getResend, FROM_EMAIL } from '@/lib/email/resend';
import { emailLang, type EmailLang } from '@/lib/email/language';
import { BRAND, wrapHtml, escapeHtml } from '@/lib/email/templates';
import { getSiteUrl } from '@/lib/site-url';
import { formatEuros, formatName } from '@/lib/utils';

// =============================================================================
// "You have X € of Jibly credit": sent when the operator gives credit
// =============================================================================
// Kept out of templates.ts / templates-en.ts on purpose: both languages sit
// side by side here, change one sentence and the other is right below it.
// Says only what is true of lib/credits.ts: taken off automatically at the
// next payment, never on a price the member bargains, never cash.

function eur(cents: number): string {
  return formatEuros(cents / 100).replace('€', ' €');
}

export function creditGrantedEmail(input: { firstName: string | null; cents: number; lang: EmailLang }) {
  const amount = eur(input.cents);
  const url = `${getSiteUrl()}/`;
  const name = input.firstName ? escapeHtml(input.firstName) : null;
  const c =
    input.lang === 'fr'
      ? {
          kicker: 'Un geste de notre part',
          title: `${amount} offerts sur votre prochain envoi`,
          hello: name ? `Bonjour ${name},` : 'Bonjour,',
          body: `Nous vous offrons <strong>${amount} de crédit Jibly</strong>. Ils seront déduits automatiquement de votre prochain paiement sur Jibly, vous n’avez rien à saisir : le montant réduit s’affiche au moment de payer.`,
          small:
            'Le crédit ne s’applique pas à un prix que vous proposez vous-même (une contre-offre), et il ne peut pas être converti en argent. Si la réservation est annulée, il vous est rendu.',
          cta: 'Envoyer un colis',
          subject: `${amount} de crédit Jibly pour vous`,
          preheader: `${amount} déduits de votre prochain paiement`,
          sign: '— L’équipe Jibly',
        }
      : {
          kicker: 'A gesture from us',
          title: `${amount} off your next delivery`,
          hello: name ? `Hello ${name},` : 'Hello,',
          body: `We’re giving you <strong>${amount} of Jibly credit</strong>. It comes off your next payment on Jibly automatically, with nothing to enter: you’ll see the reduced amount when you pay.`,
          small:
            'The credit doesn’t apply to a price you propose yourself (a counter-offer), and it can’t be exchanged for cash. If the booking is cancelled, you get it back.',
          cta: 'Send a parcel',
          subject: `${amount} of Jibly credit for you`,
          preheader: `${amount} off your next payment`,
          sign: '— The Jibly team',
        };

  const content = `
    <p style="margin:0 0 8px;font-size:13px;color:${BRAND.mint};font-weight:600;letter-spacing:0.05em;text-transform:uppercase;">${c.kicker}</p>
    <h1 style="margin:0 0 16px;font-size:24px;font-weight:700;color:${BRAND.ink};letter-spacing:-0.01em;line-height:1.3;">${c.title}</h1>
    <p style="margin:0 0 16px;font-size:15px;color:${BRAND.inkSoft};line-height:1.6;">${c.hello}<br>${c.body}</p>
    <p style="margin:0 0 24px;font-size:13px;color:${BRAND.inkMuted};line-height:1.6;">${c.small}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
      <tr>
        <td style="background:${BRAND.ink};border-radius:999px;">
          <a href="${url}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">${c.cta}</a>
        </td>
      </tr>
    </table>
  `;
  const strip = (s: string) => s.replace(/<[^>]+>/g, '');
  return {
    subject: c.subject,
    html: wrapHtml(content, c.preheader, input.lang),
    text: `${strip(c.hello)}\n\n${strip(c.body)}\n\n${c.small}\n\n${c.cta} : ${url}\n\n${c.sign}`,
  };
}

/** Best-effort: the credit is already given when this runs. */
export async function sendCreditGrantedEmail(userId: string, cents: number): Promise<boolean> {
  try {
    const admin = getAdminClient();
    const { data: userData } = await admin.auth.admin.getUserById(userId);
    const to = userData?.user?.email;
    if (!to) return false;
    const { data: profile } = await admin.from('profiles').select('full_name').eq('id', userId).maybeSingle();
    const t = creditGrantedEmail({
      firstName: profile?.full_name ? formatName(profile.full_name).split(' ')[0] : null,
      cents,
      lang: emailLang(userData?.user),
    });
    const { error } = await getResend().emails.send({ from: FROM_EMAIL, to, subject: t.subject, html: t.html, text: t.text });
    if (error) {
      console.error('[credit email] resend error:', error);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[credit email] failed for', userId, e?.message);
    return false;
  }
}
