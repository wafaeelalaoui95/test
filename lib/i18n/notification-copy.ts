import { cityDisplayName, getAllCities } from '@/lib/countries';
import { isLocale, type Locale } from './translations';

/**
 * Notifications, in the reader's language.
 *
 * A notification is stored once, in French, by a route of this app or by a
 * database trigger (several triggers were created by hand in Supabase and are
 * not in this repo). It is translated when it is SHOWN: in the bell menu, on
 * /notifications and in the phone push. So it follows a change of language,
 * and the ones already stored are translated too.
 *
 * Wording the app writes itself is read back with the patterns in readStored():
 * change a sentence in a route, change its pattern there. For the triggers'
 * own types only the meaning is known, so readers in another language get a
 * translated title and the route; French readers get the stored text.
 */
export type NotificationText = { title: string; body: string | null };

type Stored = { type: string; title: string; body: string | null };

const fr = {
  traveler: 'Le voyageur',
  aTraveler: 'Un voyageur',
  sender: 'L’expéditeur',
  yourParcel: 'votre colis',
  thisParcel: 'ce colis',
  proposalDeclined: ['Votre offre sur le trajet {route} a été refusée', '{name} n’enverra pas {item} avec vous. Rien n’a été facturé.'],
  bookingDeclined: ['Demande refusée · {route}', '{name} ne pourra pas transporter {item}. Rien ne vous a été facturé.'],
  tripCancelled: ['Trajet annulé pour {item}', 'Le trajet {route} a été annulé.'],
  others: 'Autres voyageurs sur ce trajet : {n}.',
  noOthers: 'Aucun autre voyageur n’est encore inscrit sur ce trajet.',
  senderCancelled: ['Envoi annulé : {item}', 'L’expéditeur a annulé cette réservation.'],
  senderCancelledNote: 'L’expéditeur a annulé : {note}',
  autoClosed: ['Livraison clôturée : {item}', 'Aucun problème signalé en {n} jours : la livraison s’est clôturée automatiquement.'],
  matchingTrip: 'Un nouveau voyageur pour votre colis',
  matchingRequest: 'Un nouveau colis sur votre trajet',
  bookingRequest: 'Nouvelle demande de réservation',
  proposalReceived: 'Un voyageur vous a fait une offre',
  bookingAccepted: 'Votre réservation est acceptée',
  proposalAccepted: 'Votre offre est acceptée',
  proofUploaded: 'Une photo de la livraison est disponible',
  receiptConfirmed: 'La livraison est confirmée',
  dispute: 'Un problème signalé sur une réservation',
  wroteToYou: '{name} vous a écrit',
  someone: 'Quelqu’un',
};

type Copy = typeof fr;

const en: Copy = {
  traveler: 'The traveler',
  aTraveler: 'A traveler',
  sender: 'The sender',
  yourParcel: 'your parcel',
  thisParcel: 'this parcel',
  proposalDeclined: ['Your offer for {route} was declined', '{name} will not be sending {item} with you. Nothing was charged.'],
  bookingDeclined: ['Request declined · {route}', '{name} cannot carry {item}. You have not been charged.'],
  tripCancelled: ['Trip cancelled for {item}', 'The trip {route} was cancelled.'],
  others: 'Other travelers on this route: {n}.',
  noOthers: 'No other traveler is listed on this route yet.',
  senderCancelled: ['Delivery cancelled: {item}', 'The sender cancelled this booking.'],
  senderCancelledNote: 'The sender cancelled: {note}',
  autoClosed: ['Delivery closed: {item}', 'No problem was reported within {n} days, so the delivery closed automatically.'],
  matchingTrip: 'A new traveler for your parcel',
  matchingRequest: 'A new parcel on your route',
  bookingRequest: 'New booking request',
  proposalReceived: 'A traveler made you an offer',
  bookingAccepted: 'Your booking was accepted',
  proposalAccepted: 'Your offer was accepted',
  proofUploaded: 'A photo of the delivery is available',
  receiptConfirmed: 'The delivery is confirmed',
  dispute: 'A problem reported on a booking',
  wroteToYou: '{name} wrote to you',
  someone: 'Someone',
};

