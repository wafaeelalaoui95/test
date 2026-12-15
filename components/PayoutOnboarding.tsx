'use client';

import { useState, useEffect } from 'react';
import { Elements, IbanElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Loader2, Check, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getStripeClient } from '@/lib/stripe/client';
import { useI18n } from '@/lib/i18n/context';
import type { Locale } from '@/lib/i18n/translations';
import { useAuth } from '@/lib/supabase/auth-provider';
import { findCountryByName } from '@/lib/countries';
import { payoutCountryOptions } from '@/lib/stripe/payout-countries';
import { GLOBAL_PAYOUTS_ON, isGlobalCountry } from '@/lib/stripe/global-countries';
import { GLOBAL_PAYOUT_COPY } from '@/lib/i18n/global-payout-copy';
import { GlobalPayoutForm } from '@/components/GlobalPayoutForm';

// =============================================================================
// PayoutOnboarding — collecting payout details on Jibly's pages, not Stripe's
// =============================================================================
// Stripe's hosted form opens on a "Business details" step for people who have
// no business, and no setting removes it — Stripe confirmed the step is shown
// regardless of collection_options. So we ask for what Stripe actually
// requires, in our own words: a name, a date of birth, an address, a bank
// account. Nothing about industries or websites.
//
// WHAT WE NEVER TOUCH. The bank number is tokenised by Stripe.js and reaches
// our server only as a single-use btok_. Identity documents aren't collected
// here at all — a traveler Stripe wants one from is handed the hosted form
// instead (see `unsupported` below). The line is drawn where holding the data
// would make us responsible for it.
//
// Copy lives here rather than in lib/i18n/translations.ts because this flow is
// self-contained and new; fold it in there once it has settled.

