import { CONTEST } from '@/lib/contest';
import { intlLocale, type Locale } from './translations';

/**
 * Copy for the contest: /concours, and its two messages on /voyager. Kept
 * together because all of it goes away with the contest.
 *
 * {prize} {start} {end} {draw} come from lib/contest.ts; {from} {to} {date}
 * are the visitor's own trip.
 *
 * The rules (/concours/reglement) are separate: French, with an English
 * translation.
 */
const fr = {
  headline: '{prize} pour ton prochain vol.',
  intro: 'Publie un voyage sur Jibly et tente de gagner un bon d’achat de la compagnie aérienne de ton choix.',
  createAccount: 'Créer mon compte',
  already: 'Déjà membre ?',
  login: 'Se connecter',
  publish: 'Publier mon voyage',
  publishHint: 'Publier ton voyage suffit pour participer.',
  entered: 'Tu participes au tirage.',
  enteredTrip: '{from} – {to}, le {date}.',
  keepTicket: 'Conserve ton billet d’avion.',
  before: 'Ouverture le {start}.',
  closed: 'Participations closes. Tirage au sort le {draw}.',
  loading: 'Chargement',
  retry: 'Réessayer',
  errGeneric: 'Un problème est survenu. Réessaie dans un instant.',
  errSession: 'Ta session a expiré. Reconnecte-toi pour participer.',
  voucher: 'Bon d’achat',
  airline: 'Compagnie aérienne',
  airlineChoice: 'Au choix',
  draw: 'Tirage au sort',
  entryValid: 'Participation validée',
  howTitle: 'Comment participer',
  steps: [
    ['Crée ton compte', 'Gratuit, à partir de 18 ans.'],
    ['Publie ton vol', 'Trajet, date et numéro de vol, comme sur ton billet. Une participation par personne.'],
    ['C’est tout', 'Tu participes automatiquement au tirage au sort du {draw}.'],
  ],
  faqTitle: 'Tes questions',
  faq: [
    ['Qu’est-ce que je peux gagner ?', 'Un bon d’achat ou une carte cadeau de {prize}, à utiliser auprès de la compagnie aérienne que tu choisis parmi celles qui en proposent. Il y a un seul lot.'],
    ['Quels voyages sont acceptés ?', 'Tout vol à venir, sur un trajet proposé par Jibly, avec un billet à ton nom.'],
    ['Comment les participations sont-elles contrôlées ?', 'Avant de remettre le lot, nous vérifions l’identité de la personne gagnante et le billet du voyage publié. Un voyage fictif ou un faux document annule la participation, et le lot revient à la personne suivante du tirage.'],
    ['Dois-je transporter un colis ?', 'Non. Tu restes libre d’accepter ou de refuser chaque demande d’envoi.'],
    ['Que se passe-t-il si je gagne ?', 'Nous t’écrivons à l’adresse e-mail de ton compte. Tu as 7 jours pour faire vérifier ton identité, envoyer le billet du voyage publié et nous indiquer la compagnie choisie.'],
  ],
  legal: 'Jeu gratuit, du {start} au {end}, réservé aux personnes majeures, quel que soit leur pays de résidence. Tirage au sort le {draw}. Organisé par JIBLY LIMITED. Ce jeu n’est ni organisé ni sponsorisé par Instagram, Facebook, TikTok, Apple ou Google.',
  rulesLink: 'Lire le règlement complet',
  // On /voyager, which says "vous" in French.
  noticeBefore: 'En publiant ce voyage, vous participez au tirage au sort pour gagner un bon d’achat de {prize} et vous acceptez le',
  noticeRules: 'règlement',
  noticeEntered: 'Vous participez au tirage au sort du {draw}. Conservez votre billet d’avion.',
};

export type ContestCopy = typeof fr;

