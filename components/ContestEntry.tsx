'use client';

// The one action of /concours, which depends on where the visitor stands:
// no account → sign up; no eligible trip → publish one; trip online → accept
// the règlement and enter; entered → say so.

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/supabase/auth-provider';
import { CONTEST, contestPhase, type ContestPhase, type ContestStatus } from '@/lib/contest';

const GENERIC_ERROR = 'Un problème est survenu. Réessaie dans un instant.';

const ERRORS: Record<string, string> = {
  unauthorized: 'Ta session a expiré. Reconnecte-toi pour participer.',
  contest_closed: 'Les participations ne sont pas ouvertes en ce moment.',
  no_trip:
    'Nous ne trouvons pas de voyage qui remplit les conditions. Publie-en un pour participer.',
};

const linkButton =
  'inline-flex w-full items-center justify-center gap-2 h-12 px-6 text-base font-semibold rounded-full bg-lavender-500 text-white hover:bg-lavender-600 transition-colors';

function frenchDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

async function callContest(init?: RequestInit): Promise<ContestStatus> {
  const res = await fetch('/api/contest/enter', { cache: 'no-store', ...init });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error);
  return data;
}

export function ContestEntry({ phase }: { phase: ContestPhase }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const [status, setStatus] = useState<ContestStatus | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setStatus(await callContest());
    } catch (e: any) {
      setError(ERRORS[e?.message] ?? GENERIC_ERROR);
    }
  }, []);

  useEffect(() => {
    setStatus(null);
    if (userId && phase !== 'before') load();
  }, [userId, phase, load]);

  async function enter() {
    setBusy(true);
    setError(null);
    try {
      setStatus(
        await callContest({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accepted }),
        })
      );
    } catch (e: any) {
      setError(ERRORS[e?.message] ?? GENERIC_ERROR);
    } finally {
      setBusy(false);
    }
  }

  const route = status?.trip && (
    <span className="font-semibold text-ink-600">
      {status.trip.from} – {status.trip.to}, le {frenchDate(status.trip.date)}
    </span>
  );

  let content: React.ReactNode = null;
  if (status?.entered) {
    content = (
      <div className="flex gap-3">
        <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-mint-500" />
        <div>
          <p className="text-lg font-bold text-ink-600">Ta participation est enregistrée</p>
          <p className="mt-1 text-[15px] text-ink-400 leading-relaxed">
            Voyage : {route}. Tirage au sort le {CONTEST.drawLabel}. Conserve ton billet et
            ton justificatif de paiement : ils seront vérifiés si tu gagnes.
          </p>
        </div>
      </div>
    );
  } else if (phase === 'before') {
    content = (
      <>
        <p className="text-lg font-bold text-ink-600">Ouverture le {CONTEST.startLabel}</p>
        <p className="mt-1 text-[15px] text-ink-400 leading-relaxed">
          Seuls les voyages publiés à partir de cette date comptent pour le concours.
        </p>
      </>
    );
  } else if (phase === 'closed') {
    content = (
      <>
        <p className="text-lg font-bold text-ink-600">Les participations sont closes</p>
        <p className="mt-1 text-[15px] text-ink-400 leading-relaxed">
          Merci à toutes et à tous. Date du tirage au sort : {CONTEST.drawLabel}.
        </p>
      </>
    );
  } else if (authLoading || (user && !status && !error)) {
    content = (
      <div className="flex justify-center py-5" role="status" aria-label="Chargement">
        <Loader2 className="w-5 h-5 animate-spin text-ink-300" />
      </div>
    );
  } else if (!user) {
    content = (
      <>
        <p className="text-lg font-bold text-ink-600 mb-4">Commence par créer ton compte</p>
        <Link href="/signup?next=/concours" className={linkButton}>
          Créer mon compte gratuit <ArrowRight className="w-4 h-4" />
        </Link>
        <p className="mt-4 text-center text-[14px] text-ink-400">
          Tu as déjà un compte ?{' '}
          <Link href="/login?next=/concours" className="font-semibold text-ink-600 underline">
            Me connecter
          </Link>
        </p>
      </>
    );
  } else if (status && !status.trip) {
    content = (
      <>
        <p className="text-lg font-bold text-ink-600">Publie ton prochain voyage</p>
        <p className="mt-1 mb-4 text-[15px] text-ink-400 leading-relaxed">
          Indique le trajet, la date et le numéro de ton vol, puis reviens ici pour valider ta
          participation. Le billet et l’identité de la personne gagnante sont vérifiés avant tout
          remboursement.
        </p>
        <Link href="/voyager" className={linkButton}>
          Publier mon voyage <ArrowRight className="w-4 h-4" />
        </Link>
      </>
    );
  } else if (status) {
    content = (
      <>
        <p className="text-lg font-bold text-ink-600">Dernière étape</p>
        <p className="mt-1 mb-4 text-[15px] text-ink-400">Voyage : {route}</p>
        <label className="flex items-start gap-3 mb-5 cursor-pointer text-[14px] text-ink-500 leading-relaxed">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-1 w-4 h-4 flex-shrink-0 accent-lavender-500"
          />
          <span>
            J’ai 18 ans ou plus et j’accepte le{' '}
            <Link href="/concours/reglement" target="_blank" className="font-semibold underline">
              règlement du concours
            </Link>
            .
          </span>
        </label>
        <Button variant="secondary" size="lg" fullWidth disabled={!accepted || busy} onClick={enter}>
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          Valider ma participation
        </Button>
      </>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-ink-100 p-6 sm:p-7 shadow-card">
      {content}
      {error && (
        <div
          role="alert"
          className="mt-4 first:mt-0 rounded-xl bg-blush-50 px-4 py-3 text-[14px] text-blush-500"
        >
          {error}
          {user && !status && (
            <button type="button" onClick={load} className="ms-2 font-semibold underline">
              Réessayer
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** On the "trip published" screen: the entry still has to be confirmed. */
export function ContestNudge() {
  if (contestPhase() !== 'open') return null;
  return (
    <Link
      href="/concours"
      className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-butter-100 px-4 py-3 text-start text-[14px] font-semibold text-ink-600 hover:bg-butter-200 transition-colors"
    >
      Jeu-concours : valide ta participation pour tenter de gagner le remboursement de ton billet
      <ArrowRight className="w-4 h-4 flex-shrink-0" />
    </Link>
  );
}