const COPY = {
  fr: {
    country: 'Dans quel pays est ton compte bancaire ?',
    countryHint: 'Définitif. Stripe ne permet pas de le changer ensuite.',
    countryPlaceholder: 'Choisis un pays',
    start: 'Commencer',
    who: 'Qui es-tu ?',
    whoSub: 'Tel que ces informations apparaissent sur ton compte bancaire.',
    firstName: 'Prénom',
    lastName: 'Nom',
    dob: 'Date de naissance',
    day: 'Jour',
    month: 'Mois',
    year: 'Année',
    address: 'Adresse',
    line1: 'Rue et numéro',
    line2: 'Complément (facultatif)',
    city: 'Ville',
    postalCode: 'Code postal',
    bank: 'Où t’envoyer ton argent',
    bankSub: 'Ton numéro de compte va directement chez Stripe. Jibly ne le voit jamais.',
    holder: 'Nom du titulaire du compte',
    sortCode: 'Sort code',
    accountNumber: 'Numéro de compte',
    review: 'Dernière étape',
    reviewSub: 'Vérifie, puis accepte les conditions de Stripe pour être payé.',
    accept: 'J’accepte',
    acceptBody:
      'En continuant, tu acceptes le contrat de compte connecté de Stripe.',
    agreementLink: 'Lire le contrat',
    finish: 'Terminer',
    next: 'Continuer',
    back: 'Retour',
    done: 'C’est fait',
    doneSub: 'Tes paiements sont configurés. Tu seras payé après chaque livraison confirmée.',
    pending: 'Stripe vérifie tes informations. Ça prend en général quelques minutes.',
    fallbackTitle: 'Une vérification supplémentaire est nécessaire',
    fallbackBody:
      'Stripe a besoin d’un document que nous ne collectons pas ici. Tu vas être redirigé vers leur page sécurisée pour cette étape.',
    fallbackCta: 'Continuer sur Stripe',
    error: 'Une erreur est survenue. Réessaie.',
    incomplete_iban: 'Cet IBAN est incomplet.',
    invalid_iban: 'Cet IBAN n’est pas valide.',
    invalid_iban_country_code: 'Cet IBAN n’est pas dans une zone acceptée.',
    invalid_bank_account_iban: 'Ta banque a refusé cet IBAN.',
    bank_already_used:
      'Ce compte bancaire est déjà utilisé par un autre voyageur. Chacun doit recevoir ses paiements sur son propre compte.',
    account_number_invalid: 'Ce numéro de compte n’est pas valide.',
    routing_number_invalid: 'Ce sort code n’est pas valide.',
    invalid_dob: 'Cette date de naissance n’est pas valide.',
  },
  en: {
    country: 'Which country is your bank account in?',
    countryHint: 'Permanent. Stripe does not allow changing it later.',
    countryPlaceholder: 'Choose a country',
    start: 'Get started',
    who: 'Who are you?',
    whoSub: 'As these details appear on your bank account.',
    firstName: 'First name',
    lastName: 'Last name',
    dob: 'Date of birth',
    day: 'Day',
    month: 'Month',
    year: 'Year',
    address: 'Address',
    line1: 'Street address',
    line2: 'Apartment, suite (optional)',
    city: 'City',
    postalCode: 'Postcode',
    bank: 'Where to send your money',
    bankSub: 'Your account number goes straight to Stripe. Jibly never sees it.',
    holder: 'Account holder name',
    sortCode: 'Sort code',
    accountNumber: 'Account number',
    review: 'Last step',
    reviewSub: 'Check this over, then accept Stripe’s terms to get paid.',
    accept: 'I agree',
    acceptBody:
      'By continuing, you agree to the Stripe Connected Account Agreement.',
    agreementLink: 'Read the agreement',
    finish: 'Finish',
    next: 'Continue',
    back: 'Back',
    done: 'All set',
    doneSub: 'Your payouts are set up. You’ll be paid after each confirmed delivery.',
    pending: 'Stripe is checking your details. This usually takes a few minutes.',
    fallbackTitle: 'One more check is needed',
    fallbackBody:
      'Stripe needs a document we don’t collect here. You’ll be sent to their secure page for that step.',
    fallbackCta: 'Continue on Stripe',
    error: 'Something went wrong. Please try again.',
    incomplete_iban: 'This IBAN is incomplete.',
    invalid_iban: 'This IBAN isn’t valid.',
    invalid_iban_country_code: 'This IBAN isn’t from a supported country.',
    invalid_bank_account_iban: 'Your bank rejected this IBAN.',
    bank_already_used:
      'This bank account is already used by another traveller. Everyone must be paid into their own account.',
    account_number_invalid: 'This account number isn’t valid.',
    routing_number_invalid: 'This sort code isn’t valid.',
    invalid_dob: 'This date of birth isn’t valid.',
  },
  es: {
    country: '¿En qué país está tu cuenta bancaria?',
    countryHint: 'Definitivo. Stripe no permite cambiarlo después.',
    countryPlaceholder: 'Elige un país',
    start: 'Empezar',
    who: '¿Quién eres?',
    whoSub: 'Tal como aparecen estos datos en tu cuenta bancaria.',
    firstName: 'Nombre',
    lastName: 'Apellidos',
    dob: 'Fecha de nacimiento',
    day: 'Día',
    month: 'Mes',
    year: 'Año',
    address: 'Dirección',
    line1: 'Calle y número',
    line2: 'Información adicional (opcional)',
    city: 'Ciudad',
    postalCode: 'Código postal',
    bank: 'Dónde enviarte tu dinero',
    bankSub: 'Tu número de cuenta va directamente a Stripe. Jibly nunca lo ve.',
    holder: 'Nombre del titular de la cuenta',
    sortCode: 'Sort code',
    accountNumber: 'Número de cuenta',
    review: 'Último paso',
    reviewSub: 'Revisa los datos y acepta las condiciones de Stripe para cobrar.',
    accept: 'Acepto',
    acceptBody:
      'Al continuar, aceptas el Acuerdo de cuenta conectada de Stripe.',
    agreementLink: 'Leer el acuerdo',
    finish: 'Terminar',
    next: 'Continuar',
    back: 'Volver',
    done: 'Listo',
    doneSub: 'Tus cobros están configurados. Recibirás el pago después de cada entrega confirmada.',
    pending: 'Stripe está verificando tus datos. Suele tardar unos minutos.',
    fallbackTitle: 'Se necesita una verificación adicional',
    fallbackBody:
      'Stripe necesita un documento que no recogemos aquí. Te llevaremos a su página segura para este paso.',
    fallbackCta: 'Continuar en Stripe',
    error: 'Se ha producido un error. Inténtalo de nuevo.',
    incomplete_iban: 'Este IBAN está incompleto.',
    invalid_iban: 'Este IBAN no es válido.',
    invalid_iban_country_code: 'Este IBAN no pertenece a una zona aceptada.',
    invalid_bank_account_iban: 'Tu banco ha rechazado este IBAN.',
    bank_already_used:
      'Esta cuenta bancaria ya la usa otra persona que viaja con Jibly. Cada persona debe recibir sus pagos en su propia cuenta.',
    account_number_invalid: 'Este número de cuenta no es válido.',
    routing_number_invalid: 'Este sort code no es válido.',
    invalid_dob: 'Esta fecha de nacimiento no es válida.',
  },
  de: {
    country: 'In welchem Land ist dein Bankkonto?',
    countryHint: 'Endgültig. Stripe erlaubt keine spätere Änderung.',
    countryPlaceholder: 'Wähle ein Land',
    start: 'Los geht’s',
    who: 'Wer bist du?',
    whoSub: 'So, wie diese Angaben auf deinem Bankkonto stehen.',
    firstName: 'Vorname',
    lastName: 'Nachname',
    dob: 'Geburtsdatum',
    day: 'Tag',
    month: 'Monat',
    year: 'Jahr',
    address: 'Adresse',
    line1: 'Straße und Hausnummer',
    line2: 'Adresszusatz (optional)',
    city: 'Stadt',
    postalCode: 'Postleitzahl',
    bank: 'Wohin wir dein Geld senden',
    bankSub: 'Deine Kontonummer geht direkt an Stripe. Jibly sieht sie nie.',
    holder: 'Name des Kontoinhabers / der Kontoinhaberin',
    sortCode: 'Sort code',
    accountNumber: 'Kontonummer',
    review: 'Letzter Schritt',
    reviewSub: 'Prüfe alles und akzeptiere dann die Bedingungen von Stripe, um bezahlt zu werden.',
    accept: 'Ich stimme zu',
    acceptBody:
      'Wenn du fortfährst, stimmst du der Vereinbarung für verbundene Stripe-Konten zu.',
    agreementLink: 'Vereinbarung lesen',
    finish: 'Abschließen',
    next: 'Weiter',
    back: 'Zurück',
    done: 'Erledigt',
    doneSub: 'Deine Auszahlungen sind eingerichtet. Du wirst nach jeder bestätigten Zustellung bezahlt.',
    pending: 'Stripe prüft deine Angaben. Das dauert meist nur ein paar Minuten.',
    fallbackTitle: 'Eine zusätzliche Prüfung ist nötig',
    fallbackBody:
      'Stripe benötigt ein Dokument, das wir hier nicht erfassen. Du wirst für diesen Schritt auf die sichere Seite von Stripe weitergeleitet.',
    fallbackCta: 'Weiter bei Stripe',
    error: 'Etwas ist schiefgelaufen. Versuch es noch einmal.',
    incomplete_iban: 'Diese IBAN ist unvollständig.',
    invalid_iban: 'Diese IBAN ist ungültig.',
    invalid_iban_country_code: 'Diese IBAN stammt nicht aus einem unterstützten Land.',
    invalid_bank_account_iban: 'Deine Bank hat diese IBAN abgelehnt.',
    bank_already_used:
      'Dieses Bankkonto wird bereits von einer anderen reisenden Person verwendet. Alle müssen ihre Zahlungen auf ein eigenes Konto erhalten.',
    account_number_invalid: 'Diese Kontonummer ist ungültig.',
    routing_number_invalid: 'Dieser Sort code ist ungültig.',
    invalid_dob: 'Dieses Geburtsdatum ist ungültig.',
  },
  nl: {
    country: 'In welk land staat je bankrekening?',
    countryHint: 'Definitief. Stripe staat niet toe dit later te wijzigen.',
    countryPlaceholder: 'Kies een land',
    start: 'Beginnen',
    who: 'Wie ben je?',
    whoSub: 'Zoals deze gegevens op je bankrekening staan.',
    firstName: 'Voornaam',
    lastName: 'Achternaam',
    dob: 'Geboortedatum',
    day: 'Dag',
    month: 'Maand',
    year: 'Jaar',
    address: 'Adres',
    line1: 'Straat en huisnummer',
    line2: 'Toevoeging (optioneel)',
    city: 'Plaats',
    postalCode: 'Postcode',
    bank: 'Waar we je geld naartoe sturen',
    bankSub: 'Je rekeningnummer gaat rechtstreeks naar Stripe. Jibly ziet het nooit.',
    holder: 'Naam van de rekeninghouder',
    sortCode: 'Sort code',
    accountNumber: 'Rekeningnummer',
    review: 'Laatste stap',
    reviewSub: 'Controleer alles en accepteer daarna de voorwaarden van Stripe om betaald te worden.',
    accept: 'Ik ga akkoord',
    acceptBody:
      'Door verder te gaan, ga je akkoord met de Stripe-overeenkomst voor gekoppelde accounts.',
    agreementLink: 'Overeenkomst lezen',
    finish: 'Afronden',
    next: 'Doorgaan',
    back: 'Terug',
    done: 'Klaar',
    doneSub: 'Je uitbetalingen zijn ingesteld. Je wordt betaald na elke bevestigde levering.',
    pending: 'Stripe controleert je gegevens. Dat duurt meestal een paar minuten.',
    fallbackTitle: 'Er is een extra controle nodig',
    fallbackBody:
      'Stripe heeft een document nodig dat wij hier niet verzamelen. Je wordt voor deze stap doorgestuurd naar hun beveiligde pagina.',
    fallbackCta: 'Doorgaan bij Stripe',
    error: 'Er is iets misgegaan. Probeer het opnieuw.',
    incomplete_iban: 'Deze IBAN is onvolledig.',
    invalid_iban: 'Deze IBAN is niet geldig.',
    invalid_iban_country_code: 'Deze IBAN komt niet uit een ondersteund land.',
    invalid_bank_account_iban: 'Je bank heeft deze IBAN geweigerd.',
    bank_already_used:
      'Deze bankrekening wordt al gebruikt door een andere reiziger. Iedereen moet op een eigen rekening worden betaald.',
    account_number_invalid: 'Dit rekeningnummer is niet geldig.',
    routing_number_invalid: 'Deze sort code is niet geldig.',
    invalid_dob: 'Deze geboortedatum is niet geldig.',
  },
  it: {
    country: 'In quale paese si trova il tuo conto bancario?',
    countryHint: 'Definitivo. Stripe non consente di cambiarlo in seguito.',
    countryPlaceholder: 'Scegli un paese',
    start: 'Inizia',
    who: 'Chi sei?',
    whoSub: 'Come compaiono questi dati sul tuo conto bancario.',
    firstName: 'Nome',
    lastName: 'Cognome',
    dob: 'Data di nascita',
    day: 'Giorno',
    month: 'Mese',
    year: 'Anno',
    address: 'Indirizzo',
    line1: 'Via e numero civico',
    line2: 'Informazioni aggiuntive (facoltativo)',
    city: 'Città',
    postalCode: 'CAP',
    bank: 'Dove inviarti i tuoi soldi',
    bankSub: 'Il tuo numero di conto va direttamente a Stripe. Jibly non lo vede mai.',
    holder: 'Nome dell’intestatario del conto',
    sortCode: 'Sort code',
    accountNumber: 'Numero di conto',
    review: 'Ultimo passaggio',
    reviewSub: 'Controlla, poi accetta le condizioni di Stripe per ricevere i pagamenti.',
    accept: 'Accetto',
    acceptBody:
      'Continuando, accetti il Contratto per gli account connessi di Stripe.',
    agreementLink: 'Leggi il contratto',
    finish: 'Termina',
    next: 'Continua',
    back: 'Indietro',
    done: 'Fatto',
    doneSub: 'I tuoi pagamenti sono configurati. Riceverai il pagamento dopo ogni consegna confermata.',
    pending: 'Stripe sta verificando i tuoi dati. Di solito ci vogliono pochi minuti.',
    fallbackTitle: 'È necessaria una verifica aggiuntiva',
    fallbackBody:
      'Stripe ha bisogno di un documento che qui non raccogliamo. Verrai reindirizzato alla loro pagina sicura per questo passaggio.',
    fallbackCta: 'Continua su Stripe',
    error: 'Si è verificato un errore. Riprova.',
    incomplete_iban: 'Questo IBAN è incompleto.',
    invalid_iban: 'Questo IBAN non è valido.',
    invalid_iban_country_code: 'Questo IBAN non appartiene a una zona accettata.',
    invalid_bank_account_iban: 'La tua banca ha rifiutato questo IBAN.',
    bank_already_used:
      'Questo conto bancario è già usato da un’altra persona che viaggia con Jibly. Ognuno deve ricevere i pagamenti sul proprio conto.',
    account_number_invalid: 'Questo numero di conto non è valido.',
    routing_number_invalid: 'Questo sort code non è valido.',
    invalid_dob: 'Questa data di nascita non è valida.',
  },
  pt: {
    country: 'Em que país está a tua conta bancária?',
    countryHint: 'Definitivo. O Stripe não permite alterá-lo depois.',
    countryPlaceholder: 'Escolhe um país',
    start: 'Começar',
    who: 'Quem és?',
    whoSub: 'Tal como estes dados aparecem na tua conta bancária.',
    firstName: 'Nome próprio',
    lastName: 'Apelido',
    dob: 'Data de nascimento',
    day: 'Dia',
    month: 'Mês',
    year: 'Ano',
    address: 'Morada',
    line1: 'Rua e número',
    line2: 'Complemento (opcional)',
    city: 'Localidade',
    postalCode: 'Código postal',
    bank: 'Para onde enviar o teu dinheiro',
    bankSub: 'O teu número de conta vai diretamente para o Stripe. A Jibly nunca o vê.',
    holder: 'Nome do titular da conta',
    sortCode: 'Sort code',
    accountNumber: 'Número de conta',
    review: 'Último passo',
    reviewSub: 'Verifica e depois aceita as condições do Stripe para receberes os pagamentos.',
    accept: 'Aceito',
    acceptBody:
      'Ao continuar, aceitas o Contrato de conta conectada do Stripe.',
    agreementLink: 'Ler o contrato',
    finish: 'Concluir',
    next: 'Continuar',
    back: 'Voltar',
    done: 'Está feito',
    doneSub: 'Os teus pagamentos estão configurados. Recebes o pagamento após cada entrega confirmada.',
    pending: 'O Stripe está a verificar os teus dados. Normalmente demora poucos minutos.',
    fallbackTitle: 'É necessária uma verificação adicional',
    fallbackBody:
      'O Stripe precisa de um documento que não recolhemos aqui. Vais ser redirecionado para a página segura deles para este passo.',
    fallbackCta: 'Continuar no Stripe',
    error: 'Ocorreu um erro. Tenta novamente.',
    incomplete_iban: 'Este IBAN está incompleto.',
    invalid_iban: 'Este IBAN não é válido.',
    invalid_iban_country_code: 'Este IBAN não pertence a uma zona aceite.',
    invalid_bank_account_iban: 'O teu banco recusou este IBAN.',
    bank_already_used:
      'Esta conta bancária já é usada por outra pessoa que viaja com a Jibly. Cada pessoa tem de receber os pagamentos na sua própria conta.',
    account_number_invalid: 'Este número de conta não é válido.',
    routing_number_invalid: 'Este sort code não é válido.',
    invalid_dob: 'Esta data de nascimento não é válida.',
  },
  ar: {
    country: 'في أي بلد يوجد حسابك البنكي؟',
    countryHint: 'نهائي. لا يسمح Stripe بتغييره لاحقًا.',
    countryPlaceholder: 'اختر بلدًا',
    start: 'ابدأ',
    who: 'من أنت؟',
    whoSub: 'كما تظهر هذه المعلومات في حسابك البنكي.',
    firstName: 'الاسم الشخصي',
    lastName: 'الاسم العائلي',
    dob: 'تاريخ الازدياد',
    day: 'اليوم',
    month: 'الشهر',
    year: 'السنة',
    address: 'العنوان',
    line1: 'الشارع والرقم',
    line2: 'معلومات إضافية (اختياري)',
    city: 'المدينة',
    postalCode: 'الرمز البريدي',
    bank: 'أين نرسل أموالك',
    bankSub: 'يذهب رقم حسابك مباشرة إلى Stripe. لا يراه Jibly أبدًا.',
    holder: 'اسم صاحب/ة الحساب',
    sortCode: 'Sort code',
    accountNumber: 'رقم الحساب',
    review: 'الخطوة الأخيرة',
    reviewSub: 'تحقّق من المعلومات، ثم وافق على شروط Stripe لتتلقّى أموالك.',
    accept: 'أوافق',
    acceptBody:
      'بالمتابعة، فإنك توافق على اتفاقية الحساب المرتبط الخاصة بـ Stripe.',
    agreementLink: 'قراءة الاتفاقية',
    finish: 'إنهاء',
    next: 'متابعة',
    back: 'رجوع',
    done: 'تم بنجاح',
    doneSub: 'تم إعداد مدفوعاتك. ستتلقّى أموالك بعد كل تسليم مؤكَّد.',
    pending: 'يتحقق Stripe من معلوماتك. يستغرق ذلك عادةً بضع دقائق.',
    fallbackTitle: 'يلزم تحقّق إضافي',
    fallbackBody:
      'يحتاج Stripe إلى وثيقة لا نجمعها هنا. سيتم توجيهك إلى صفحتهم الآمنة لإتمام هذه الخطوة.',
    fallbackCta: 'المتابعة على Stripe',
    error: 'حدث خطأ. حاول مرة أخرى.',
    incomplete_iban: 'رقم IBAN هذا غير مكتمل.',
    invalid_iban: 'رقم IBAN هذا غير صالح.',
    invalid_iban_country_code: 'رقم IBAN هذا ليس من منطقة مقبولة.',
    invalid_bank_account_iban: 'رفض بنكك رقم IBAN هذا.',
    bank_already_used:
      'هذا الحساب البنكي مستخدم بالفعل من طرف مسافر/ة آخر. يجب أن يتلقى كل شخص مدفوعاته في حسابه الخاص.',
    account_number_invalid: 'رقم الحساب هذا غير صالح.',
    routing_number_invalid: 'رقم Sort code هذا غير صالح.',
    invalid_dob: 'تاريخ الازدياد هذا غير صالح.',
  },
};
// Every locale must carry every key the French copy has.
COPY satisfies Record<Locale, typeof COPY.fr>;