const en: ContestCopy = {
  headline: '{prize} for your next flight.',
  intro: 'Publish a trip on Jibly for a chance to win a voucher from the airline of your choice.',
  createAccount: 'Create my account',
  already: 'Already a member?',
  login: 'Log in',
  publish: 'Publish my trip',
  publishHint: 'Publishing your trip is all it takes to enter.',
  entered: 'You’re in the draw.',
  enteredTrip: '{from} – {to}, {date}.',
  keepTicket: 'Keep your plane ticket.',
  before: 'Opens on {start}.',
  closed: 'Entries are closed. The draw is on {draw}.',
  loading: 'Loading',
  retry: 'Try again',
  errGeneric: 'Something went wrong. Please try again in a moment.',
  errSession: 'Your session has expired. Log in again to enter.',
  voucher: 'Voucher',
  airline: 'Airline',
  airlineChoice: 'Your choice',
  draw: 'Draw',
  entryValid: 'Entry confirmed',
  howTitle: 'How to enter',
  steps: [
    ['Create your account', 'Free, from age 18.'],
    ['Publish your flight', 'Route, date and flight number, as on your ticket. One entry per person.'],
    ['That’s it', 'You are automatically entered in the draw on {draw}.'],
  ],
  faqTitle: 'Your questions',
  faq: [
    ['What can I win?', 'A voucher or gift card worth {prize}, to use with the airline you choose among those that offer them. There is a single prize.'],
    ['Which trips are accepted?', 'Any upcoming flight, on a route available on Jibly, with a ticket in your name.'],
    ['How are entries checked?', 'Before handing over the prize, we verify the winner’s identity and the ticket for the published trip. A made-up trip or a fake document cancels the entry, and the prize goes to the next person in the draw.'],
    ['Do I have to carry a parcel?', 'No. You are free to accept or decline every request.'],
    ['What happens if I win?', 'We write to you at your account’s email address. You have 7 days to verify your identity, send the ticket for the published trip and tell us which airline you chose.'],
  ],
  legal: 'Free to enter, from {start} to {end}, open to adults in any country of residence. The draw is on {draw}. Organized by JIBLY LIMITED. This giveaway is not organized or sponsored by Instagram, Facebook, TikTok, Apple or Google.',
  rulesLink: 'Read the full rules',
  noticeBefore: 'By publishing this trip, you enter the draw to win a {prize} airline voucher and accept the',
  noticeRules: 'rules',
  noticeEntered: 'You are in the draw on {draw}. Keep your plane ticket.',
};

const es: ContestCopy = {
  headline: '{prize} para tu próximo vuelo.',
  intro: 'Publica un viaje en Jibly y participa para ganar un bono de la aerolínea que elijas.',
  createAccount: 'Crear mi cuenta',
  already: '¿Ya tienes cuenta?',
  login: 'Iniciar sesión',
  publish: 'Publicar mi viaje',
  publishHint: 'Basta con publicar tu viaje para participar.',
  entered: 'Ya participas en el sorteo.',
  enteredTrip: '{from} – {to}, {date}.',
  keepTicket: 'Conserva tu billete de avión.',
  before: 'Empieza el {start}.',
  closed: 'Participación cerrada. El sorteo es el {draw}.',
  loading: 'Cargando',
  retry: 'Reintentar',
  errGeneric: 'Algo ha fallado. Inténtalo de nuevo en un momento.',
  errSession: 'Tu sesión ha caducado. Inicia sesión de nuevo para participar.',
  voucher: 'Bono',
  airline: 'Aerolínea',
  airlineChoice: 'A tu elección',
  draw: 'Sorteo',
  entryValid: 'Participación confirmada',
  howTitle: 'Cómo participar',
  steps: [
    ['Crea tu cuenta', 'Gratis, a partir de 18 años.'],
    ['Publica tu vuelo', 'Trayecto, fecha y número de vuelo, como en tu billete. Una participación por persona.'],
    ['Eso es todo', 'Participas automáticamente en el sorteo del {draw}.'],
  ],
  faqTitle: 'Tus preguntas',
  faq: [
    ['¿Qué puedo ganar?', 'Un bono o una tarjeta regalo de {prize}, para usar con la aerolínea que elijas entre las que los ofrecen. Hay un solo premio.'],
    ['¿Qué viajes se aceptan?', 'Cualquier vuelo próximo, en un trayecto disponible en Jibly, con un billete a tu nombre.'],
    ['¿Cómo se comprueban las participaciones?', 'Antes de entregar el premio, verificamos la identidad de la persona ganadora y el billete del viaje publicado. Un viaje ficticio o un documento falso anula la participación, y el premio pasa a la siguiente persona del sorteo.'],
    ['¿Tengo que llevar un paquete?', 'No. Eres libre de aceptar o rechazar cada solicitud de envío.'],
    ['¿Qué pasa si gano?', 'Te escribimos al correo electrónico de tu cuenta. Tienes 7 días para verificar tu identidad, enviar el billete del viaje publicado e indicarnos la aerolínea elegida.'],
  ],
  legal: 'Sorteo gratuito, del {start} al {end}, reservado a mayores de edad, sea cual sea su país de residencia. El sorteo es el {draw}. Organizado por JIBLY LIMITED. Este sorteo no está organizado ni patrocinado por Instagram, Facebook, TikTok, Apple o Google.',
  rulesLink: 'Leer las bases completas (en inglés)',
  noticeBefore: 'Al publicar este viaje, participas en el sorteo de un bono de aerolínea de {prize} y aceptas las',
  noticeRules: 'bases (en inglés)',
  noticeEntered: 'Participas en el sorteo del {draw}. Conserva tu billete de avión.',
};