const es: Copy = {
  traveler: 'El viajero',
  aTraveler: 'Un viajero',
  sender: 'El remitente',
  yourParcel: 'tu paquete',
  thisParcel: 'este paquete',
  proposalDeclined: ['Tu oferta para {route} ha sido rechazada', '{name} no enviará {item} contigo. No se ha cobrado nada.'],
  bookingDeclined: ['Solicitud rechazada · {route}', '{name} no podrá llevar {item}. No se te ha cobrado nada.'],
  tripCancelled: ['Viaje cancelado para {item}', 'El viaje {route} ha sido cancelado.'],
  others: 'Otros viajeros en este trayecto: {n}.',
  noOthers: 'Todavía no hay otro viajero en este trayecto.',
  senderCancelled: ['Envío cancelado: {item}', 'El remitente ha cancelado esta reserva.'],
  senderCancelledNote: 'El remitente ha cancelado: {note}',
  autoClosed: ['Entrega cerrada: {item}', 'No se ha señalado ningún problema en {n} días: la entrega se ha cerrado automáticamente.'],
  matchingTrip: 'Un nuevo viajero para tu paquete',
  matchingRequest: 'Un nuevo paquete en tu trayecto',
  bookingRequest: 'Nueva solicitud de reserva',
  proposalReceived: 'Un viajero te ha hecho una oferta',
  bookingAccepted: 'Tu reserva ha sido aceptada',
  proposalAccepted: 'Tu oferta ha sido aceptada',
  proofUploaded: 'Hay una foto de la entrega disponible',
  receiptConfirmed: 'La entrega está confirmada',
  dispute: 'Un problema señalado en una reserva',
  wroteToYou: '{name} te ha escrito',
  someone: 'Alguien',
};

const de: Copy = {
  traveler: 'Der Reisende',
  aTraveler: 'Ein Reisender',
  sender: 'Der Absender',
  yourParcel: 'dein Paket',
  thisParcel: 'dieses Paket',
  proposalDeclined: ['Dein Angebot für {route} wurde abgelehnt', '{name} verschickt {item} nicht mit dir. Es wurde nichts berechnet.'],
  bookingDeclined: ['Anfrage abgelehnt · {route}', '{name} kann {item} nicht mitnehmen. Dir wurde nichts berechnet.'],
  tripCancelled: ['Reise storniert für {item}', 'Die Reise {route} wurde storniert.'],
  others: 'Weitere Reisende auf dieser Strecke: {n}.',
  noOthers: 'Auf dieser Strecke ist noch kein anderer Reisender eingetragen.',
  senderCancelled: ['Versand storniert: {item}', 'Der Absender hat diese Buchung storniert.'],
  senderCancelledNote: 'Der Absender hat storniert: {note}',
  autoClosed: ['Lieferung abgeschlossen: {item}', 'Innerhalb von {n} Tagen wurde kein Problem gemeldet: Die Lieferung wurde automatisch abgeschlossen.'],
  matchingTrip: 'Ein neuer Reisender für dein Paket',
  matchingRequest: 'Ein neues Paket auf deiner Strecke',
  bookingRequest: 'Neue Buchungsanfrage',
  proposalReceived: 'Ein Reisender hat dir ein Angebot gemacht',
  bookingAccepted: 'Deine Buchung wurde angenommen',
  proposalAccepted: 'Dein Angebot wurde angenommen',
  proofUploaded: 'Ein Foto der Lieferung ist verfügbar',
  receiptConfirmed: 'Die Lieferung ist bestätigt',
  dispute: 'Ein gemeldetes Problem bei einer Buchung',
  wroteToYou: '{name} hat dir geschrieben',
  someone: 'Jemand',
};

