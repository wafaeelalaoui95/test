import type { ItemCategory, Urgency, AvailableSpace } from '@/lib/types';
import type { Translations, Locale } from '@/lib/i18n/translations';
// Note: 'medicaments' category removed. See lib/types/index.ts for rationale.
// The i18n keys cat_medication and cat_medication_desc are kept in
// translations.ts for now (they don't bloat anything) — they'll be cleaned
// up in a later pass if we never re-introduce medication transport.
/**
 * Lowest compensation, in euros, a sender can offer or a traveler can ask for.
 *
 * Back to 10 now the live end-to-end tests are done — it was dropped to 5 so
 * those could be run with real money without spending much. This is the amount
 * the TRAVELER receives (the sender pays it plus the commission), and 5 € was
 * never worth detouring through an airport for. A floor that low also drags
 * the whole market down: it anchors what senders think a trip is worth.
 *
 * There is no matching database constraint (compensation_min only checks >= 0),
 * so this is the single place that decides it. Listings created while the floor
 * was 5 keep their price — this governs new input, not existing rows.
 */
export const MIN_COMPENSATION_EUR = 15;
// Raised from 10 on 2026-10-07, and this time for arithmetic rather than feel.
//
// Stripe Connect bills two different things: a fee on each charge, and a flat
// monthly fee for every connected account that was ACTIVE that month. The
// second one does not scale with the booking — a traveller who carries one
// parcel costs the same as one who carries ten — so on an occasional traveller
// it lands almost entirely on their single transaction.
//
// Working it through at a €2 monthly account fee and roughly 2.5% + €0.25 per
// charge, with the sender paying 1.15P + 0.50 and Jibly keeping 0.15P + 0.50:
//
//   price   1 trip/month   2 trips   4 trips
//   €5        -1.16         -0.16     +0.34
//   €10       -0.55         +0.45     +0.95
//   €15       +0.06         +1.06     +1.56
//   €20       +0.66         +1.66     +2.16
//
// One trip a month is the realistic case for someone flying home now and then,
// and €15 is where that stops losing money. The old €10 floor lost about 55
// cents on every such booking — quietly, and faster the better the marketplace
// did at attracting one-off travellers.
//
// If the fee assumptions above turn out wrong, this number moves. Confirm them
// against a real charge in the Stripe dashboard rather than a rate card.

/**
 * Highest compensation a sender can offer or a traveler can ask for.
 *
 * A ceiling is not really a price rule, it is a matching rule: above it the
 * listing sits unanswered, which costs the person who wrote it a week of
 * waiting and costs us a trip that never happened. Capping is kinder than
 * letting someone ask 200 € and hear nothing back.
 *
 * Like the floor, this governs NEW input only. Listings published while the
 * range was wider keep their price — nobody's published price is rewritten
 * behind their back.
 */
export const MAX_COMPENSATION_EUR = 80;

/**
 * Where advice changes tone, in euros. Named here rather than buried in the
 * forms so the three screens that show price guidance cannot drift apart, and
 * so these can be retuned from real matching data without hunting through JSX.
 *
 * The band is where trips actually get taken; HIGH is where answers dry up;
 * SENDER_LOW is where a parcel starts going unanswered. All three are advice,
 * never a block — a sender under the floor still publishes.
 */
export const TRAVELER_BAND_MIN_EUR = 15;
export const TRAVELER_BAND_MAX_EUR = 20;
export const TRAVELER_HIGH_EUR = 30;
export const SENDER_LOW_EUR = 15;

/**
 * Jibly's commission, in basis points (1 bp = 0.01%). 1500 = 15%.
 *
 * It lives HERE, imported by both sides of the money flow, because it used to
 * live in two places and the two halves drifted apart in meaning rather than
 * value. Checkout added 15% ON TOP of the traveler's price (5.00 → 5.75) while
 * the payout took 15% OFF the total charged (5.75 → 4.89), so the fee was
 * effectively applied twice and the traveler received less than the amount
 * they had been promised on their own listing.
 *
 * The rule, once: the traveler's price is what the traveler receives. The
 * sender pays that plus the commission. See priceBreakdown() for the forward
 * direction and splitAmount() for the inverse — they must stay inverses of
 * each other.
 */
export const PLATFORM_FEE_BPS = 1500;

