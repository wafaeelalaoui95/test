import { AUTO_RELEASE_DAYS } from '@/lib/constants';
import { formatEuros } from '@/lib/utils';
import { isPurchase, purchaseBudgetCents } from '@/lib/purchase';

// =============================================================================
// Where a booking stands, and what the operator has to do about it
// =============================================================================
// Pure functions, shared by the list and the detail of /admin → Transactions
// so the two can never disagree. Nothing here reads the database: the route
// gathers the facts (StepFacts) and these decide.
//
// "todo" means a human has to act, because nothing in the product will. A step
// the crons finish on their own is "wait", however slow it is: a to-do list
// that contains things nobody can do is a list nobody reads.

const DAY = 86_400_000;
/** The payout sweep is hourly; after this long, something is wrong with it. */
const PAYOUT_LATE_DAYS = 2;
/** Days after the trip's arrival before an unproved delivery is chased. */
export const DELIVERY_LATE_DAYS = 7;

export type Status = { code: string; label: string };
export type Step = { kind: 'todo' | 'wait' | 'none'; text: string };

export type StepFacts = {
  openDispute: boolean;
  /** Traveller's bank: ready, still checked by Stripe, refused, or never given. */
  bank: 'ready' | 'checking' | 'rejected' | 'missing';
  /** Latest Global Payouts attempt on this booking, if any. */
  globalStatus: string | null;
  /** The trip's arrival date, or its departure when no arrival was given. */
  tripDate: string | null;
};

/** One human status for a booking, in the order that decides what is true. */
export function statusOf(b: any, openDispute: boolean): Status {
  const refunded = (b.refunded_amount ?? 0) > 0 || b.payment_status === 'refunded';
  if (b.status === 'cancelled') {
    if (refunded) return { code: 'cancelled_refunded', label: 'Annulée · remboursée' };
    if (b.payment_status === 'captured') return { code: 'cancelled_owed', label: 'Annulée · à rembourser' };
    return { code: 'cancelled', label: 'Annulée' };
  }
  if (b.payment_status === 'failed') return { code: 'failed', label: 'Paiement échoué' };
  if (openDispute) return { code: 'dispute', label: 'Litige ouvert' };
  if (b.payment_status === 'refunded') return { code: 'refunded', label: 'Remboursée' };
  if (refunded) return { code: 'refunded_partial', label: 'Remboursée en partie' };
  if (b.transfer_id) return { code: 'paid_out', label: 'Terminée · voyageur payé' };
  if (b.received_confirmed_at || b.auto_released_at)
    return { code: 'delivered', label: 'Livrée · virement en attente' };
  if (b.delivery_proof_uploaded_at) return { code: 'proof', label: 'Preuve envoyée · code non saisi' };
  if (b.pickup_confirmed_at) return { code: 'in_transit', label: 'En transit' };
  if (b.status === 'confirmed') return { code: 'confirmed', label: 'Acceptée · en attente de remise' };
  if (b.payment_status === 'authorized') return { code: 'awaiting_traveler', label: 'En attente du voyageur' };
  if (b.initiated_by === 'traveler') return { code: 'awaiting_sender', label: 'Proposition · en attente de paiement' };
  return { code: 'pending', label: 'En attente' };
}

const todo = (text: string): Step => ({ kind: 'todo', text });
const wait = (text: string): Step => ({ kind: 'wait', text });
const NONE: Step = { kind: 'none', text: '' };

const daysSince = (iso: string, now: number) => (now - new Date(iso).getTime()) / DAY;
const day = (ms: number) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Europe/Paris' }).format(new Date(ms));

/** What the sender is still owed if the whole booking goes back to them. */
export function refundableEuros(b: any): number {
  return Math.max(0, (b.payment_amount ?? 0) - (b.refunded_amount ?? 0) - (b.purchase_refund_cents ?? 0)) / 100;
}

