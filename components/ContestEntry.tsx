'use client';

// The top of /concours: the headline, the next action and the ticket. They sit
// together because they share one state. The action depends on
// where the visitor stands: no account → sign up;
// no eligible trip → publish one; trip online → accept the règlement; entered.

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Loader2, Plane } from 'lucide-react';
import { useAuth } from '@/lib/supabase/auth-provider';
import { CONTEST, contestPhase, type ContestPhase, type ContestStatus } from '@/lib/contest';

const GENERIC_ERROR = 'Un problème est survenu. Réessaie dans un instant.';

const ERRORS: Record<string, string> = {
  unauthorized: 'Ta session a expiré. Reconnecte-toi pour participer.',
  contest_closed: 'Les participations ne sont pas ouvertes en ce moment.',
  no_trip:
    'Nous ne trouvons pas de voyage qui remplit les conditions. Publie-en un pour participer.',
};

const action =
  'inline-flex w-full sm:w-auto items-center justify-center gap-2.5 h-14 px-8 rounded-full bg-cream-50 text-ink-600 text-[17px] font-bold transition-colors hover:bg-lavender-100 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-butter-300 focus-visible:ring-offset-2 focus-visible:ring-offset-lavender-600';

const textLink = 'font-semibold text-cream-50 underline underline-offset-4';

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

export function ContestHero({ phase }: { phase: ContestPhase }) {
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

  const trip = status?.trip ?? null;

  let content: React.ReactNode = null;
  if (status?.entered) {
    content = (
      <>
        <p className="text-2xl font-extrabold text-cream-50">Ta participation est validée.</p>
        <p className="mt-2 text-[16px] text-lavender-100">
          Tirage au sort le {CONTEST.drawLabel}. Conserve ton billet d’avion.
        </p>
      </>
    );
  } else if (phase !== 'open') {
    content = (
      <p className="text-2xl font-extrabold text-cream-50">
        {phase === 'before'
          ? `Ouverture le ${CONTEST.startLabel}.`
          : `Participations closes. Tirage au sort le ${CONTEST.drawLabel}.`}
      </p>
    );
  } else if ((authLoading && !user) || (user && !status && !error)) {
    content = (
      <div className="flex h-14 items-center" role="status" aria-label="Chargement">
        <Loader2 className="w-6 h-6 animate-spin text-lavender-200" />
      </div>
    );
  } else if (!user) {
    content = (
      <>
        <Link href="/signup?next=/concours" className={action}>
          Créer mon compte <ArrowRight className="w-5 h-5" />
        </Link>
        <p className="mt-5 text-[15px] text-lavender-100">
          Déjà membre ?{' '}
          <Link href="/login?next=/concours" className={textLink}>
            Se connecter
          </Link>
        </p>
      </>
    );
  } else if (status && !trip) {
    content = (
      <>
        <Link href="/voyager" className={action}>
          Publier mon voyage <ArrowRight className="w-5 h-5" />
        </Link>
        <p className="mt-5 text-[15px] text-lavender-100">
          Prépare ton numéro de vol. Il te restera ensuite une validation ici.
        </p>
      </>
    );
  } else if (status) {
    content = (
      <>
        <p className="mb-4 text-[20px] font-bold text-cream-50">
          {trip?.from} – {trip?.to}, le {trip && frenchDate(trip.date)}
        </p>
        <label className="flex items-start gap-3 mb-6 max-w-md cursor-pointer text-[15px] leading-relaxed text-lavender-100">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-1 w-5 h-5 flex-shrink-0 accent-butter-300"
          />
          <span>
            J’ai 18 ans ou plus et j’accepte le{' '}
            <Link href="/concours/reglement" target="_blank" className={textLink}>
              règlement du giveaway
            </Link>
            .
          </span>
        </label>
        <button type="button" className={action} disabled={!accepted || busy} onClick={enter}>
          {busy && <Loader2 className="w-5 h-5 animate-spin" />}
          Valider ma participation
        </button>
      </>
    );
  }

  return (
    <section className="overflow-hidden bg-lavender-600">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-[1.1fr_1fr] md:gap-10 lg:gap-16 lg:px-12 lg:py-28">
        <div>
          <h1 className="text-[clamp(3rem,5.4vw,4.375rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-cream-50">
            {CONTEST.prize}&nbsp;€ pour ton prochain vol.
          </h1>
          <p className="mt-6 max-w-md text-[18px] leading-relaxed text-lavender-100 sm:text-[20px]">
            Publie un voyage sur Jibly et tente de gagner un bon d’achat de la compagnie aérienne de
            ton choix.
          </p>
          <div className="mt-9 min-h-[6rem]">
            {content}
            {error && user && (
              <div
                role="alert"
                className="mt-4 max-w-md rounded-xl bg-blush-100 px-4 py-3 text-[15px] text-ink-600 first:mt-0"
              >
                {error}
                {!status && (
                  <button type="button" onClick={load} className="ms-2 font-semibold underline">
                    Réessayer
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
        <Voucher entered={!!status?.entered} />
      </div>
    </section>
  );
}

/** The prize, drawn as a boarding pass. */
function Voucher({ entered }: { entered: boolean }) {
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative rounded-[1.75rem] bg-butter-300 text-ink-600 md:rotate-3">
        <div className="px-6 pb-6 pt-6 sm:px-8">
          <div className="flex items-center justify-between text-[15px] font-bold">
            <span>Jibly</span>
            <span>GIVEAWAY</span>
          </div>
          <p className="mt-8 text-[20px] font-bold sm:text-[22px]">Bon d’achat</p>
          <p className="num-display mt-1 text-[clamp(5.5rem,27vw,9rem)] font-extrabold leading-[0.9] tracking-[-0.055em] md:text-[clamp(5.5rem,11.5vw,9rem)]">
            {CONTEST.prize}&nbsp;€
          </p>
        </div>

        {/* Perforation: the notches take the colour of the page behind. */}
        <div className="relative h-0 border-t-2 border-dashed border-ink-600/30">
          <span className="absolute -left-3.5 -top-[15px] h-7 w-7 rounded-full bg-lavender-600" />
          <span className="absolute -right-3.5 -top-[15px] h-7 w-7 rounded-full bg-lavender-600" />
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-6 sm:px-8">
          <dl className="space-y-3">
            <div>
              <dt className="text-[13px] font-medium text-ink-500">Compagnie aérienne</dt>
              <dd className="text-[17px] font-bold">Au choix</dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-ink-500">Tirage au sort</dt>
              <dd className="text-[17px] font-bold">{CONTEST.drawLabel}</dd>
            </div>
          </dl>
          {entered ? (
            <span className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-lavender-600 text-cream-50">
              <Check className="h-9 w-9" strokeWidth={3} aria-label="Participation validée" />
            </span>
          ) : (
            <Plane
              className="h-16 w-16 flex-shrink-0 text-lavender-600"
              fill="currentColor"
              strokeWidth={0.5}
              aria-hidden
            />
          )}
        </div>
      </div>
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
      GIVEAWAY : valide ta participation pour tenter de gagner {CONTEST.prize} € de bon d’achat
      <ArrowRight className="w-4 h-4 flex-shrink-0" />
    </Link>
  );
}
