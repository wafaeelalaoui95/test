'use client';

// The top of /concours (headline, next action, ticket), and the two contest
// messages of /voyager. Publishing a trip is the entry: nothing to confirm.

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Loader2, Plane } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useAuth } from '@/lib/supabase/auth-provider';
import { CONTEST, contestPhase, type ContestPhase, type ContestStatus } from '@/lib/contest';

const GENERIC_ERROR = 'Un problème est survenu. Réessaie dans un instant.';

const ERRORS: Record<string, string> = {
  unauthorized: 'Ta session a expiré. Reconnecte-toi pour participer.',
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

/** Records the entry if there is a trip for it, and says where things stand. */
async function callContest(): Promise<ContestStatus> {
  const res = await fetch('/api/contest/enter', { method: 'POST', keepalive: true });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error);
  return data;
}

export function ContestHero({ phase }: { phase: ContestPhase }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const [status, setStatus] = useState<ContestStatus | null>(null);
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

  const trip = status?.trip ?? null;

  let content: React.ReactNode = null;
  if (status?.entered) {
    content = (
      <>
        <p className="text-2xl font-extrabold text-cream-50">Tu participes au tirage.</p>
        <p className="mt-2 text-[16px] text-lavender-100">
          {trip && `${trip.from} – ${trip.to}, le ${frenchDate(trip.date)}. `}Conserve ton billet d’avion.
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
  } else if (status) {
    content = (
      <>
        <Link href="/voyager" className={action}>
          Publier mon voyage <ArrowRight className="w-5 h-5" />
        </Link>
        <p className="mt-5 text-[15px] text-lavender-100">
          Publier ton voyage suffit pour participer.
        </p>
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

/** Last step of publishing a trip: says that it enters the contest. */
export function ContestPublishNotice() {
  const { locale } = useI18n();
  if (contestPhase() !== 'open') return null;
  const fr = locale === 'fr';
  return (
    <p className="rounded-2xl bg-butter-100 px-4 py-3.5 text-[14px] leading-relaxed text-ink-600">
      <span className="font-bold">GIVEAWAY.</span>{' '}
      {fr
        ? `En publiant ce voyage, vous participez au tirage au sort pour gagner un bon d’achat de ${CONTEST.prize} € et vous acceptez le `
        : `By publishing this trip, you enter the draw to win a €${CONTEST.prize} airline voucher and accept the `}
      <Link href="/concours/reglement" target="_blank" className="font-semibold underline">
        {fr ? 'règlement' : 'rules (in French)'}
      </Link>
      .
    </p>
  );
}

/** "Trip published" screen: records the entry, then confirms it. */
export function ContestEntered() {
  const { locale } = useI18n();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (contestPhase() !== 'open') return;
    // Silent on failure: the trip is published, and /concours records it too.
    callContest()
      .then((s) => setEntered(s.entered))
      .catch(() => {});
  }, []);

  if (!entered) return null;
  return (
    <p className="mb-4 rounded-2xl bg-butter-100 px-4 py-3.5 text-start text-[14px] leading-relaxed text-ink-600">
      <span className="font-bold">GIVEAWAY.</span>{' '}
      {locale === 'fr'
        ? `Vous participez au tirage au sort du ${CONTEST.drawLabel}. Conservez votre billet d’avion.`
        : 'You are in the draw on 12 February 2027. Keep your plane ticket.'}
    </p>
  );
}