/**
 * Flat part of the commission, in cents, added on top of the percentage.
 *
 * Stripe's own fee has a fixed component of roughly 25 cents per payment, and
 * a purely percentage commission has none — so on small parcels the flat cost
 * ate most of the margin. A 5 € parcel charged 5.75, of which Stripe took 0.44
 * and Jibly kept 0.31: the processor earned more than the marketplace.
 *
 * Matching the shape of the cost fixes that where it hurts and barely moves
 * anything else — a 50 € parcel's economics are unchanged. Every C2C
 * marketplace prices this way (Vinted, eBay, Etsy) for the same reason.
 *
 * Charged to the SENDER only. The traveler is the scarce side of this
 * marketplace — they have to actually be on the flight — and taxing the scarce
 * side while short of it is how you slow supply. It also protects the promise
 * that a traveler receives exactly what their listing says.
 */
export const PLATFORM_FEE_FIXED_CENTS = 50;

/**
 * The commission never goes below this, in cents.
 *
 * At the 15 € floor, 15% + 0.50 came to 2.75 and the sender paid 17.75. The
 * minimum lifts the small parcels (traveller price under ~16.67 €) to a 3 €
 * fee — 15 € becomes 18.00 — and changes nothing above that. The traveller
 * still receives exactly their listed price: only Jibly's share moves.
 *
 * Bookings created before PLATFORM_FEE_MIN_SINCE were charged without it, and
 * are split without it too: read with the minimum, a 17.75 booking would pay
 * its traveller 14.75 instead of the 15 they were promised.
 */
export const PLATFORM_FEE_MIN_CENTS = 300;
export const PLATFORM_FEE_MIN_SINCE = '2026-12-21T07:30:00Z';

/**
 * How long a sender has to confirm or contest, once a delivery has been proved.
 *
 * A traveller is paid when the recipient confirms with the delivery code. If
 * nobody ever confirms, the money sat captured forever: the sender had already
 * paid, the traveller had already flown, and a sender who simply stopped
 * replying — or lost the code, or was on holiday — left the traveller unpaid
 * with nothing that would ever change that. Worse, the old copy told senders
 * outright that the code was what released the payment, which is a lever
 * pointed at someone who did the work.
 *
 * So a proved delivery completes on its own after this many days unless the
 * sender contests it. The clock starts at the proof upload, not at the flight:
 * the traveller has to have shown something before anything can run down.
 *
 * Changing this number changes what both emails promise. It is read by
 * /api/cron/auto-release, by the email that starts the clock, and by the card
 * that counts it down — there is one of it for that reason.
 */
export const AUTO_RELEASE_DAYS = 3;

/**
 * How long money may sit captured and untransferred before somebody is told.
 *
 * Capture happens when the traveller accepts, so between then and delivery the
 * sender's money is in the Jibly balance by design — that is the arrangement,
 * and most of it clears in two to six weeks. What this guards is the tail: a
 * traveller who never finishes Connect onboarding, a parcel nobody ever
 * confirms and nobody ever proves, and — since the payout guard was added — a
 * booking with a dispute no operator has settled. All three hold money
 * indefinitely and none of them raises its hand.
 *
 * Stripe's support channel cited 90 days when asked about holding limits, but
 * the passage they quoted is about Stripe holding a platform's funds in
 * reserve, not a cap on the interval between charge and transfer. Treat that
 * number as unconfirmed. 60 leaves a month of room under it either way, which
 * is the point of a warning rather than a deadline.
 */
export const STALE_HOLD_DAYS = 60;

/**
 * The most a sender may declare an item to be worth, in euros.
 *
 * Not a new rule so much as a number for an old one: the prohibited-items list
 * already excludes jewellery and luxury goods "above €500", and nothing ever
 * measured against it. Reusing that figure keeps one threshold rather than two
 * that will eventually disagree — and the Marketplace Terms now state it, so a
 * change here is a change to a published term, not a tuning knob.
 *
 * A declared value buys nothing on its own: §9.iv and §19.v are explicit that
 * it is for eligibility, risk and dispute handling, and is not insurance.
 */
export const MAX_DECLARED_VALUE_EUR = 500;

/**
 * What a sender may say their parcel weighs, in kilograms.
 *
 * The same three the traveller chooses between, so that for the first time the
 * two sides of this marketplace describe a parcel in the same units. A sender
 * previously stated nothing at all — not a weight, not a size — which made
 * matching a parcel to a capacity impossible and left the Terms requiring
 * information the product never asked for.
 *
 * 1.5 kg is the ceiling because it is the largest capacity any traveller can
 * offer. Anything heavier is a parcel no one on the platform can carry.
 */
export const PARCEL_SIZES: {
  value: AvailableSpace;
  maxKg: number;
  labelKey: keyof Translations;
  sizeKey: keyof Translations;
  icon: string;
}[] = [
  { value: 'enveloppe', maxKg: 0.2, labelKey: 'space_envelope', sizeKey: 'space_envelope_size', icon: '✉️' },
  { value: 'pochette', maxKg: 0.5, labelKey: 'space_pouch', sizeKey: 'space_pouch_size', icon: '👝' },
  { value: 'petit_sac', maxKg: 1.5, labelKey: 'space_bag', sizeKey: 'space_bag_size', icon: '📦' },
];

