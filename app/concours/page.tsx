// app/concours/page.tsx
//
// Landing page of the contest (the link in the Instagram post). In French only.

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ContestHero } from '@/components/ContestEntry';
import { CONTEST, contestPhase } from '@/lib/contest';
import { pageMetadata } from '@/lib/seo';

// The page changes by itself when the contest opens and closes.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata(
  '/concours',
  `Jeu-concours : ${CONTEST.prize} € pour ton prochain vol`,
  `Publie ton voyage sur Jibly du ${CONTEST.startLabel} au ${CONTEST.endLabel} et tente de gagner un bon d’achat de ${CONTEST.prize} € de la compagnie aérienne de ton choix.`
);

const STEPS = [
  { title: 'Crée ton compte', body: 'Gratuit, à partir de 18 ans.' },
  { title: 'Publie ton vol', body: 'Trajet, date et numéro de vol, comme sur ton billet.' },
  { title: 'Valide ta participation', body: 'Reviens ici et accepte le règlement. Une participation par personne.' },
];

const QUESTIONS = [
  {
    q: 'Qu’est-ce que je peux gagner ?',
    a: `Un bon d’achat ou une carte cadeau de ${CONTEST.prize} €, à utiliser auprès de la compagnie aérienne que tu choisis parmi celles qui en proposent. Il y a un seul lot.`,
  },
  {
    q: 'Quels voyages sont acceptés ?',
    a: 'Tout vol à venir, sur un trajet proposé par Jibly, avec un billet à ton nom.',
  },
  {
    q: 'Comment les participations sont-elles contrôlées ?',
    a: 'Avant de remettre le lot, nous vérifions l’identité de la personne gagnante et le billet du voyage publié. Un voyage fictif ou un faux document annule la participation, et le lot revient à la personne suivante du tirage.',
  },
  {
    q: 'Dois-je transporter un colis ?',
    a: 'Non. Tu restes libre d’accepter ou de refuser chaque demande d’envoi.',
  },
  {
    q: 'Que se passe-t-il si je gagne ?',
    a: 'Nous t’écrivons à l’adresse e-mail de ton compte. Tu as 7 jours pour faire vérifier ton identité, envoyer le billet du voyage publié et nous indiquer la compagnie choisie. Mieux vaut donc avoir acheté ton billet avant le tirage.',
  },
];

const sectionTitle =
  'text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink-600 tracking-[-0.035em]';

export default function ConcoursPage() {
  return (
    <>
      <ContestHero phase={contestPhase()} />

      <div className="bg-cream-50">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
          <section className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={sectionTitle}>Comment participer</h2>
            <ol>
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className="grid grid-cols-[3rem_1fr] sm:grid-cols-[5rem_1fr] items-baseline border-t border-ink-200 py-6 last:border-b"
                >
                  <span className="num-display text-3xl sm:text-4xl font-extrabold text-lavender-500">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-ink-600">{s.title}</h3>
                    <p className="mt-1 text-[16px] text-ink-400 leading-relaxed">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-20 sm:mt-28 grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={sectionTitle}>Tes questions</h2>
            <div>
              {QUESTIONS.map((item) => (
                <details key={item.q} className="group border-t border-ink-200 last:border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] sm:text-lg font-bold text-ink-600 [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <Plus className="h-5 w-5 flex-shrink-0 text-lavender-500 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-measure pb-6 text-[16px] text-ink-500 leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </section>

          <p className="mt-16 max-w-editorial text-[13px] text-ink-400 leading-relaxed">
            Jeu gratuit, du {CONTEST.startLabel} au {CONTEST.endLabel}, réservé aux personnes
            majeures, quel que soit leur pays de résidence. Tirage au sort le {CONTEST.drawLabel}.
            Organisé par JIBLY LIMITED. Ce jeu n’est ni organisé ni sponsorisé par Instagram,
            Facebook, TikTok, Apple ou Google.{' '}
            <Link href="/concours/reglement" className="font-semibold text-ink-600 underline">
              Lire le règlement complet
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
