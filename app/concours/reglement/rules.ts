// The rules people accept when they enter. The dates and the amount come from
// lib/contest.ts. Any change here: bump CONTEST.rulesVersion, and change both
// languages.

import { CONTEST } from '@/lib/contest';
import { contestDate } from '@/lib/i18n/contest-copy';

type Article = { title: string; body: string[] };

const START_EN = contestDate(CONTEST.startsAt.slice(0, 10), 'en');
const END_EN = contestDate(CONTEST.endsAt.slice(0, 10), 'en');
const DRAW_EN = contestDate(CONTEST.drawDate, 'en');

export const RULES_FR: Article[] = [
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

/** Translation for information; the French text above is the one that applies. */
export const RULES_EN: Article[] = [
  {
    title: 'Organizer',
    body: [
      'The giveaway is organized by JIBLY LIMITED, a company registered in the United Kingdom under number 17338064, with its registered office at 27 Old Gloucester Street, London, WC1N 3AX, United Kingdom (“Jibly”). Contact: contact@jibly.io.',
      'The giveaway is not organized, sponsored or administered by Instagram, Facebook, TikTok, Apple or Google.',
    ],
  },
  {
    title: 'Dates',
    body: [
      `The giveaway is open from ${START_EN} at 00:00 to ${END_EN} at 23:59, Paris time.`,
    ],
  },
  {
    title: 'Who can enter',
    body: [
      'The giveaway is free and open to any individual aged 18 or over, whatever their country of residence.',
      'Jibly’s directors and staff, and members of their households, cannot enter.',
    ],
  },
  {
    title: 'How to enter',
    body: [
      'To enter, you must, during the giveaway period: have a Jibly account and publish a real trip by plane on Jibly. Entry is automatic: no other step is required.',
      'All routes available on Jibly are accepted, with no condition on the country of departure or arrival. Departure must take place after the trip is published; there is no latest departure date. Trips published before the giveaway opened do not count.',
      'Publishing a trip during the giveaway period counts as entering and as accepting these rules. Anyone who does not wish to take part can say so at any time at contact@jibly.io, with no effect on their trip or their account.',
      'Only one entry per person is accepted, however many trips are published or accounts created. Carrying a parcel is not necessary and does not change the chances of winning.',
    ],
  },
  {
    title: 'Prize',
    body: [
      `There is a single prize: a voucher or gift card worth €${CONTEST.prize}, all taxes included, to use with an airline chosen by the winner.`,
      'The airline must sell a voucher or gift card of this amount that can be used in the winner’s country of residence. If it does not, the winner chooses another airline. If the airline only sells vouchers in another currency, the amount is converted at the rate on the day of purchase.',
      'The voucher’s validity period and terms of use are those of the airline. If the price of the flight is higher than the value of the voucher, the winner pays the difference. The prize cannot be transferred or exchanged for money.',
    ],
  },
  {
    title: 'Draw',
    body: [
      `The draw takes place on ${DRAW_EN}. It is carried out at random by computer among all valid entries. One winner and three runners-up are drawn.`,
      'If the published trip was cancelled on Jibly before the draw, the entry is no longer valid.',
    ],
  },
  {
    title: 'Checks and delivery of the prize',
    body: [
      'The winner is informed within 3 days of the draw, at the email address of their Jibly account. They have 7 days from that email to have their identity verified, send the plane ticket for the published trip and state the airline they have chosen. The ticket must therefore have been bought before the end of that period, even if departure is later.',
      'The ticket must be in their name and match the route and date of the published trip. A change of date or time decided by the airline is accepted on presentation of proof.',
      'If there is no answer within that period, or if the conditions of these rules are not met, the prize goes to the first runner-up, then to the next ones, under the same conditions.',
      'The voucher is sent by email within 14 days of the documents and the choice of airline being approved. The winner is never asked for a payment or a bank card number.',
    ],
  },
  {
    title: 'Fraud',
    body: [
      'An entry based on a made-up trip, false information, a fake document or several accounts is cancelled. If the prize has already been delivered, Jibly may ask for it to be returned or for its value to be repaid.',
    ],
  },
  {
    title: 'Personal data',
    body: [
      'Jibly, as data controller, uses the data from the account, the published trip and the entry to run the giveaway, carry out the draw and deliver the prize. This processing is necessary for the performance of these rules. Entering the giveaway does not mean agreeing to receive advertising.',
      'Entries are deleted six months after the prize is delivered. The winner’s documents are kept for as long as needed for the checks, the delivery of the prize and compliance with accounting obligations.',
      'The winner’s first name is published only with their consent, which is not a condition for receiving the prize.',
      'Anyone can ask to access, correct, delete or port their data, or to restrict its processing, at contact@jibly.io, and can complain to the data protection authority of their country (in France, the CNIL). Asking for your data to be deleted before the draw ends your entry.',
    ],
  },
  {
    title: 'Changes or cancellation',
    body: [
      'Jibly may postpone, change or cancel the giveaway in the event of force majeure or of fraud preventing it from running properly. Participants are informed on the giveaway page. A change cannot reduce the prize or withdraw an entry that is already valid.',
    ],
  },
  {
    title: 'Applicable law and complaints',
    body: [
      'These rules are governed by French law. Any complaint can be sent to contact@jibly.io. If no amicable agreement is reached, the dispute is brought before the competent courts under the rules that apply to consumers.',
    ],
  },
];