export const MAX_PARCEL_WEIGHT_KG = 1.5;

export const ITEM_CATEGORIES: {
  value: ItemCategory;
  labelKey: keyof Translations;
  descKey: keyof Translations;
  icon: string;
}[] = [
  { value: 'documents', labelKey: 'cat_documents', descKey: 'cat_documents_desc', icon: '📄' },
  { value: 'cles', labelKey: 'cat_keys', descKey: 'cat_keys_desc', icon: '🔑' },
  { value: 'vetements', labelKey: 'cat_clothes', descKey: 'cat_clothes_desc', icon: '👕' },
  { value: 'electronique', labelKey: 'cat_electronics', descKey: 'cat_electronics_desc', icon: '🔌' },
  { value: 'petits_objets', labelKey: 'cat_small', descKey: 'cat_small_desc', icon: '🎁' },
  { value: 'otc', labelKey: 'cat_otc', descKey: 'cat_otc_desc', icon: '💊' },
];

/**
 * Bilingual inline rather than translation keys, unlike ITEM_CATEGORIES.
 *
 * These are eight short nouns rendered in exactly one place, and keeping them
 * as a pair of lists means a language can never end up half-translated: adding
 * an item forces both. They were French-only, so an English sender read
 * "Espèces · Médicaments sur ordonnance" — a list of what will get them stopped
 * at customs, in a language they might not read.
 */
export const FORBIDDEN_CATEGORIES: Record<Locale, string[]> = {
  fr: [
    'Espèces',
    'Médicaments sur ordonnance',
    'Drogues et stupéfiants',
    'Armes',
    'Contrefaçons',
    'Bijoux de grande valeur',
    'Produits dangereux',
    'Alcool, tabac et produits réglementés',
  ],
  en: [
    'Cash',
    'Prescription medication',
    'Drugs and narcotics',
    'Weapons',
    'Counterfeit goods',
    'High-value jewellery',
    'Hazardous goods',
    'Alcohol, tobacco and regulated products',
  ],
  es: [
    'Dinero en efectivo',
    'Medicamentos con receta',
    'Drogas y estupefacientes',
    'Armas',
    'Falsificaciones',
    'Joyas de gran valor',
    'Productos peligrosos',
    'Alcohol, tabaco y productos regulados',
  ],
  de: [
    'Bargeld',
    'Verschreibungspflichtige Medikamente',
    'Drogen und Betäubungsmittel',
    'Waffen',
    'Fälschungen',
    'Wertvoller Schmuck',
    'Gefährliche Güter',
    'Alkohol, Tabak und regulierte Produkte',
  ],
  nl: [
    'Contant geld',
    'Geneesmiddelen op voorschrift',
    'Drugs en verdovende middelen',
    'Wapens',
    'Namaakproducten',
    'Waardevolle sieraden',
    'Gevaarlijke stoffen',
    'Alcohol, tabak en gereguleerde producten',
  ],
  it: [
    'Denaro contante',
    'Farmaci con obbligo di prescrizione',
    'Droghe e stupefacenti',
    'Armi',
    'Contraffazioni',
    'Gioielli di grande valore',
    'Prodotti pericolosi',
    'Alcol, tabacco e prodotti regolamentati',
  ],
  pt: [
    'Dinheiro em numerário',
    'Medicamentos sujeitos a receita médica',
    'Drogas e estupefacientes',
    'Armas',
    'Contrafações',
    'Joias de grande valor',
    'Produtos perigosos',
    'Álcool, tabaco e produtos regulamentados',
  ],
  ar: [
    'النقود',
    'الأدوية التي تُصرف بوصفة طبية',
    'المخدرات والمواد المخدّرة',
    'الأسلحة',
    'المنتجات المقلّدة',
    'المجوهرات الثمينة',
    'المواد الخطرة',
    'الكحول والتبغ والمنتجات الخاضعة للتنظيم',
  ],
};
export const URGENCY_LEVELS: {
  value: Urgency;
  labelKey: keyof Translations;
  hintKey: keyof Translations;
}[] = [
  { value: 'standard', labelKey: 'urgency_standard', hintKey: 'urgency_standard_hint' },
  { value: 'rapide', labelKey: 'urgency_fast', hintKey: 'urgency_fast_hint' },
  { value: 'urgent', labelKey: 'urgency_urgent', hintKey: 'urgency_urgent_hint' },
];