const de: ContestCopy = {
  headline: '{prize} für deinen nächsten Flug.',
  intro: 'Veröffentliche eine Reise auf Jibly und gewinne mit etwas Glück einen Gutschein der Airline deiner Wahl.',
  createAccount: 'Konto erstellen',
  already: 'Schon Mitglied?',
  login: 'Anmelden',
  publish: 'Meine Reise veröffentlichen',
  publishHint: 'Deine Reise zu veröffentlichen reicht aus, um teilzunehmen.',
  entered: 'Du nimmst an der Verlosung teil.',
  enteredTrip: '{from} – {to}, {date}.',
  keepTicket: 'Bewahre dein Flugticket auf.',
  before: 'Start am {start}.',
  closed: 'Teilnahme beendet. Die Verlosung findet am {draw} statt.',
  loading: 'Wird geladen',
  retry: 'Erneut versuchen',
  errGeneric: 'Etwas ist schiefgelaufen. Versuche es gleich noch einmal.',
  errSession: 'Deine Sitzung ist abgelaufen. Melde dich erneut an, um teilzunehmen.',
  voucher: 'Gutschein',
  airline: 'Airline',
  airlineChoice: 'Freie Wahl',
  draw: 'Verlosung',
  entryValid: 'Teilnahme bestätigt',
  howTitle: 'So nimmst du teil',
  steps: [
    ['Erstelle dein Konto', 'Kostenlos, ab 18 Jahren.'],
    ['Veröffentliche deinen Flug', 'Strecke, Datum und Flugnummer, wie auf deinem Ticket. Eine Teilnahme pro Person.'],
    ['Das war’s', 'Du nimmst automatisch an der Verlosung am {draw} teil.'],
  ],
  faqTitle: 'Deine Fragen',
  faq: [
    ['Was kann ich gewinnen?', 'Einen Gutschein oder eine Geschenkkarte im Wert von {prize}, einzulösen bei der Airline deiner Wahl, sofern sie Gutscheine anbietet. Es gibt einen einzigen Preis.'],
    ['Welche Reisen werden akzeptiert?', 'Jeder bevorstehende Flug auf einer bei Jibly verfügbaren Strecke, mit einem Ticket auf deinen Namen.'],
    ['Wie werden die Teilnahmen geprüft?', 'Bevor wir den Preis übergeben, prüfen wir die Identität der Gewinnerin oder des Gewinners und das Ticket der veröffentlichten Reise. Eine erfundene Reise oder ein gefälschtes Dokument macht die Teilnahme ungültig, und der Preis geht an die nächste gezogene Person.'],
    ['Muss ich ein Paket mitnehmen?', 'Nein. Du kannst jede Anfrage frei annehmen oder ablehnen.'],
    ['Was passiert, wenn ich gewinne?', 'Wir schreiben dir an die E-Mail-Adresse deines Kontos. Du hast 7 Tage, um deine Identität prüfen zu lassen, das Ticket der veröffentlichten Reise zu senden und uns die gewählte Airline zu nennen.'],
  ],
  legal: 'Kostenlose Teilnahme vom {start} bis {end}, nur für Volljährige, unabhängig vom Wohnsitzland. Die Verlosung findet am {draw} statt. Veranstaltet von JIBLY LIMITED. Dieses Gewinnspiel wird weder von Instagram, Facebook, TikTok, Apple noch Google veranstaltet oder gesponsert.',
  rulesLink: 'Vollständige Teilnahmebedingungen lesen (auf Englisch)',
  noticeBefore: 'Mit der Veröffentlichung dieser Reise nimmst du an der Verlosung eines Airline-Gutscheins im Wert von {prize} teil und akzeptierst die',
  noticeRules: 'Teilnahmebedingungen (auf Englisch)',
  noticeEntered: 'Du nimmst an der Verlosung am {draw} teil. Bewahre dein Flugticket auf.',
};

