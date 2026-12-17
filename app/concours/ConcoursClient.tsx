'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ContestHero } from '@/components/ContestEntry';
import { useI18n } from '@/lib/i18n/context';
import { contestCopy } from '@/lib/i18n/contest-copy';
import type { ContestPhase } from '@/lib/contest';

const sectionTitle =
  'text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink-600 tracking-[-0.035em]';

export function ConcoursClient({ phase }: { phase: ContestPhase }) {
  const { locale } = useI18n();
  const c = contestCopy(locale);
  return (
    <>
      <ContestHero phase={phase} />

      <div className="bg-cream-50">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
          <section className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={sectionTitle}>{c.howTitle}</h2>
            <ol>
              {c.steps.map(([title, body], i) => (
                <li
                  key={i}
                  className="grid grid-cols-[3rem_1fr] sm:grid-cols-[5rem_1fr] items-baseline border-t border-lavender-200 py-6 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <span className="num-display text-3xl sm:text-4xl font-extrabold text-lavender-500">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-ink-600">{title}</h3>
                    <p className="mt-1 text-[16px] text-ink-400 leading-relaxed">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-20 sm:mt-28 grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={sectionTitle}>{c.faqTitle}</h2>
            <div>
              {c.faq.map(([q, a], i) => (
                <details key={i} className="group border-t border-lavender-200 first:border-t-0">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] sm:text-lg font-bold text-ink-600 [&::-webkit-details-marker]:hidden">
                    {q}
                    <Plus className="h-5 w-5 flex-shrink-0 text-lavender-500 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-measure pb-6 text-[16px] text-ink-500 leading-relaxed">{a}</p>
                </details>
              ))}
            </div>
          </section>

          <p className="mt-16 max-w-editorial text-[13px] text-ink-400 leading-relaxed">
            {c.legal}{' '}
            <Link href="/concours/reglement" className="font-semibold text-ink-600 underline">
              {c.rulesLink}
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