/** Why this booking cannot be refunded from the admin, or null if it can. */
export function refundBlocked(b: any, f: StepFacts): string | null {
  if (b.payment_status !== 'captured' || refundableEuros(b) <= 0) return 'Rien à rembourser.';
  // A bank transfer outside Europe cannot be taken back (lib/stripe/release.ts).
  if (b.transfer_id && !b.transfer_id.startsWith('tr_'))
    return 'Le voyageur a été payé par virement hors Europe, qui ne peut pas être repris.';
  // Refunding while it is on its way would pay the same money out twice.
  if (!b.transfer_id && ['funding', 'sending', 'posted', 'needs_review'].includes(f.globalStatus ?? ''))
    return 'Un virement au voyageur est déjà en cours.';
  return null;
}

export function nextStep(b: any, f: StepFacts, now = Date.now()): Step {
  // A report holds the money whatever else is true, even on a cancelled booking.
  if (f.openDispute) return todo('Trancher le signalement');
  // Set aside by hand: every payout path skips it too.
  if (b.archived_at) return NONE;

  if (b.status === 'cancelled') {
    return statusOf(b, false).code === 'cancelled_owed'
      ? todo(`Rembourser ${formatEuros(refundableEuros(b))} à l’expéditeur`)
      : NONE;
  }
  if (b.payment_status === 'failed') return wait('L’expéditeur doit refaire son paiement');
  if (b.payment_status === 'authorized') return wait('Le voyageur doit accepter ou refuser');
  if (b.payment_status !== 'captured') {
    return b.status === 'pending' && b.initiated_by === 'traveler'
      ? wait('L’expéditeur doit accepter et payer')
      : NONE;
  }
  if (b.transfer_id) return NONE;

  const closedAt = b.received_confirmed_at ?? b.auto_released_at;
  if (closedAt) return payoutStep(b, f, closedAt, now);

  if (b.delivery_proof_uploaded_at) {
    const closes = new Date(b.delivery_proof_uploaded_at).getTime() + AUTO_RELEASE_DAYS * DAY;
    // One day of slack: the closing pass only runs once a day.
    return now > closes + DAY
      ? todo('Vérifier : la livraison aurait dû se clore toute seule')
      : wait(`Se clôt toute seule vers le ${day(closes)} si personne ne signale rien`);
  }

  if (f.tripDate && daysSince(f.tripDate, now) > DELIVERY_LATE_DAYS) {
    return todo(
      b.pickup_confirmed_at
        ? 'Relancer le voyageur : voyage passé, pas de preuve de livraison'
        : 'Contacter les deux : voyage passé, remise jamais confirmée'
    );
  }
  return wait(b.pickup_confirmed_at ? 'Le voyageur doit livrer le colis' : 'L’expéditeur doit remettre le colis');
}

/** Delivered, not paid. Same order as the checks in lib/stripe/payout.ts. */
function payoutStep(b: any, f: StepFacts, closedAt: string, now: number): Step {
  if (isPurchase(b)) {
    const paid = Math.round(Number(b.purchase_paid_eur ?? 0) * 100);
    if (!paid) return todo('Demander au voyageur le prix de l’achat et le reçu');
    if (paid > purchaseBudgetCents(b.purchase_budget_eur))
      return todo('Vérifier l’achat : prix déclaré au-dessus du budget');
  }
  if (f.globalStatus === 'needs_review') return todo('Vérifier le virement dans Stripe');
  if (f.globalStatus === 'funding' || f.globalStatus === 'sending') return wait('Virement au voyageur en cours');
  if (f.bank === 'rejected') return todo('Demander d’autres coordonnées bancaires au voyageur');
  if (f.bank === 'missing') return todo('Relancer le voyageur : coordonnées bancaires manquantes');
  if (f.bank === 'checking') return wait('Stripe vérifie la banque du voyageur');
  return daysSince(closedAt, now) > PAYOUT_LATE_DAYS
    ? todo('Vérifier : le virement aurait dû partir')
    : wait('Le virement part tout seul');
}