const nl: Copy = {
  traveler: 'De reiziger',
  aTraveler: 'Een reiziger',
  sender: 'De afzender',
  yourParcel: 'je pakket',
  thisParcel: 'dit pakket',
  proposalDeclined: ['Je aanbod voor {route} is geweigerd', '{name} verstuurt {item} niet met jou. Er is niets in rekening gebracht.'],
  bookingDeclined: ['Aanvraag geweigerd · {route}', '{name} kan {item} niet meenemen. Er is niets in rekening gebracht.'],
  tripCancelled: ['Reis geannuleerd voor {item}', 'De reis {route} is geannuleerd.'],
  others: 'Andere reizigers op dit traject: {n}.',
  noOthers: 'Er is nog geen andere reiziger op dit traject.',
  senderCancelled: ['Verzending geannuleerd: {item}', 'De afzender heeft deze boeking geannuleerd.'],
  senderCancelledNote: 'De afzender heeft geannuleerd: {note}',
  autoClosed: ['Levering afgesloten: {item}', 'Er is binnen {n} dagen geen probleem gemeld: de levering is automatisch afgesloten.'],
  matchingTrip: 'Een nieuwe reiziger voor je pakket',
  matchingRequest: 'Een nieuw pakket op je traject',
  bookingRequest: 'Nieuwe boekingsaanvraag',
  proposalReceived: 'Een reiziger heeft je een aanbod gedaan',
  bookingAccepted: 'Je boeking is geaccepteerd',
  proposalAccepted: 'Je aanbod is geaccepteerd',
  proofUploaded: 'Er is een foto van de levering beschikbaar',
  receiptConfirmed: 'De levering is bevestigd',
  dispute: 'Een gemeld probleem bij een boeking',
  wroteToYou: '{name} heeft je geschreven',
  someone: 'Iemand',
};

const it: Copy = {
  traveler: 'Il viaggiatore',
  aTraveler: 'Un viaggiatore',
  sender: 'Il mittente',
  yourParcel: 'il tuo pacco',
  thisParcel: 'questo pacco',
  proposalDeclined: ['La tua offerta per {route} è stata rifiutata', '{name} non invierà {item} con te. Non è stato addebitato nulla.'],
  bookingDeclined: ['Richiesta rifiutata · {route}', '{name} non potrà trasportare {item}. Non ti è stato addebitato nulla.'],
  tripCancelled: ['Viaggio annullato per {item}', 'Il viaggio {route} è stato annullato.'],
  others: 'Altri viaggiatori su questa tratta: {n}.',
  noOthers: 'Non c’è ancora nessun altro viaggiatore su questa tratta.',
  senderCancelled: ['Spedizione annullata: {item}', 'Il mittente ha annullato questa prenotazione.'],
  senderCancelledNote: 'Il mittente ha annullato: {note}',
  autoClosed: ['Consegna chiusa: {item}', 'Nessun problema segnalato in {n} giorni: la consegna si è chiusa automaticamente.'],
  matchingTrip: 'Un nuovo viaggiatore per il tuo pacco',
  matchingRequest: 'Un nuovo pacco sulla tua tratta',
  bookingRequest: 'Nuova richiesta di prenotazione',
  proposalReceived: 'Un viaggiatore ti ha fatto un’offerta',
  bookingAccepted: 'La tua prenotazione è stata accettata',
  proposalAccepted: 'La tua offerta è stata accettata',
  proofUploaded: 'È disponibile una foto della consegna',
  receiptConfirmed: 'La consegna è confermata',
  dispute: 'Un problema segnalato su una prenotazione',
  wroteToYou: '{name} ti ha scritto',
  someone: 'Qualcuno',
};

