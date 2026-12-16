'use client';

import { useState } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';

// =============================================================================
// BookingRefund — refund the transaction on screen, without copying its id
// =============================================================================
// Same route as AdminRefund (/api/stripe/refund): takes the traveller's share
// back first if they were already paid, then refunds the sender, then records
// it. Live and irreversible, so it always says the amount out loud and waits
// for a second click.

const eur = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

const ERRORS: Record<string, string> = {
  global_payout_irreversible: 'Le voyageur a été payé par virement hors Europe, qui ne peut pas être repris.',
  amount_too_large: 'Ce montant dépasse ce qui reste à rembourser.',
  balance_insufficient: 'Le solde Stripe ne suffit pas pour ce remboursement.',
  insufficient_funds: 'Le compte du voyageur n’a plus assez d’argent pour reprendre sa part.',
};

export function BookingRefund({
  bookingId,
  maxEuros,
  travelerPaid,
  travelerDue,
  startOpen,
  onDone,
}: {
  bookingId: string;
  maxEuros: number;
  travelerPaid: boolean;
  /** Still to be paid for this booking: not cancelled, not sent yet. */
  travelerDue: boolean;
  startOpen?: boolean;
  onDone: (result: string) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(!!startOpen);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typed = amount.trim().replace(',', '.');
  const partial = typed !== '';
  const euros = !partial ? maxEuros : /^\d+(\.\d{1,2})?$/.test(typed) ? Number(typed) : NaN;
  const valid = euros > 0 && euros <= maxEuros;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/stripe/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingIntentId: bookingId,
          // Always the amount that was confirmed, "everything" included: if the
          // booking changed meanwhile, the server refuses instead of guessing.
          amountCents: Math.round(euros * 100),
          ...(reason.trim() ? { reason: reason.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          ERRORS[data.code] ??
            'Le remboursement n’est pas confirmé. Vérifiez le paiement dans Stripe avant de réessayer.'
        );
        return;
      }
      await onDone(
        data.alreadyRefunded
          ? 'Déjà entièrement remboursé.'
          : `${eur(data.refundedCents / 100)} remboursés à l’expéditeur.` +
              (data.reversalId ? ' La part du voyageur a été reprise.' : '')
      );
      setOpen(false);
      setAmount('');
      setReason('');
    } catch {
      setError('Pas de réponse du serveur. Vérifiez le paiement dans Stripe avant de réessayer.');
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-ink-100 text-[13px] font-medium text-ink-600 hover:bg-cream-100"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Rembourser l’expéditeur
      </button>
    );

  const field = 'mt-1 w-full rounded-xl border border-ink-100 bg-white px-3 py-2 text-[14px] text-ink-600';
  return (
    <div className="mt-3 rounded-xl bg-cream-100 p-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="text-ink-500">
          Montant (vide = {eur(maxEuros)})
          <input
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setConfirming(false);
            }}
            disabled={busy}
            inputMode="decimal"
            placeholder={maxEuros.toFixed(2).replace('.', ',')}
            className={field}
          />
        </label>
        <label className="text-ink-500">
          Motif
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={busy}
            maxLength={500}
            placeholder="Colis non livré"
            className={field}
          />
        </label>
      </div>
      {partial && !valid && <p className="mt-2 text-blush-500">Entrez un montant entre 0,01 € et {eur(maxEuros)}.</p>}
      {confirming && valid && (
        <p className="mt-3 font-semibold text-ink-600">
          Rembourser {eur(euros)} à l’expéditeur ? L’argent part tout de suite et ne peut pas être rappelé.
          {travelerPaid && ' La part correspondante sera reprise au voyageur.'}
          {travelerDue && euros < maxEuros && ' Attention : la part due au voyageur n’est pas réduite automatiquement.'}
        </p>
      )}
      <div className="flex flex-wrap gap-2 mt-3">
        <button
          type="button"
          onClick={confirming ? submit : () => setConfirming(true)}
          disabled={!valid || busy}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ink-600 text-white text-[13px] font-semibold disabled:opacity-40"
        >
          {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {confirming ? `Oui, rembourser ${eur(euros)}` : 'Rembourser'}
        </button>
        <button
          type="button"
          onClick={() => (confirming ? setConfirming(false) : setOpen(false))}
          disabled={busy}
          className="px-4 py-2 rounded-full border border-ink-100 bg-white text-[13px] font-medium text-ink-500"
        >
          Annuler
        </button>
      </div>
      {error && <p className="mt-3 text-blush-500">{error}</p>}
    </div>
  );
}