const nl: ContestCopy = {
  headline: '{prize} voor je volgende vlucht.',
  intro: 'Publiceer een reis op Jibly en maak kans op een tegoedbon van de luchtvaartmaatschappij van jouw keuze.',
  createAccount: 'Account aanmaken',
  already: 'Al lid?',
  login: 'Inloggen',
  publish: 'Mijn reis publiceren',
  publishHint: 'Je reis publiceren is genoeg om mee te doen.',
  entered: 'Je doet mee aan de trekking.',
  enteredTrip: '{from} – {to}, {date}.',
  keepTicket: 'Bewaar je vliegticket.',
  before: 'Start op {start}.',
  closed: 'Deelname gesloten. De trekking is op {draw}.',
  loading: 'Laden',
  retry: 'Opnieuw proberen',
  errGeneric: 'Er ging iets mis. Probeer het zo meteen opnieuw.',
  errSession: 'Je sessie is verlopen. Log opnieuw in om mee te doen.',
  voucher: 'Tegoedbon',
  airline: 'Luchtvaartmaatschappij',
  airlineChoice: 'Naar keuze',
  draw: 'Trekking',
  entryValid: 'Deelname bevestigd',
  howTitle: 'Zo doe je mee',
  steps: [
    ['Maak je account aan', 'Gratis, vanaf 18 jaar.'],
    ['Publiceer je vlucht', 'Traject, datum en vluchtnummer, zoals op je ticket. Eén deelname per persoon.'],
    ['Dat is alles', 'Je doet automatisch mee aan de trekking op {draw}.'],
  ],
  faqTitle: 'Jouw vragen',
  faq: [
    ['Wat kan ik winnen?', 'Een tegoedbon of cadeaukaart van {prize}, te gebruiken bij de luchtvaartmaatschappij die je kiest uit de maatschappijen die deze aanbieden. Er is één prijs.'],
    ['Welke reizen tellen mee?', 'Elke komende vlucht, op een traject dat beschikbaar is op Jibly, met een ticket op jouw naam.'],
    ['Hoe worden deelnames gecontroleerd?', 'Voordat we de prijs uitreiken, controleren we de identiteit van de winnaar en het ticket van de gepubliceerde reis. Een verzonnen reis of een vals document maakt de deelname ongeldig, en de prijs gaat naar de volgende persoon in de trekking.'],
    ['Moet ik een pakket meenemen?', 'Nee. Je bent vrij om elk verzoek te accepteren of te weigeren.'],
    ['Wat gebeurt er als ik win?', 'We schrijven je op het e-mailadres van je account. Je hebt 7 dagen om je identiteit te laten controleren, het ticket van de gepubliceerde reis te sturen en ons de gekozen maatschappij door te geven.'],
  ],
  legal: 'Gratis deelname van {start} tot en met {end}, alleen voor meerderjarigen, ongeacht het land waar ze wonen. De trekking is op {draw}. Georganiseerd door JIBLY LIMITED. Deze actie wordt niet georganiseerd of gesponsord door Instagram, Facebook, TikTok, Apple of Google.',
  rulesLink: 'Lees de volledige voorwaarden (in het Engels)',
  noticeBefore: 'Door deze reis te publiceren doe je mee aan de trekking voor een vliegtegoedbon van {prize} en ga je akkoord met de',
  noticeRules: 'voorwaarden (in het Engels)',
  noticeEntered: 'Je doet mee aan de trekking op {draw}. Bewaar je vliegticket.',
};