/** SEPA countries take an IBAN; GB and Gibraltar take sort code + number. */
function usesIban(country: string): boolean {
  return !['GB', 'GI'].includes(country.toUpperCase());
}

type Step =
  | 'resuming'
  | 'country'
  | 'identity'
  | 'bank'
  | 'terms'
  // Bank outside Europe: one screen of its own, then done.
  | 'global'
  | 'done'
  | 'fallback';

/** Where does this traveler actually stand? Anything already satisfied is a
 *  step they must not be made to repeat — leaving the page mid-form and coming
 *  back to the very first question is how people give up. */
function stepFromStatus(d: any): Step {
  if (!d?.accountId) return 'country';

  // The status route could not read Stripe, so every field below it is stale
  // cache or an empty default — and an empty requirementsDue falls through to
  // 'done' at the bottom of this function. That is how a traveler ended up
  // being told "C'est fait" by a screen that had just failed to reach Stripe,
  // with no way to start over and a delivered parcel unpaid.
  //
  // accountMissing is the recoverable case: the stored account doesn't exist
  // for our key, and asking for the country again is exactly what clears it
  // and creates a real one. Any other error is not something this screen can
  // resolve, but restarting is still safer than claiming success.
  if (d.stripeError) return 'country';

  if (d.payoutsEnabled) return 'done';
  if (d.canSelfServe === false) return 'fallback';
  const due: string[] = d.requirementsDue ?? [];
  if (due.some((r) => r.startsWith('individual.'))) return 'identity';
  if (due.includes('external_account')) return 'bank';
  if (due.some((r) => r.startsWith('tos_acceptance'))) return 'terms';
  return 'done';
}

