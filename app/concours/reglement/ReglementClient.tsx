'use client';

import Link from 'next/link';
import { CONTEST } from '@/lib/contest';
import { useI18n } from '@/lib/i18n/context';
import { frOrEn } from '@/lib/i18n/translations';
import { contestPrize } from '@/lib/i18n/contest-copy';
import { RULES_EN, RULES_FR } from './rules';

const COPY = {
  fr: {
    back: 'Retour au giveaway',
    title: (prize: string) => `Règlement du giveaway « ${prize} pour ton prochain vol »`,
    translation: null,
    see: 'Voir aussi la',
    privacy: 'politique de confidentialité',
    after: 'de Jibly.',
  },
  en: {
    back: 'Back to the giveaway',
    title: (prize: string) => `Rules of the “${prize} for your next flight” giveaway`,
    translation:
      'This is a translation of the French rules, provided to help you understand them. If the two differ, the French version applies.',
    see: 'See also Jibly’s',
    privacy: 'privacy policy',
    after: '',
  },
};

export function ReglementClient() {
  const { locale } = useI18n();
  const lang = frOrEn(locale);
  const c = COPY[lang];
  const articles = lang === 'fr' ? RULES_FR : RULES_EN;
  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16" lang={lang}>
      <Link href="/concours" className="text-[14px] font-semibold text-ink-500 underline">
        {c.back}
      </Link>
      <h1 className="mt-8 text-3xl sm:text-4xl font-extrabold text-ink-600">
        {c.title(contestPrize(lang))}
      </h1>
      <p className="mt-3 text-[14px] text-ink-400">Version {CONTEST.rulesVersion}</p>
      {c.translation && <p className="mt-3 text-[14px] text-ink-400">{c.translation}</p>}
      {articles.map((a, i) => (
        <section key={i} className="mt-10">
          <h2 className="text-xl font-bold text-ink-600">
            {i + 1}. {a.title}
          </h2>
          {a.body.map((p, j) => (
            <p key={j} className="mt-3 text-[15px] text-ink-500 leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-10 text-[15px] text-ink-500">
        {c.see}{' '}
        <Link href="/confidentialite" className="font-semibold underline">
          {c.privacy}
        </Link>
        {c.after ? ` ${c.after}` : '.'}
      </p>
    </div>
  );
}