export const SPACE_OPTIONS: {
  value: AvailableSpace;
  labelKey: keyof Translations;
  sizeKey: keyof Translations;
  icon: string;
}[] = [
  { value: 'enveloppe', labelKey: 'space_envelope', sizeKey: 'space_envelope_size', icon: '✉️' },
  { value: 'pochette', labelKey: 'space_pouch', sizeKey: 'space_pouch_size', icon: '👝' },
  { value: 'petit_sac', labelKey: 'space_bag', sizeKey: 'space_bag_size', icon: '📦' },
];

// Demo data — travelers (international)
// Note: travelers only set minimum compensation; no max.
export const DEMO_TRAVELERS = [
  {
    id: 't1',
    name: 'Yasmine B.',
    avatar: 'YB',
    avatar_color: 'lavender',
    departure_country: 'France',
    departure_flag: '🇫🇷',
    departure_city: 'Paris',
    arrival_country: 'Maroc',
    arrival_flag: '🇲🇦',
    arrival_city: 'Casablanca',
    travel_date: '2026-06-04',
    flight_time: '14:30',
    available_space: 'enveloppe' as AvailableSpace,
    compensation_min: 15,
    verification_level: 'id_verified' as const,
    rating: 4.9,
    trips_completed: 12,
    bio: 'Étudiante, je rentre voir ma famille chaque mois.',
  },
  {
    id: 't2',
    name: 'Mehdi A.',
    avatar: 'MA',
    avatar_color: 'butter',
    departure_country: 'Belgique',
    departure_flag: '🇧🇪',
    departure_city: 'Bruxelles',
    arrival_country: 'Maroc',
    arrival_flag: '🇲🇦',
    arrival_city: 'Rabat',
    travel_date: '2026-06-02',
    flight_time: '09:15',
    available_space: 'pochette' as AvailableSpace,
    compensation_min: 20,
    verification_level: 'trusted' as const,
    rating: 5.0,
    trips_completed: 27,
    bio: 'Consultant, trajets réguliers.',
  },
  {
    id: 't3',
    name: 'Sophie L.',
    avatar: 'SL',
    avatar_color: 'mint',
    departure_country: 'France',
    departure_flag: '🇫🇷',
    departure_city: 'Marseille',
    arrival_country: 'Maroc',
    arrival_flag: '🇲🇦',
    arrival_city: 'Marrakech',
    travel_date: '2026-06-07',
    flight_time: '18:45',
    available_space: 'petit_sac' as AvailableSpace,
    compensation_min: 25,
    verification_level: 'id_verified' as const,
    rating: 4.8,
    trips_completed: 8,
    bio: 'Architecte, projet de rénovation.',
  },
  {
    id: 't4',
    name: 'Karim T.',
    avatar: 'KT',
    avatar_color: 'sky',
    departure_country: 'Espagne',
    departure_flag: '🇪🇸',
    departure_city: 'Madrid',
    arrival_country: 'Maroc',
    arrival_flag: '🇲🇦',
    arrival_city: 'Tanger',
    travel_date: '2026-06-09',
    flight_time: '07:00',
    available_space: 'enveloppe' as AvailableSpace,
    compensation_min: 15,
    verification_level: 'email' as const,
    rating: 4.7,
    trips_completed: 4,
    bio: 'Photographe, déplacements pro.',
  },
  {
    id: 't5',
    name: 'Amélie R.',
    avatar: 'AR',
    avatar_color: 'blush',
    departure_country: 'Canada',
    departure_flag: '🇨🇦',
    departure_city: 'Montréal',
    arrival_country: 'France',
    arrival_flag: '🇫🇷',
    arrival_city: 'Paris',
    travel_date: '2026-06-12',
    flight_time: '22:00',
    available_space: 'pochette' as AvailableSpace,
    compensation_min: 30,
    verification_level: 'trusted' as const,
    rating: 4.95,
    trips_completed: 19,
    bio: 'Doctorante, allers-retours fréquents.',
  },
  {
    id: 't6',
    name: 'Hamza K.',
    avatar: 'HK',
    avatar_color: 'lavender',
    departure_country: 'Pays-Bas',
    departure_flag: '🇳🇱',
    departure_city: 'Amsterdam',
    arrival_country: 'Maroc',
    arrival_flag: '🇲🇦',
    arrival_city: 'Casablanca',
    travel_date: '2026-06-14',
    flight_time: '11:30',
    available_space: 'petit_sac' as AvailableSpace,
    compensation_min: 25,
    verification_level: 'id_verified' as const,
    rating: 4.85,
    trips_completed: 11,
    bio: 'Designer, je rentre voir mes parents.',
  },
];