const DRAFT_KEY = 'jibly.payout.draft';

export function PayoutOnboarding({
  onDone,
  bankOnly,
}: {
  onDone?: () => void;
  /** Skip straight to the bank step — for changing bank later, not onboarding. */
  bankOnly?: boolean;
}) {
  return (
    <Elements stripe={getStripeClient()}>
      <Flow onDone={onDone} bankOnly={bankOnly} />
    </Elements>
  );
}

function Flow({
  onDone,
  bankOnly: bankOnlyProp,
}: {
  onDone?: () => void;
  bankOnly?: boolean;
}) {
  const { locale } = useI18n();
  const { profile } = useAuth();
  const c = COPY[locale];
  const stripe = useStripe();
  const elements = useElements();

  const options = payoutCountryOptions(locale);
  const prefill = profile?.country
    ? findCountryByName(profile.country.trim())?.code ?? ''
    : '';

  // Turned off for someone paid outside Europe: they can change country, and a
  // move to Europe has to go through every step.
  const [bankOnly, setBankOnly] = useState(!!bankOnlyProp);
  const [refused, setRefused] = useState(false);

  const [step, setStep] = useState<Step>(
    bankOnlyProp && !GLOBAL_PAYOUTS_ON ? 'bank' : 'resuming'
  );
  const [country, setCountry] = useState(
    options.some((o) => o.code === prefill) ? prefill : ''
  );
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  // Technical codes go to the console for us, never on screen.
  const setErrCode = (code: string | null) => {
    if (code) console.warn('[payout-onboarding]', code);
  };
  const [pending, setPending] = useState(false);

  // Identity
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dobDay, setDobDay] = useState('');
  const [dobMonth, setDobMonth] = useState('');
  const [dobYear, setDobYear] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // Bank
  const [holder, setHolder] = useState('');
  const [sortCode, setSortCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');

  // Collecting the fields ourselves means Stripe's validation errors are now
  // ours to explain. "Something went wrong" is a lie when Stripe said exactly
  // what was wrong — an incomplete IBAN is the person's to fix, not a fault,
  // and telling them so is the difference between a correction and a dead end.
  // Resume where Stripe says this traveler actually is. Without this, leaving
  // the page for any reason drops them back at "which country?" with an
  // account already created — the complaint that prompted it.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/connect/status')
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        // Needed in both modes: it decides IBAN versus sort code.
        if (typeof d?.country === 'string') setCountry(d.country.toUpperCase());
        if (d?.global) {
          setBankOnly(false);
          setPending(d.global.status === 'pending');
          setRefused(d.global.status === 'rejected');
          setStep(bankOnlyProp || d.global.status === 'rejected' ? 'country' : 'done');
          return;
        }
        setStep(bankOnlyProp ? 'bank' : stepFromStatus(d));
      })
      .catch(() => {
        // Status is a convenience, not a gate. If it fails, start from the top
        // rather than showing a spinner forever.
        if (!cancelled) setStep(bankOnlyProp ? 'bank' : 'country');
      });
    return () => {
      cancelled = true;
    };
  }, [bankOnlyProp]);

  // Keep what they've typed across a navigation. Only the plain identity
  // fields: the bank number is inside Stripe's element and never lives here,
  // so there is nothing sensitive to leak. sessionStorage rather than
  // localStorage so it dies with the tab, and cleared once submitted.
  useEffect(() => {
    if (bankOnly || step !== 'identity') return;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.firstName) setFirstName(d.firstName);
      if (d.lastName) setLastName(d.lastName);
      if (d.dobDay) setDobDay(d.dobDay);
      if (d.dobMonth) setDobMonth(d.dobMonth);
      if (d.dobYear) setDobYear(d.dobYear);
      if (d.line1) setLine1(d.line1);
      if (d.line2) setLine2(d.line2);
      if (d.city) setCity(d.city);
      if (d.postalCode) setPostalCode(d.postalCode);
    } catch {
      /* private mode, cleared storage — not worth failing over */
    }
    // Restoring once on entering the step is the point; re-running on every
    // keystroke would fight the user's typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, bankOnly]);

  useEffect(() => {
    if (bankOnly || step !== 'identity') return;
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          firstName, lastName, dobDay, dobMonth, dobYear,
          line1, line2, city, postalCode,
        })
      );
    } catch {
      /* ignore */
    }
  }, [
    bankOnly, step, firstName, lastName, dobDay, dobMonth, dobYear,
    line1, line2, city, postalCode,
  ]);

  function fail(code?: string) {
    const known = code && (c as Record<string, string>)[code];
    setErr(known ?? c.error);
    // The raw code only helps when we had nothing better to say.
    setErrCode(known ? null : code ?? null);
  }

  async function post(path: string, body?: unknown) {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const e: any = new Error(data?.code ?? data?.error ?? 'failed');
      e.code = data?.code ?? data?.error;
      throw e;
    }
    return data;
  }

  async function startCountry() {
    if (isGlobalCountry(country)) {
      setErr(null);
      setStep('global');
      return;
    }
    setLoading(true);
    setErr(null);
    setErrCode(null);
    try {
      const data = await post('/api/connect/account', { country });
      // Stripe wants something our forms don't collect — a document, a
      // national ID number. Rather than trap this traveler in a flow that
      // cannot finish, hand them Stripe's.
      if (!data.canSelfServe) {
        setStep('fallback');
        return;
      }
      if (data.payoutsEnabled) {
        setStep('done');
        return;
      }
      setStep('identity');
    } catch (e: any) {
      fail(e.code);
    } finally {
      setLoading(false);
    }
  }

  async function submitIdentity() {
    setLoading(true);
    setErr(null);
    setErrCode(null);
    try {
      await post('/api/connect/details', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dobDay: Number(dobDay),
        dobMonth: Number(dobMonth),
        dobYear: Number(dobYear),
        line1: line1.trim(),
        ...(line2.trim() ? { line2: line2.trim() } : {}),
        city: city.trim(),
        postalCode: postalCode.trim(),
      });
      if (!holder) setHolder(`${firstName.trim()} ${lastName.trim()}`.trim());
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setStep('bank');
    } catch (e: any) {
      fail(e.code);
    } finally {
      setLoading(false);
    }
  }

  async function submitBank() {
    if (!stripe) return;
    setLoading(true);
    setErr(null);
    setErrCode(null);
    try {
      // Either way the number is tokenised in the browser and our server
      // receives only a single-use btok_. With the IBAN Element the number
      // never enters this page at all; on the GB path it lives in this
      // component's memory and goes straight to Stripe.
      let token;
      if (usesIban(country)) {
        const el = elements?.getElement(IbanElement);
        if (!el) throw new Error('iban_element_missing');
        const r = await stripe.createToken(el, {
          currency: 'eur',
          account_holder_name: holder.trim(),
          account_holder_type: 'individual',
        });
        if (r.error) throw Object.assign(new Error('token'), { code: r.error.code });
        token = r.token;
      } else {
        const r = await stripe.createToken('bank_account', {
          country,
          currency: 'gbp',
          routing_number: sortCode.replace(/[^0-9]/g, ''),
          account_number: accountNumber.replace(/\s/g, ''),
          account_holder_name: holder.trim(),
          account_holder_type: 'individual',
        });
        if (r.error) throw Object.assign(new Error('token'), { code: r.error.code });
        token = r.token;
      }

      await post('/api/connect/bank', { token: token!.id });
      // Changing bank later doesn't re-accept the terms — they already did.
      if (bankOnly) {
        setStep('done');
        onDone?.();
      } else {
        setStep('terms');
      }
    } catch (e: any) {
      fail(e.code);
    } finally {
      setLoading(false);
    }
  }

  async function acceptTerms() {
    setLoading(true);
    setErr(null);
    setErrCode(null);
    try {
      const data = await post('/api/connect/accept-terms');
      // Not payable yet doesn't mean something went wrong — Stripe often takes
      // a few minutes. Say so rather than showing a failure.
      setPending(!data.payoutsEnabled);
      setStep('done');
      onDone?.();
    } catch (e: any) {
      fail(e.code);
    } finally {
      setLoading(false);
    }
  }

  async function goToHosted() {
    setLoading(true);
    try {
      const data = await post('/api/connect/onboard', { locale, country });
      if (data.url) window.location.href = data.url;
      else fail(data.code);
    } catch (e: any) {
      fail(e.code);
      setLoading(false);
    }
  }

  const input =
    'w-full rounded-xl border border-ink-100 bg-white px-3.5 py-2.5 text-[14px] text-ink-600';
  const label = 'block text-[13px] font-medium text-ink-600 mb-1.5';

  const identityReady =
    firstName.trim() &&
    lastName.trim() &&
    dobDay &&
    dobMonth &&
    dobYear.length === 4 &&
    line1.trim() &&
    city.trim() &&
    postalCode.trim();

  const bankReady = usesIban(country)
    ? holder.trim().length > 1
    : holder.trim().length > 1 && sortCode.trim() && accountNumber.trim();

  return (
    <div>
      {step === 'resuming' && (
        <div className="flex items-center gap-2 text-[13px] text-ink-400 py-3">
          <Loader2 className="w-4 h-4 animate-spin" />
        </div>
      )}

      {!bankOnly && step !== 'resuming' && step !== 'country' && step !== 'done' && (
        <button
          onClick={() =>
            setStep(
              step === 'identity' || step === 'global' ? 'country' : step === 'bank' ? 'identity' : 'bank'
            )
          }
          className="flex items-center gap-1.5 text-[13px] text-ink-400 mb-4"
        >
          <ArrowLeft className="rtl:-scale-x-100 w-3.5 h-3.5" />
          {c.back}
        </button>
      )}

      {step === 'country' && (
        <>
          {refused && (
            <p className="rounded-xl bg-blush-50 px-4 py-3 mb-4 text-[13px] text-blush-500 leading-relaxed">
              {GLOBAL_PAYOUT_COPY[locale].refusedNotice}
            </p>
          )}
          <h3 className="text-[16px] font-semibold text-ink-900 mb-1">{c.country}</h3>
          {/* Only a European account is tied to its country for good. */}
          {!isGlobalCountry(country) && (
            <p className="text-[13px] text-ink-400">{c.countryHint}</p>
          )}
          <div className="mb-4" />
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={`${input} mb-4`}
          >
            <option value="">{c.countryPlaceholder}</option>
            {options.map((o) => (
              <option key={o.code} value={o.code}>
                {o.name}
              </option>
            ))}
          </select>
          <Button onClick={startCountry} disabled={!country || loading} size="sm" fullWidth>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {c.start}
          </Button>
        </>
      )}

      {step === 'global' && (
        <GlobalPayoutForm
          country={country}
          onDone={(enabled) => {
            setRefused(false);
            setPending(!enabled);
            setStep('done');
            onDone?.();
          }}
        />
      )}

      {step === 'identity' && (
        <>
          <h3 className="text-[16px] font-semibold text-ink-900 mb-1">{c.who}</h3>
          <p className="text-[13px] text-ink-400 mb-4">{c.whoSub}</p>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <label>
              <span className={label}>{c.firstName}</span>
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className={input} />
            </label>
            <label>
              <span className={label}>{c.lastName}</span>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} className={input} />
            </label>
          </div>

          <span className={label}>{c.dob}</span>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <input value={dobDay} onChange={(e) => setDobDay(e.target.value)} placeholder={c.day} inputMode="numeric" maxLength={2} className={input} />
            <input value={dobMonth} onChange={(e) => setDobMonth(e.target.value)} placeholder={c.month} inputMode="numeric" maxLength={2} className={input} />
            <input value={dobYear} onChange={(e) => setDobYear(e.target.value)} placeholder={c.year} inputMode="numeric" maxLength={4} className={input} />
          </div>

          <span className={label}>{c.address}</span>
          <input value={line1} onChange={(e) => setLine1(e.target.value)} placeholder={c.line1} className={`${input} mb-3`} />
          <input value={line2} onChange={(e) => setLine2(e.target.value)} placeholder={c.line2} className={`${input} mb-3`} />
          <div className="grid grid-cols-2 gap-3 mb-4">
            <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder={c.postalCode} className={input} />
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder={c.city} className={input} />
          </div>

          <Button onClick={submitIdentity} disabled={!identityReady || loading} size="sm" fullWidth>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {c.next}
          </Button>
        </>
      )}

      {step === 'bank' && (
        <>
          <h3 className="text-[16px] font-semibold text-ink-900 mb-1">{c.bank}</h3>
          <p className="text-[13px] text-ink-400 mb-4">{c.bankSub}</p>

          <label className="block mb-3">
            <span className={label}>{c.holder}</span>
            <input value={holder} onChange={(e) => setHolder(e.target.value)} className={input} />
          </label>

          {usesIban(country) ? (
            <div className="mb-4">
              <span className={label}>IBAN</span>
              <div className="rounded-xl border border-ink-100 bg-white px-3.5 py-3">
                <IbanElement options={{ supportedCountries: ['SEPA'] }} />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 mb-4">
              <label>
                <span className={label}>{c.sortCode}</span>
                <input value={sortCode} onChange={(e) => setSortCode(e.target.value)} inputMode="numeric" className={input} />
              </label>
              <label>
                <span className={label}>{c.accountNumber}</span>
                <input value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} inputMode="numeric" className={input} />
              </label>
            </div>
          )}

          <Button onClick={submitBank} disabled={!bankReady || loading || !stripe} size="sm" fullWidth>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {c.next}
          </Button>
        </>
      )}

      {step === 'terms' && (
        <>
          <h3 className="text-[16px] font-semibold text-ink-900 mb-1">{c.review}</h3>
          <p className="text-[13px] text-ink-400 mb-4">{c.reviewSub}</p>

          {/* LEGAL. The Connected Account Agreement link is required. Because
              these accounts are on the FULL service agreement rather than the
              recipient one, Stripe also requires its acquirer disclosure here
              — take that wording verbatim from Stripe's docs before launch. */}
          <div className="rounded-xl bg-cream-100 border border-ink-50 p-4 mb-4">
            <p className="text-[13px] text-ink-600 leading-relaxed">
              {c.acceptBody}{' '}
              <a
                href="https://stripe.com/connect-account/legal/full"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-900 underline underline-offset-2 inline-flex items-center gap-1"
              >
                {c.agreementLink}
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>

          <Button onClick={acceptTerms} disabled={loading} size="sm" fullWidth>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {c.accept}
          </Button>
        </>
      )}

      {step === 'done' && (
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-full bg-mint-50 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 text-mint-500" />
          </div>
          <div>
            <p className="text-[14px] font-medium text-ink-900">{c.done}</p>
            <p className="text-[12px] text-ink-400 leading-relaxed">
              {pending ? c.pending : c.doneSub}
            </p>
          </div>
        </div>
      )}

      {step === 'fallback' && (
        <>
          <h3 className="text-[16px] font-semibold text-ink-900 mb-1">{c.fallbackTitle}</h3>
          <p className="text-[13px] text-ink-400 mb-4 leading-relaxed">{c.fallbackBody}</p>
          <Button onClick={goToHosted} disabled={loading} size="sm" fullWidth>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {c.fallbackCta}
          </Button>
        </>
      )}

      {err && <p className="mt-3 text-[12px] text-blush-500 text-center">{err}</p>}
    </div>
  );
}
