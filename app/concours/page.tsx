// app/concours/page.tsx
//
// Landing page of the contest (the link in the Instagram post). In French only.

import Link from 'next/link';
import { ContestEntry } from '@/components/ContestEntry';
import { CONTEST, contestPhase } from '@/lib/contest';
import { pageMetadata } from '@/lib/seo';

// The page changes by itself when the contest opens and closes.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata(
  '/concours',
  `Jeu-concours : ton billet remboursé jusqu’à ${CONTEST.maxPrize} €`,
  `Publie ton voyage sur Jibly du ${CONTEST.startLabel} au ${CONTEST.endLabel} et tente de gagner le remboursement de ton billet d’avion, jusqu’à ${CONTEST.maxPrize} €.`
);

const STEPS = [
  { title: 'Crée ton compte', body: 'L’inscription est gratuite et réservée aux personnes majeures.' },
  {
    title: 'Publie ton voyage',
    body: 'Indique le trajet, la date et le numéro de ton vol. Les informations doivent correspondre à ton billet.',
  },
  {
    title: 'Valide ta participation',
    body: 'Reviens sur cette page et accepte le règlement. Une seule participation par personne.',
  },
];

const QUESTIONS = [
  {
    q: 'Comment les participations sont-elles contrôlées ?',
    a: 'Avant tout remboursement, nous vérifions l’identité de la personne gagnante, son billet et le prix payé. Un voyage fictif ou un faux document annule la participation, et le lot revient à la personne suivante du tirage.',
  },
  {
    q: 'Quels voyages sont acceptés ?',
    a: 'Tout voyage en avion à venir, sur un trajet proposé par Jibly. Le billet doit être à ton nom.',
  },
  {
    q: 'Qu’est-ce que je peux gagner ?',
    a: `Le remboursement du billet d’avion du voyage que tu as publié, au prix que tu as payé et jusqu’à ${CONTEST.maxPrize} €. Il y a un seul lot.`,
  },
  {
    q: 'Dois-je transporter un colis ?',
    a: 'Non. Publier ton voyage et valider ta participation suffit. Tu restes libre d’accepter ou de refuser chaque demande d’envoi.',
  },
  {
    q: 'J’ai déjà mon billet, je peux participer ?',
    a: 'Oui, si tu publies ton voyage pendant le concours, avant ton départ. Si tu gagnes, il faudra présenter ton billet dans les 7 jours : mieux vaut donc l’avoir déjà acheté au moment du tirage.',
  },
  {
    q: 'Que se passe-t-il si je gagne ?',
    a: 'Nous t’écrivons à l’adresse e-mail de ton compte. Tu as 7 jours pour faire vérifier ton identité et envoyer tes justificatifs, dont ton billet, à ton nom et correspondant au voyage publié.',
  },
];

export default function ConcoursPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8 lg:px-12 py-12 sm:py-20">
      <section className="grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-14 items-center">
        <div>
          <p className="text-[14px] font-bold text-lavender-600 mb-4">
            Jeu-concours, du {CONTEST.startLabel} au {CONTEST.endLabel}
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-ink-600 tracking-[-0.03em]">
            Ton billet remboursé&nbsp;?
          </h1>
          <p className="mt-5 inline-block rounded-2xl bg-butter-300 px-5 py-2.5 text-2xl sm:text-3xl font-extrabold text-ink-600">
            Jusqu’à {CONTEST.maxPrize}&nbsp;€
          </p>
          <p className="mt-6 text-lg text-ink-500 max-w-measure">
            Publie ton prochain voyage sur Jibly et tente de gagner le remboursement de ton billet
            d’avion. Une personne sera tirée au sort.
          </p>
        </div>
        <ContestEntry phase={contestPhase()} />
      </section>

      <section className="mt-20">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-600 mb-8">
          Comment participer
        </h2>
        <ol className="grid sm:grid-cols-3 gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-lavender-200 pt-5">
              <h3 className="text-lg font-bold text-ink-600">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-2 text-[15px] text-ink-500 leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-600 mb-8">
          Questions fréquentes
        </h2>
        <dl className="grid sm:grid-cols-2 gap-x-12 gap-y-8">
          {QUESTIONS.map((item) => (
            <div key={item.q}>
              <dt className="text-[16px] font-bold text-ink-600">{item.q}</dt>
              <dd className="mt-2 text-[15px] text-ink-500 leading-relaxed">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-16 border-t border-ink-100 pt-6 text-[13px] text-ink-400 leading-relaxed">
        Jeu gratuit, réservé aux personnes majeures, quel que soit leur pays de résidence. Tirage au
        sort le {CONTEST.drawLabel}. Organisé par JIBLY LIMITED. Ce jeu n’est ni organisé ni
        sponsorisé par Instagram, Facebook, TikTok, Apple ou Google.{' '}
        <Link href="/concours/reglement" className="font-semibold text-ink-600 underline">
          Lire le règlement complet
        </Link>
      </p>
    </div>
  );
}
