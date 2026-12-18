'use client';

// The top of /concours (headline, next action, ticket), and the two contest
// messages of /voyager. Publishing a trip is the entry: nothing to confirm.

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Loader2, Plane } from 'lucide-react';
import { cityDisplayName } from '@/lib/countries';
import { useI18n } from '@/lib/i18n/context';
import { contestCopy, contestDate, contestPrize } from '@/lib/i18n/contest-copy';
import { useAuth } from '@/lib/supabase/auth-provider';
import { CONTEST, contestPhase, type ContestPhase, type ContestStatus } from '@/lib/contest';
import { readUtm } from '@/lib/utm';
import { trackConversion } from '@/lib/meta/client';
import type { MetaEvent } from '@/lib/meta/shared';

const action =
  'inline-flex w-full sm:w-auto items-center justify-center gap-2.5 h-14 px-8 rounded-full bg-cream-50 text-ink-600 text-[17px] font-bold transition-colors hover:bg-lavender-100 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-butter-300 focus-visible:ring-offset-2 focus-visible:ring-offset-lavender-600';

const textLink = 'font-semibold text-cream-50 underline underline-offset-4';

/**
 * Records the entry if there is a trip for it, and says where things stand.
 * The call that records it gets `newEntry` back: the Meta conversion, sent
 * through the Pixel with the id the server used (lib/meta).
 */
async function callContest(): Promise<ContestStatus> {
  const res = await fetch('/api/contest/enter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ utm: readUtm() }),
    keepalive: true,
  });
  const data = (await res.json()) as ContestStatus & { newEntry?: MetaEvent; error?: string };
  if (!res.ok) throw new Error(data?.error);
  if (data.newEntry) trackConversion(data.newEntry);
  return data;
}

export function ContestHero({ phase }: { phase: ContestPhase }) {
  const { locale } = useI18n();
  const c = contestCopy(locale);
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const [status, setStatus] = useState<ContestStatus | null>(null);
  const [error, setError] = useState<'errSession' | 'errGeneric' | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setStatus(await callContest());
    } catch (e: any) {
      setError(e?.message === 'unauthorized' ? 'errSession' : 'errGeneric');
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
        <p className="text-2xl font-extrabold text-cream-50">{c.entered}</p>
        <p className="mt-2 text-[16px] text-lavender-100">
          {trip &&
            `${c.enteredTrip
              .replace('{from}', cityDisplayName(trip.from, locale))
              .replace('{to}', cityDisplayName(trip.to, locale))
              .replace('{date}', contestDate(trip.date, locale))} `}
          {c.keepTicket}
        </p>
      </>
    );
  } else if (phase !== 'open') {
    content = (
      <p className="text-2xl font-extrabold text-cream-50">
        {phase === 'before' ? c.before : c.closed}
      </p>
    );
  } else if ((authLoading && !user) || (user && !status && !error)) {
    content = (
      <div className="flex h-14 items-center" role="status" aria-label={c.loading}>
        <Loader2 className="w-6 h-6 animate-spin text-lavender-200" />
      </div>
    );
  } else if (!user) {
    content = (
      <>
        <Link href="/signup?next=/concours" className={action}>
          {c.createAccount} <ArrowRight className="w-5 h-5" />
        </Link>
        <p className="mt-5 text-[15px] text-lavender-100">
          {c.already}{' '}
          <Link href="/login?next=/concours" className={textLink}>
            {c.login}
          </Link>
        </p>
      </>
    );
  } else if (status) {
    content = (
      <>
        <Link href="/voyager" className={action}>
          {c.publish} <ArrowRight className="w-5 h-5" />
        </Link>
        <p className="mt-5 text-[15px] text-lavender-100">
          {c.publishHint}
        </p>
      </>
    );
  }

  return (
    <section className="overflow-hidden bg-lavender-600">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-[1fr_auto] md:gap-10 lg:px-12 lg:py-24">
        <div>
          <h1 className="text-[clamp(3rem,5.4vw,4.375rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-cream-50">
            {c.headline}
          </h1>
          <p className="mt-6 max-w-lg text-[18px] leading-relaxed text-lavender-100 sm:text-[20px]">
            {c.intro}
          </p>
          <div className="mt-9 min-h-[6rem]">
            {content}
            {error && user && (
              <div
                role="alert"
                className="mt-4 max-w-md rounded-xl bg-blush-100 px-4 py-3 text-[15px] text-ink-600 first:mt-0"
              >
                {c[error]}
                {!status && (
                  <button type="button" onClick={load} className="ms-2 font-semibold underline">
                    {c.retry}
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
  const { locale } = useI18n();
  const c = contestCopy(locale);
  return (
    <div className="mx-auto w-[17.5rem] lg:me-12 lg:w-[19rem]">
      <div className="relative rotate-3 rounded-3xl bg-butter-300 text-ink-600">
        <div className="px-6 pb-5 pt-5">
          <div className="flex items-center justify-between text-[13px] font-bold">
            <span>Jibly</span>
            <span>GIVEAWAY</span>
          </div>
          <p className="mt-6 text-[16px] font-bold">{c.voucher}</p>
          <p className="num-display mt-1 text-[5rem] font-extrabold leading-[0.95] tracking-[-0.05em] lg:text-[5.5rem]">
            {contestPrize(locale)}
          </p>
        </div>

        {/* Perforation: the notches take the colour of the page behind. */}
        <div className="relative h-0 border-t-2 border-dashed border-ink-600/30">
          <span className="absolute -left-2.5 -top-[11px] h-5 w-5 rounded-full bg-lavender-600" />
          <span className="absolute -right-2.5 -top-[11px] h-5 w-5 rounded-full bg-lavender-600" />
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-5">
          <dl className="space-y-2">
            <div>
              <dt className="text-[12px] font-medium text-ink-500">{c.airline}</dt>
              <dd className="text-[15px] font-bold leading-snug">{c.airlineChoice}</dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-ink-500">{c.draw}</dt>
              <dd className="text-[15px] font-bold leading-snug">{contestDate(CONTEST.drawDate, locale)}</dd>
            </div>
          </dl>
          {entered ? (
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-lavender-600 text-cream-50">
              <Check className="h-6 w-6" strokeWidth={3} aria-label={c.entryValid} />
            </span>
          ) : (
            <Plane
              className="h-11 w-11 flex-shrink-0 text-lavender-600"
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
  const c = contestCopy(locale);
  return (
    <p className="rounded-2xl bg-butter-100 px-4 py-3.5 text-[14px] leading-relaxed text-ink-600">
      <span className="font-bold">GIVEAWAY.</span>{' '}
      {c.noticeBefore}{' '}
      <Link href="/concours/reglement" target="_blank" className="font-semibold underline">
        {c.noticeRules}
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
      {contestCopy(locale).noticeEntered}
    </p>
  );
}