const pt: Copy = {
  traveler: 'O viajante',
  aTraveler: 'Um viajante',
  sender: 'O remetente',
  yourParcel: 'a tua encomenda',
  thisParcel: 'esta encomenda',
  proposalDeclined: ['A tua oferta para {route} foi recusada', '{name} não vai enviar {item} contigo. Nada foi cobrado.'],
  bookingDeclined: ['Pedido recusado · {route}', '{name} não pode transportar {item}. Nada te foi cobrado.'],
  tripCancelled: ['Viagem cancelada para {item}', 'A viagem {route} foi cancelada.'],
  others: 'Outros viajantes neste trajeto: {n}.',
  noOthers: 'Ainda não há outro viajante neste trajeto.',
  senderCancelled: ['Envio cancelado: {item}', 'O remetente cancelou esta reserva.'],
  senderCancelledNote: 'O remetente cancelou: {note}',
  autoClosed: ['Entrega encerrada: {item}', 'Nenhum problema comunicado em {n} dias: a entrega foi encerrada automaticamente.'],
  matchingTrip: 'Um novo viajante para a tua encomenda',
  matchingRequest: 'Uma nova encomenda no teu trajeto',
  bookingRequest: 'Novo pedido de reserva',
  proposalReceived: 'Um viajante fez-te uma oferta',
  bookingAccepted: 'A tua reserva foi aceite',
  proposalAccepted: 'A tua oferta foi aceite',
  proofUploaded: 'Está disponível uma foto da entrega',
  receiptConfirmed: 'A entrega está confirmada',
  dispute: 'Um problema comunicado numa reserva',
  wroteToYou: '{name} escreveu-te',
  someone: 'Alguém',
};

// Arabic is not offered yet; it reads French (see frOrEn).
const COPY: Partial<Record<Locale, Copy>> = { fr, en, es, de, nl, it, pt };

/** The site language saved on the account (see lib/email/language.ts), else French. */
export function savedLocale(
  user: { user_metadata?: Record<string, any> | null } | null | undefined
): Locale {
  const saved = user?.user_metadata?.ui_locale;
  return isLocale(saved) ? saved : 'fr';
}

// Replaces in one pass, so a "{n}" typed by a member is never filled in.
const fill = (s: string, v: Record<string, string>) =>
  s.replace(/\{(\w+)\}/g, (whole, k) => v[k] ?? whole);

/** "Paris → Le Caire" somewhere in a text, spelled for the reader. */
function routeIn(text: string, locale: Locale): string | null {
  const longest = (found: string[]) => found.sort((a, b) => b.length - a.length)[0];
  const cities = getAllCities().map((c) => c.city);
  const from = longest(cities.filter((c) => text.includes(`${c} → `)));
  const to = longest(cities.filter((c) => text.includes(` → ${c}`)));
  return from && to ? `${cityDisplayName(from, locale)} → ${cityDisplayName(to, locale)}` : null;
}

/** "Paris → Le Caire", the whole string, any city. */
function localRoute(route: string, locale: Locale): string {
  return route
    .split(' → ')
    .map((c) => cityDisplayName(c, locale))
    .join(' → ');
}

/** « Livres » → “Livres”; "vos clés" and the like → "your parcel". */
function localItem(item: string, generic: string): string {
  const own = item.match(/^« ([\s\S]+) »$/);
  return own ? `“${own[1]}”` : generic;
}