const it: ContestCopy = {
  headline: '{prize} per il tuo prossimo volo.',
  intro: 'Pubblica un viaggio su Jibly e prova a vincere un buono della compagnia aerea che preferisci.',
  createAccount: 'Crea il mio account',
  already: 'Hai già un account?',
  login: 'Accedi',
  publish: 'Pubblica il mio viaggio',
  publishHint: 'Basta pubblicare il tuo viaggio per partecipare.',
  entered: 'Partecipi all’estrazione.',
  enteredTrip: '{from} – {to}, {date}.',
  keepTicket: 'Conserva il tuo biglietto aereo.',
  before: 'Data di apertura: {start}.',
  closed: 'Partecipazioni chiuse. Data dell’estrazione: {draw}.',
  loading: 'Caricamento',
  retry: 'Riprova',
  errGeneric: 'Qualcosa è andato storto. Riprova tra un momento.',
  errSession: 'La tua sessione è scaduta. Accedi di nuovo per partecipare.',
  voucher: 'Buono',
  airline: 'Compagnia aerea',
  airlineChoice: 'A tua scelta',
  draw: 'Estrazione',
  entryValid: 'Partecipazione confermata',
  howTitle: 'Come partecipare',
  steps: [
    ['Crea il tuo account', 'Gratis, dai 18 anni in su.'],
    ['Pubblica il tuo volo', 'Tratta, data e numero del volo, come sul tuo biglietto. Una partecipazione a persona.'],
    ['Tutto qui', 'Partecipi automaticamente all’estrazione del {draw}.'],
  ],
  faqTitle: 'Le tue domande',
  faq: [
    ['Cosa posso vincere?', 'Un buono o una carta regalo da {prize}, da usare con la compagnia aerea che scegli tra quelle che li offrono. C’è un solo premio.'],
    ['Quali viaggi sono accettati?', 'Qualsiasi volo futuro, su una tratta disponibile su Jibly, con un biglietto a tuo nome.'],
    ['Come vengono controllate le partecipazioni?', 'Prima di consegnare il premio, verifichiamo l’identità di chi ha vinto e il biglietto del viaggio pubblicato. Un viaggio inventato o un documento falso annulla la partecipazione, e il premio passa alla persona successiva nell’estrazione.'],
    ['Devo trasportare un pacco?', 'No. Sei libero/a di accettare o rifiutare ogni richiesta.'],
    ['Cosa succede se vinco?', 'Ti scriviamo all’indirizzo e-mail del tuo account. Hai 7 giorni per far verificare la tua identità, inviare il biglietto del viaggio pubblicato e indicarci la compagnia scelta.'],
  ],
  legal: 'Partecipazione gratuita, dal {start} al {end}, riservata ai maggiorenni, qualunque sia il paese di residenza. Data dell’estrazione: {draw}. Organizzato da JIBLY LIMITED. Questo concorso non è organizzato né sponsorizzato da Instagram, Facebook, TikTok, Apple o Google.',
  rulesLink: 'Leggi il regolamento completo (in inglese)',
  noticeBefore: 'Pubblicando questo viaggio, partecipi all’estrazione di un buono aereo da {prize} e accetti il',
  noticeRules: 'regolamento (in inglese)',
  noticeEntered: 'Partecipi all’estrazione del {draw}. Conserva il tuo biglietto aereo.',
};

