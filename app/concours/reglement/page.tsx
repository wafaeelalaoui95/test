// app/concours/reglement/page.tsx
//
// The règlement people accept when they enter. The dates and the amount come
// from lib/contest.ts. Any change here: bump CONTEST.rulesVersion.

import Link from 'next/link';
import { CONTEST } from '@/lib/contest';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/concours/reglement',
  'Règlement du giveaway',
  'Règlement complet du giveaway Jibly : conditions, lot, tirage au sort et données personnelles.'
);

const ARTICLES: { title: string; body: string[] }[] = [
  {
    title: 'Organisateur',
    body: [
      'Le jeu est organisé par JIBLY LIMITED, société immatriculée au Royaume-Uni sous le numéro 17338064, dont le siège est situé 27 Old Gloucester Street, Londres, WC1N 3AX, Royaume-Uni (« Jibly »). Contact : contact@jibly.io.',
      'Le jeu n’est ni organisé, ni parrainé, ni administré par Instagram, Facebook, TikTok, Apple ou Google.',
    ],
  },
  {
    title: 'Dates',
    body: [
      `Le jeu est ouvert du ${CONTEST.startLabel} à 0 h 00 au ${CONTEST.endLabel} à 23 h 59, heure de Paris.`,
    ],
  },
  {
    title: 'Qui peut participer',
    body: [
      'Le jeu est gratuit et ouvert à toute personne physique âgée d’au moins 18 ans, quel que soit son pays de résidence.',
      'Les dirigeants et collaborateurs de Jibly, ainsi que les membres de leur foyer, ne peuvent pas participer.',
    ],
  },
  {
    title: 'Comment participer',
    body: [
      'Pour participer, il faut, pendant la période du jeu : disposer d’un compte Jibly et publier sur Jibly un voyage en avion réel. La participation est automatique : aucune autre démarche n’est demandée.',
      'Tous les trajets proposés sur Jibly sont acceptés, sans condition de pays de départ ou d’arrivée. Le départ doit avoir lieu après la publication du voyage ; aucune date limite de départ n’est fixée. Les voyages publiés avant l’ouverture du jeu ne comptent pas.',
      'Publier un voyage pendant la période du jeu vaut participation et acceptation du présent règlement. Une personne qui ne souhaite pas participer peut le demander à tout moment à contact@jibly.io, sans conséquence sur son voyage ni sur son compte.',
      'Une seule participation est acceptée par personne, quel que soit le nombre de voyages publiés ou de comptes créés. Transporter un colis n’est pas nécessaire et ne modifie pas les chances de gagner.',
    ],
  },
  {
    title: 'Lot',
    body: [
      `Un seul lot est mis en jeu : un bon d’achat ou une carte cadeau d’une valeur de ${CONTEST.prize} € toutes taxes comprises, à utiliser auprès d’une compagnie aérienne choisie par la personne gagnante.`,
      'La compagnie doit proposer à la vente un bon d’achat ou une carte cadeau de ce montant, utilisable dans le pays de résidence de la personne gagnante. Si ce n’est pas le cas, la personne gagnante choisit une autre compagnie. Si la compagnie ne vend de bons que dans une autre devise, le montant est converti au taux du jour de l’achat.',
      'La durée de validité et les conditions d’utilisation du bon sont celles de la compagnie. Si le prix du vol dépasse la valeur du bon, la différence est à la charge de la personne gagnante. Le lot ne peut être ni cédé ni échangé contre de l’argent.',
    ],
  },
  {
    title: 'Tirage au sort',
    body: [
      `Le tirage au sort a lieu le ${CONTEST.drawLabel}. Il est réalisé de façon aléatoire par un procédé informatique parmi toutes les participations valides. Une personne gagnante et trois suppléants sont tirés au sort.`,
      'Si le voyage publié a été annulé sur Jibly avant le tirage, la participation n’est plus valide.',
    ],
  },
  {
    title: 'Vérifications et remise du lot',
    body: [
      'La personne gagnante est informée dans les 3 jours suivant le tirage, à l’adresse e-mail de son compte Jibly. Elle dispose de 7 jours à compter de cet e-mail pour faire vérifier son identité, transmettre le billet d’avion du voyage publié et indiquer la compagnie aérienne choisie. Le billet doit donc avoir été acheté avant la fin de ce délai, même si le départ a lieu plus tard.',
      'Le billet doit être à son nom et correspondre au trajet et à la date du voyage publié. Un changement de date ou d’horaire décidé par la compagnie aérienne est accepté sur justificatif.',
      'Sans réponse dans ce délai, ou si les conditions du règlement ne sont pas remplies, le lot est attribué au premier suppléant, puis aux suivants, dans les mêmes conditions.',
      'Le bon d’achat est envoyé par e-mail dans les 14 jours suivant la validation des justificatifs et du choix de la compagnie. Aucun paiement ni numéro de carte bancaire n’est demandé à la personne gagnante.',
    ],
  },
  {
    title: 'Fraude',
    body: [
      'Une participation fondée sur un voyage fictif, de fausses informations, un faux document ou plusieurs comptes est annulée. Si le lot a déjà été remis, Jibly peut en demander la restitution ou le remboursement de sa valeur.',
    ],
  },
  {
    title: 'Données personnelles',
    body: [
      'Jibly, responsable du traitement, utilise les données du compte, du voyage publié et de la participation pour gérer le jeu, effectuer le tirage et remettre le lot. Ce traitement est nécessaire à l’exécution du présent règlement. Participer au jeu ne vaut pas accord pour recevoir de la publicité.',
      'Les participations sont supprimées six mois après la remise du lot. Les justificatifs de la personne gagnante sont conservés le temps nécessaire à la vérification, à la remise du lot et au respect des obligations comptables.',
      'Le prénom de la personne gagnante n’est publié qu’avec son accord, qui n’est pas une condition pour recevoir le lot.',
      'Chacun peut demander l’accès à ses données, leur rectification, leur suppression, leur portabilité ou la limitation de leur traitement à contact@jibly.io, et peut saisir l’autorité de protection des données de son pays (en France, la CNIL). Demander la suppression de ses données avant le tirage met fin à la participation.',
    ],
  },
  {
    title: 'Modification ou annulation',
    body: [
      'Jibly peut reporter, modifier ou annuler le jeu en cas de force majeure ou de fraude empêchant son bon déroulement. Les participants en sont informés sur la page du concours. Une modification ne peut pas réduire le lot ni retirer une participation déjà valable.',
    ],
  },
  {
    title: 'Droit applicable et réclamations',
    body: [
      'Le présent règlement est soumis au droit français. Toute réclamation peut être adressée à contact@jibly.io. À défaut d’accord amiable, le litige est porté devant les tribunaux compétents selon les règles applicables aux consommateurs.',
    ],
  },
];

export default function ReglementPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
      <Link href="/concours" className="text-[14px] font-semibold text-ink-500 underline">
        Retour au giveaway
      </Link>
      <h1 className="mt-8 text-3xl sm:text-4xl font-extrabold text-ink-600">
        Règlement du giveaway «&nbsp;{CONTEST.prize}&nbsp;€ pour ton prochain vol&nbsp;»
      </h1>
      <p className="mt-3 text-[14px] text-ink-400">Version {CONTEST.rulesVersion}</p>
      {ARTICLES.map((a, i) => (
        <section key={a.title} className="mt-10">
          <h2 className="text-xl font-bold text-ink-600">
            {i + 1}. {a.title}
          </h2>
          {a.body.map((p) => (
            <p key={p} className="mt-3 text-[15px] text-ink-500 leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-10 text-[15px] text-ink-500">
        Voir aussi la{' '}
        <Link href="/confidentialite" className="font-semibold underline">
          politique de confidentialité
        </Link>{' '}
        de Jibly.
      </p>
    </div>
  );
}