/** Wording written by this app, translated. Null when it is not recognised. */
function readStored(n: Stored, c: Copy, locale: Locale): NotificationText | null {
  const body = n.body ?? '';
  const pair = ([title, text]: string[], v: Record<string, string>) => ({
    title: fill(title, v),
    body: fill(text, v),
  });
  let a: RegExpMatchArray | null;
  let b: RegExpMatchArray | null;

  switch (n.type) {
    // app/api/notify
    case 'proposal_declined':
      a = n.title.match(/^Votre offre sur le trajet (.+) a été refusée$/);
      b = body.match(/^(.+?) n’enverra pas ([\s\S]+) avec vous\./);
      return a && b
        ? pair(c.proposalDeclined, {
            route: localRoute(a[1], locale),
            name: b[1] === fr.sender ? c.sender : b[1],
            item: localItem(b[2], c.thisParcel),
          })
        : null;
    case 'booking_declined':
      a = n.title.match(/^Demande refusée · (.+)$/);
      b = body.match(/^(.+?) ne pourra pas transporter ([\s\S]+)\. (?:Aucun|Rien)/);
      return a && b
        ? pair(c.bookingDeclined, {
            route: localRoute(a[1], locale),
            name: b[1] === fr.traveler ? c.traveler : b[1],
            item: localItem(b[2], c.yourParcel),
          })
        : null;
    // app/api/trip/cancel
    case 'trip_cancelled': {
      a = n.title.match(/^Trajet annulé pour ([\s\S]+)$/);
      b = body.match(/^Le trajet (.+?) a été annulé\. (?:(\d+) autres|(Un autre)|Aucun)/);
      if (!a || !b) return null;
      const t = pair(c.tripCancelled, {
        item: localItem(a[1], c.yourParcel),
        route: localRoute(b[1], locale),
      });
      const others = b[2] ?? (b[3] ? '1' : null);
      return { ...t, body: `${t.body} ${others ? fill(c.others, { n: others }) : c.noOthers}` };
    }
    // app/api/booking/cancel. English until 2026-12-17, whatever the reader.
    case 'booking_cancelled_by_sender': {
      a = n.title.match(/^Envoi annulé : ([\s\S]+)$/) ?? n.title.match(/^([\s\S]+) is no longer being sent$/);
      if (!a) return null;
      const why = body.match(/^(?:L’expéditeur a annulé :|The sender cancelled:) ([\s\S]+)$/);
      const t = pair(c.senderCancelled, {
        item: a[1] === 'A parcel' || a[1] === fr.thisParcel ? c.thisParcel : a[1],
      });
      return why ? { ...t, body: fill(c.senderCancelledNote, { note: why[1] }) } : t;
    }
    // app/api/cron/auto-release. Same: it used to be in English.
    case 'delivery_auto_closed':
      a = n.title.match(/^Livraison clôturée : ([\s\S]+)$/) ?? n.title.match(/^([\s\S]+) is marked delivered$/);
      b = body.match(/(\d+) (?:jours|days)/);
      return a && b
        ? pair(c.autoClosed, {
            item: a[1] === 'Your parcel' || a[1] === fr.yourParcel ? c.yourParcel : a[1],
            n: b[1],
          })
        : null;
    default:
      return null;
  }
}

const TITLE_BY_TYPE: Record<string, keyof Copy> = {
  matching_trip_available: 'matchingTrip',
  matching_request_available: 'matchingRequest',
  booking_request_received: 'bookingRequest',
  proposal_received: 'proposalReceived',
  booking_accepted: 'bookingAccepted',
  proposal_accepted: 'proposalAccepted',
  delivery_proof_uploaded: 'proofUploaded',
  receipt_confirmed: 'receiptConfirmed',
};

export function notificationText(n: Stored, locale: Locale): NotificationText {
  const c = COPY[locale] ?? fr;
  const stored = { title: n.title, body: n.body };
  // French is how they are stored; only the two once written in English need it.
  if (c === fr) {
    return / is (no longer being sent|marked delivered)$/.test(n.title)
      ? readStored(n, fr, 'fr') ?? stored
      : stored;
  }

  const known = readStored(n, c, locale);
  if (known) return known;

  // What the person reporting a problem wrote matters more than its language.
  if (/dispute|litige|problem|probleme/i.test(n.type)) return { title: c.dispute, body: n.body };

  const key = TITLE_BY_TYPE[n.type];
  if (!key) return stored;
  // "Yassine Ichchou · Paris → Casablanca"
  const named = n.body?.match(/^([^·→]+) · ([^·→]+ → [^·→]+)$/);
  return {
    title: c[key] as string,
    body: named
      ? `${named[1] === fr.aTraveler ? c.aTraveler : named[1]} · ${localRoute(named[2], locale)}`
      : routeIn(`${n.body ?? ''} ${n.title}`, locale),
  };
}

/** Title of the push sent with a chat message. */
export function wroteToYou(name: string | null, locale: Locale): string {
  const c = COPY[locale] ?? fr;
  return fill(c.wroteToYou, { name: name || c.someone });
}