const pt: ContestCopy = {
  headline: '{prize} para o teu próximo voo.',
  intro: 'Publica uma viagem na Jibly e habilita-te a ganhar um vale da companhia aérea à tua escolha.',
  createAccount: 'Criar a minha conta',
  already: 'Já tens conta?',
  login: 'Iniciar sessão',
  publish: 'Publicar a minha viagem',
  publishHint: 'Basta publicar a tua viagem para participar.',
  entered: 'Estás a participar no sorteio.',
  enteredTrip: '{from} – {to}, {date}.',
  keepTicket: 'Guarda o teu bilhete de avião.',
  before: 'Abre a {start}.',
  closed: 'Participações encerradas. O sorteio é a {draw}.',
  loading: 'A carregar',
  retry: 'Tentar novamente',
  errGeneric: 'Ocorreu um problema. Tenta novamente dentro de momentos.',
  errSession: 'A tua sessão expirou. Inicia sessão novamente para participar.',
  voucher: 'Vale',
  airline: 'Companhia aérea',
  airlineChoice: 'À tua escolha',
  draw: 'Sorteio',
  entryValid: 'Participação confirmada',
  howTitle: 'Como participar',
  steps: [
    ['Cria a tua conta', 'Grátis, a partir dos 18 anos.'],
    ['Publica o teu voo', 'Trajeto, data e número do voo, como no teu bilhete. Uma participação por pessoa.'],
    ['É tudo', 'Participas automaticamente no sorteio de {draw}.'],
  ],
  faqTitle: 'As tuas perguntas',
  faq: [
    ['O que posso ganhar?', 'Um vale ou cartão-presente de {prize}, para usar na companhia aérea que escolheres entre as que os oferecem. Há um único prémio.'],
    ['Que viagens são aceites?', 'Qualquer voo futuro, num trajeto disponível na Jibly, com um bilhete em teu nome.'],
    ['Como são verificadas as participações?', 'Antes de entregar o prémio, verificamos a identidade da pessoa vencedora e o bilhete da viagem publicada. Uma viagem fictícia ou um documento falso anula a participação, e o prémio passa para a pessoa seguinte do sorteio.'],
    ['Tenho de transportar uma encomenda?', 'Não. És livre de aceitar ou recusar cada pedido de envio.'],
    ['O que acontece se eu ganhar?', 'Escrevemos-te para o e-mail da tua conta. Tens 7 dias para verificar a tua identidade, enviar o bilhete da viagem publicada e indicar-nos a companhia escolhida.'],
  ],
  legal: 'Participação gratuita, de {start} a {end}, reservada a maiores de idade, seja qual for o país de residência. O sorteio é a {draw}. Organizado por JIBLY LIMITED. Este passatempo não é organizado nem patrocinado pelo Instagram, Facebook, TikTok, Apple ou Google.',
  rulesLink: 'Ler o regulamento completo (em inglês)',
  noticeBefore: 'Ao publicares esta viagem, participas no sorteio de um vale de companhia aérea de {prize} e aceitas o',
  noticeRules: 'regulamento (em inglês)',
  noticeEntered: 'Participas no sorteio de {draw}. Guarda o teu bilhete de avião.',
};

// Arabic is not offered on the site yet; it falls back to French (see frOrEn).
const COPY: Partial<Record<Locale, ContestCopy>> = { fr, en, es, de, nl, it, pt };

/** A calendar day (YYYY-MM-DD) written out: "12 février 2027". */
export function contestDate(ymd: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${ymd}T12:00:00Z`));
}

/** "200 €", "€200", "€ 200", never broken over two lines. */
export function contestPrize(locale: Locale): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(CONTEST.prize);
}

/** The copy in this language, dates and prize filled in. */
export function contestCopy(locale: Locale): ContestCopy {
  const values: Record<string, string> = {
    prize: contestPrize(locale),
    start: contestDate(CONTEST.startsAt.slice(0, 10), locale),
    end: contestDate(CONTEST.endsAt.slice(0, 10), locale),
    draw: contestDate(CONTEST.drawDate, locale),
  };
  const fill = (v: any): any =>
    typeof v === 'string'
      ? v.replace(/\{(prize|start|end|draw)\}/g, (_, k) => values[k])
      : Array.isArray(v)
      ? v.map(fill)
      : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)]));
  return fill(COPY[locale] ?? fr);
}
