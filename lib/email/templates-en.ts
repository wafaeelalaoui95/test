import { cityDisplayName } from '@/lib/countries';
import { getSiteUrl } from '@/lib/site-url';
import type * as fr from './templates';
import { BRAND, escapeHtml, wrapHtml } from './templates';

// =============================================================================
// English version of every member email
// =============================================================================
// Same function names, same inputs, same content as templates.ts, which holds
// the French originals and the reasoning behind each email (which code goes to
// whom, what must never be said). Change one, change the other. lib/email/index.ts
// picks the right file and refuses to compile if an email is missing here.
//
// Each email is a list of blocks that yields both the HTML and the plain-text
// version, so the two cannot drift. Everything is escaped by the blocks;
// **double asterisks** make bold.
//
// Cities are stored in French and shown in English here (Londres → London).

type In<K extends keyof typeof fr> = (typeof fr)[K] extends (input: infer I) => any ? I : never;

const BASE_URL = getSiteUrl();

const eur = (n: number) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;
const city = (name: string) => cityDisplayName(name, 'en');
const routeOf = (from: string, to: string) => `${city(from)} → ${city(to)}`;
const greet = (firstName: string | null) => (firstName ? `Hello ${firstName},` : 'Hello,');
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const dayMonth = (ymd: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(new Date(`${ymd}T12:00:00Z`));

// ---- blocks -----------------------------------------------------------------

type Block = { html: string; text: string };

const bold = (s: string) =>
  escapeHtml(s).replace(/\*\*(.+?)\*\*/g, `<strong style="color:${BRAND.ink};">$1</strong>`);
const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1');

function para(s: string): Block {
  return {
    html: `<p style="margin:0 0 20px;font-size:15px;color:${BRAND.inkSoft};line-height:1.6;">${bold(s)}</p>`,
    text: plain(s),
  };
}

function small(s: string): Block {
  return {
    html: `<p style="margin:24px 0 0;font-size:13px;color:${BRAND.inkMuted};line-height:1.6;">${bold(s)}</p>`,
    text: plain(s),
  };
}

function heading(s: string): Block {
  return {
    html: `<p style="margin:28px 0 12px;font-size:15px;font-weight:600;color:${BRAND.ink};">${escapeHtml(s)}</p>`,
    text: `${s}:`,
  };
}

function box(inner: string, style: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="${style}margin-bottom:24px;"><tr><td style="padding:18px 20px;">${inner}</td></tr></table>`;
}

/** Label / value pairs: the route, the price. */
function facts(rows: [string, string][], background: string = BRAND.lavenderLight): Block {
  return {
    html: box(
      rows
        .map(
          ([k, v], i) =>
            `<p style="margin:0 0 6px;font-size:13px;color:${BRAND.inkSoft};">${escapeHtml(k)}</p>
             <p style="margin:0 0 ${i === rows.length - 1 ? '0' : '14px'};font-size:16px;font-weight:600;color:${BRAND.ink};line-height:1.5;">${escapeHtml(v)}</p>`
        )
        .join(''),
      `background:${background};border-radius:12px;`
    ),
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
  };
}

type NoteTone = 'plain' | 'lavender' | 'warning' | 'alert';
const NOTE_STYLE: Record<NoteTone, string> = {
  plain: 'background:#FAF7F2;border-radius:12px;',
  lavender: `background:${BRAND.lavenderLight};border-radius:12px;`,
  warning: 'background:#FFF4D6;border:1px solid #F3DE9C;border-radius:12px;',
  alert: `background:${BRAND.alertBg};border-left:4px solid ${BRAND.alert};border-radius:8px;`,
};

/** A titled box. */
function note(title: string, body: string, tone: NoteTone = 'plain'): Block {
  return {
    html: box(
      `<p style="margin:0 0 6px;font-size:15px;font-weight:700;color:${tone === 'alert' ? BRAND.alert : BRAND.ink};line-height:1.5;">${escapeHtml(title)}</p>
       <p style="margin:0;font-size:14px;color:${BRAND.inkSoft};line-height:1.6;">${bold(body)}</p>`,
      NOTE_STYLE[tone]
    ),
    text: `${tone === 'alert' ? title.toUpperCase() : title}\n${plain(body)}`,
  };
}

/** Words a member wrote: escaped as they are, no **bold** markup, line breaks kept. */
function travelerMessage(label: string, message: string): Block {
  return {
    html: box(
      `<p style="margin:0 0 6px;font-size:13px;color:${BRAND.inkSoft};">${escapeHtml(label)}</p>
       <p style="margin:0;font-size:15px;color:${BRAND.ink};line-height:1.6;">“${escapeHtml(message).replace(/\r?\n/g, '<br>')}”</p>`,
      NOTE_STYLE.plain
    ),
    text: `${label}:\n“${message}”`,
  };
}

function code(label: string, value: string, background: string = BRAND.lavenderLight): Block {
  return {
    html: box(
      `<p style="margin:0 0 8px;font-size:12px;color:${BRAND.inkSoft};letter-spacing:0.08em;text-transform:uppercase;font-weight:600;text-align:center;">${escapeHtml(label)}</p>
       <p style="margin:0;font-size:36px;font-weight:700;color:${BRAND.ink};letter-spacing:0.2em;font-family:'SF Mono',Monaco,Consolas,monospace;text-align:center;">${escapeHtml(value)}</p>`,
      `background:${background};border-radius:12px;`
    ),
    text: `${label}: ${value}`,
  };
}

/** Parcels or trips, one card each. */
function cards(items: { title: string; detail: string }[]): Block {
  return {
    html: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:16px;">${items
      .map(
        (i) =>
          `<tr><td style="padding:0 0 8px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${BRAND.lavenderLight};border-radius:12px;"><tr><td style="padding:14px 18px;">
            <p style="margin:0 0 4px;font-size:15px;font-weight:600;color:${BRAND.ink};">${escapeHtml(i.title)}</p>
            <p style="margin:0;font-size:13px;color:${BRAND.inkSoft};line-height:1.6;">${escapeHtml(i.detail)}</p>
          </td></tr></table></td></tr>`
      )
      .join('')}</table>`,
    text: items.map((i) => `- ${i.title}: ${i.detail}`).join('\n'),
  };
}

function button(label: string, url: string): Block {
  return {
    html: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:8px auto 20px;"><tr><td style="background:${BRAND.ink};border-radius:999px;"><a href="${escapeHtml(url)}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">${escapeHtml(label)}</a></td></tr></table>`,
    text: `${label}: ${url}`,
  };
}

function email(input: {
  subject: string;
  preheader: string;
  eyebrow?: string;
  /** mint for good news about a booking, lavender for the rest. */
  eyebrowColor?: string;
  title?: string;
  hello: string;
  blocks: (Block | null | false)[];
  unsubscribeUrl?: string;
}) {
  const blocks = input.blocks.filter((b): b is Block => !!b);
  const content = `
    ${
      input.eyebrow
        ? `<p style="margin:0 0 8px;font-size:13px;color:${input.eyebrowColor ?? BRAND.lavender};font-weight:600;letter-spacing:0.05em;text-transform:uppercase;">${escapeHtml(input.eyebrow)}</p>`
        : ''
    }
    ${
      input.title
        ? `<h1 style="margin:0 0 16px;font-size:24px;font-weight:700;color:${BRAND.ink};letter-spacing:-0.01em;line-height:1.3;">${escapeHtml(input.title)}</h1>`
        : ''
    }
    <p style="margin:0 0 8px;font-size:15px;color:${BRAND.inkSoft};line-height:1.6;">${escapeHtml(input.hello)}</p>
    ${blocks.map((b) => b.html).join('\n')}
    <p style="margin:24px 0 0;font-size:15px;color:${BRAND.inkSoft};">— The Jibly team</p>`;
  return {
    subject: input.subject,
    html: wrapHtml(content, escapeHtml(input.preheader), 'en', input.unsubscribeUrl),
    text: [
      input.hello,
      input.title,
      ...blocks.map((b) => b.text),
      '— The Jibly team',
      input.unsubscribeUrl && `Unsubscribe from these reminders: ${input.unsubscribeUrl}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
  };
}

const identityNotice = () =>
  note(
    'One step before you accept: verify your identity',
    'Before you can accept, you need to verify your identity with Stripe: ID document + selfie, about 2 minutes, free and encrypted. The button below takes you there.',
    'warning'
  );

// ---- offers and bookings ----------------------------------------------------

export function senderGotProposalEmail(input: In<'senderGotProposalEmail'>) {
  const traveler = input.travelerFirstName || 'A traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  const message = input.travelerMessage?.trim();
  return email({
    subject: `${traveler} can carry your parcel · ${route}`,
    preheader: `An offer on your request ${route}`,
    title: `${traveler} can carry your parcel`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`Good news: ${input.travelerFirstName || 'a traveler'} saw your request and agrees to carry ${input.itemLabel} at the price you set.`),
      !!message && travelerMessage(input.travelerFirstName ? `Message from ${input.travelerFirstName}` : 'Their message', message),
      button(`Accept and pay ${eur(input.amountToPay)}`, `${BASE_URL}/me?tab=sends&pay=${input.bookingId}`),
      small(`Once you accept, chat directly with ${input.travelerFirstName || 'the traveler'} on Jibly.`),
    ],
  });
}

export function travelerGotBookingEmail(input: In<'travelerGotBookingEmail'>) {
  const sender = input.senderFirstName || 'A sender';
  const route = routeOf(input.pickupCity, input.destinationCity);
  const idReq = !!input.identityRequired;
  const title = idReq ? `${sender} would like to book your trip` : `${sender} booked your trip`;
  const rows: [string, string][] = [['Route', route], ['You will receive', eur(input.travelerReceives)]];
  if (input.itemDescription) rows.push(['Contents', input.itemDescription]);
  return email({
    subject: idReq ? `Good news: ${title} · ${route}` : `${title} · ${route}`,
    preheader: idReq ? `Verify your identity to accept the booking on ${route}` : `New booking on your trip ${route}`,
    eyebrow: idReq ? 'Good news' : 'New booking',
    eyebrowColor: BRAND.mint,
    title,
    hello: greet(input.travelerFirstName),
    blocks: [
      para(`${sender} would like you to carry a parcel on your trip. The payment is already on hold: it is paid to you after delivery.`),
      facts(rows, '#E6F5EE'),
      idReq && identityNotice(),
      button(
        idReq ? 'Verify my identity and accept' : 'View the booking',
        idReq ? `${BASE_URL}/me?booking=${input.bookingId}` : `${BASE_URL}/me`
      ),
      small(`Once the booking is accepted, you can message ${input.senderFirstName || 'the sender'} to agree on where and when to collect the parcel.`),
    ],
  });
}

// SECURITY: no code here. The sender's delivery code goes out after pickup.
export function bookingConfirmedSenderEmail(input: In<'bookingConfirmedSenderEmail'>) {
  const traveler = input.travelerFirstName || 'The traveler';
  const mid = input.travelerFirstName || 'the traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  return email({
    subject: `Confirmed · ${route} · ${traveler} is carrying your parcel`,
    preheader: `${traveler} accepted: here is how the handover works`,
    eyebrow: 'Confirmed',
    eyebrowColor: BRAND.mint,
    title: `${traveler} is carrying your parcel`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`It’s confirmed. For now there is only one code for this booking, and it isn’t yours: ${mid} has it. There is nothing for you to do until you hand over the parcel.`),
      note(
        'When you hand over the parcel',
        `${traveler} gives you a code. Enter it in the app: it is your proof that the parcel left your hands, and the only code you need for now.`,
        'lavender'
      ),
      para('**Your delivery code will come later**: we email it to you as soon as the parcel has been collected, not before. It is the code to give on arrival, once the parcel has been received. One code at a time, each when it is needed.'),
      facts([['Route', route], ['Amount paid', eur(input.proposedPrice)]], '#FAF7F2'),
      button('View my parcels', `${BASE_URL}/me`),
      small(`If someone else is receiving the parcel in ${city(input.destinationCity)}, let them know now that you will be sending them a code. You will have it to pass on once the parcel is on its way.`),
    ],
  });
}

// SECURITY: the delivery code goes to the recipient side only.
export function pickupConfirmedSenderEmail(input: In<'pickupConfirmedSenderEmail'>) {
  const traveler = input.travelerFirstName || 'The traveler';
  const mid = input.travelerFirstName || 'the traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  return email({
    subject: `Parcel collected · ${route} · delivery code ${input.code}`,
    preheader: `${traveler} collected your parcel: here is your delivery code`,
    eyebrow: 'On its way',
    eyebrowColor: BRAND.mint,
    title: `${traveler} has collected your parcel`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`The handover is recorded. Here is your **delivery code**, the second and last one. It is to be given to ${mid} in ${city(input.destinationCity)}, once the parcel has actually been received. That is what records the delivery.`),
      note(
        'If someone else is receiving the parcel, send them this code now.',
        `They have no way of getting it themselves. Without it, ${mid} and your recipient will be standing face to face, parcel in hand, unable to complete the delivery.`,
        'alert'
      ),
      code('Delivery code', input.code),
      para('Only give it once the parcel is in hand. Giving it too early records a delivery that has not happened.'),
      button('View my parcels', `${BASE_URL}/me`),
    ],
  });
}

export function purchaseReportedSenderEmail(input: In<'purchaseReportedSenderEmail'>) {
  const traveler = input.travelerFirstName || 'The traveler';
  const mid = input.travelerFirstName || 'the traveler';
  const item = input.itemTitle || 'your item';
  const change = Math.max(0, Math.round((input.budgetEur - input.paidEur) * 100) / 100);
  return email({
    subject: `Item bought · ${eur(input.paidEur)} · delivery code ${input.code}`,
    preheader: `${traveler} bought ${item}: here is your delivery code`,
    eyebrow: 'Item bought',
    eyebrowColor: BRAND.mint,
    title: `${traveler} bought ${item}`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(
        `Price paid: **${eur(input.paidEur)}** (receipt available on Jibly). ${
          change > 0
            ? `The remaining ${eur(change)} of your budget will be refunded to you on delivery.`
            : 'The price matches your budget.'
        }`
      ),
      para(`Here is your **delivery code**. It is to be given to ${mid} in ${city(input.destinationCity)}, once the item has actually been received. That is what records the delivery. If someone else is receiving it, send them this code.`),
      code('Delivery code', input.code),
      para('Only give it once the item is in hand. Giving it too early records a delivery that has not happened.'),
      button('View the receipt', `${BASE_URL}/me`),
    ],
  });
}

// SECURITY: never the delivery code here — it releases the traveler's payment.
export function bookingConfirmedTravelerEmail(input: In<'bookingConfirmedTravelerEmail'>) {
  const sender = input.senderFirstName || 'the sender';
  const route = routeOf(input.pickupCity, input.destinationCity);
  const title = input.offerAccepted
    ? `${input.senderFirstName || 'The sender'} accepted your offer`
    : 'It’s confirmed';
  return email({
    subject: input.offerAccepted
      ? `${title} · ${route}`
      : `Confirmed · ${route} · handover code ${input.code}`,
    preheader: `You are carrying a parcel for ${sender}: agree on the meeting place in the Jibly chat`,
    eyebrow: 'Confirmed',
    eyebrowColor: BRAND.mint,
    title,
    hello: greet(input.travelerFirstName),
    blocks: [
      para(`${input.offerAccepted ? 'Good news: the payment is made and the booking is confirmed. ' : ''}**Talk directly with ${sender} in the Jibly chat to agree on the meeting place and time for handing over the parcel.**`),
      para(`You are carrying a parcel for ${sender}. Here is your **handover code**. Give it to ${sender} when the parcel is handed to you: it is the proof that the handover took place. Only share it once the parcel is in your hands.`),
      code('Handover code', input.code, '#E6F5EE'),
      facts([['Route', route], ['You will receive', eur(input.travelerReceives)]], '#FAF7F2'),
      button(input.senderFirstName ? `Message ${input.senderFirstName}` : 'Open the chat', `${BASE_URL}/me?chat=${input.bookingId}`),
      small('**On arrival**, the person receiving the parcel gives you a second code: the delivery code. Enter it in the app to release your payment. Keep your handover code to yourself until you collect the parcel.'),
    ],
  });
}

// ---- reminders --------------------------------------------------------------

export function requestDateReachedEmail(input: In<'requestDateReachedEmail'>) {
  const route = routeOf(input.pickupCity, input.destinationCity);
  return email({
    subject: `Still need to send ${input.itemLabel}? · ${route}`,
    preheader: `Your request ${route} reached its date without a traveler`,
    eyebrow: 'Still looking?',
    title: 'Nobody has taken your parcel yet',
    hello: greet(input.senderFirstName),
    blocks: [
      para(`The date you set for ${input.itemLabel} has arrived, and no traveler has taken it on. After today, travelers no longer see your request: if you still need to send it, choose a new date and your request will be back online.`),
      facts([['Route', route], ['Your budget', eur(input.budget)]], '#FAF7F2'),
      button('Change the date', `${BASE_URL}/me?tab=sends`),
      small('Found another solution? Delete the request from the same screen and we will stop showing it. This is the only reminder we will send you about it.'),
    ],
  });
}

// Carries no code on purpose: the sender does not have theirs yet.
export function codeHandoverReminderEmail(input: In<'codeHandoverReminderEmail'>) {
  const traveler = input.travelerFirstName || 'Your traveler';
  const mid = input.travelerFirstName || 'your traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  return email({
    subject: `Tomorrow · ${route} · who is receiving your parcel?`,
    preheader: `${traveler} leaves tomorrow: check who is receiving the parcel`,
    eyebrow: 'Tomorrow',
    title: `${traveler} leaves tomorrow`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`Your parcel travels tomorrow on the route ${route}. One thing to check this evening.`),
      note(
        `If someone else is receiving the parcel in ${city(input.destinationCity)}, make sure you can reach them quickly.`,
        `They need a delivery code from you, and have no way of getting it themselves. They give it to ${mid} once the parcel is in their hands: that is what records the delivery.`,
        'alert'
      ),
      note(
        'When you will get the code',
        `We email it to you as soon as you have handed the parcel to ${mid} and confirmed the handover in the app, not before: that way you only ever have one code to keep track of. Forward it to the person receiving the parcel as soon as you get it.`,
        'lavender'
      ),
      para('They should only give it once the parcel is really in hand: the code confirms receipt, and giving it too early records a delivery that has not happened. If you are receiving the parcel yourself, there is nothing to do.'),
      button('View my parcels', `${BASE_URL}/me`),
    ],
  });
}

export function tripDepartureReminderEmail(input: In<'tripDepartureReminderEmail'>) {
  const route = routeOf(input.departureCity, input.arrivalCity);
  const n = input.parcels.length;
  const toCollect = input.parcels.filter((p) => !p.collected).length;
  const allInHand = toCollect === 0;
  const parcels = plural(n, 'the parcel', `the ${n} parcels`);
  const intro = allInHand
    ? plural(
        n,
        'You already have the parcel you were given: remember to pack it.',
        'You already have the parcels you were given: remember to pack them.'
      )
    : toCollect === n
    ? plural(
        n,
        'Someone is counting on you to collect this parcel before you leave, and take it with you.',
        'Several people are counting on you to collect these parcels before you leave, and take them with you.'
      )
    : 'Collect the parcels you don’t have yet, then pack them all.';
  const codeGiver = (n === 1 && input.parcels[0].senderName) || 'the sender';
  return email({
    subject: `Tomorrow · ${route} · don’t forget ${parcels}`,
    preheader: allInHand
      ? `You leave tomorrow on ${route}: remember to take ${parcels}`
      : `You leave tomorrow on ${route}: ${plural(n, 'one parcel', `${n} parcels`)} to collect and take with you`,
    eyebrow: 'Tomorrow',
    title: `Don’t forget ${parcels}`,
    hello: greet(input.travelerFirstName),
    blocks: [
      para(`You leave on ${input.departureDate} on the route ${route}${input.flightNumber ? ` (flight ${input.flightNumber})` : ''}. ${intro}`),
      cards(
        input.parcels.map((p) => ({
          title: p.itemLabel,
          detail: `From ${p.senderName || 'the sender'} · ${
            p.collected ? 'already with you: to pack in your luggage' : `to collect in ${city(p.pickupCity)}`
          }`,
        }))
      ),
      para(`When you hand over ${plural(n, 'the parcel', 'each parcel')} on arrival, enter in the app the code that ${codeGiver} or their contact gives you. You are paid once the delivery is confirmed.`),
      button('View my trip', `${BASE_URL}/me`),
      small(
        allInHand
          ? `Something came up? Let ${plural(n, 'the sender', 'the senders')} know this evening from your account.`
          : `Have your plans changed, and you can no longer carry ${plural(n, 'it', 'them')}? Cancel the trip from your account this evening rather than tomorrow: ${plural(n, 'the sender is', 'the senders are')} refunded immediately and we help them find someone else.`
      ),
    ],
  });
}

export function offerWaitingReminderEmail(input: In<'offerWaitingReminderEmail'>) {
  const one = input.offerCount <= 1;
  const name = input.travelerFirstName;
  const item = input.itemLabel ? `“${input.itemLabel}”` : 'your parcel';
  const when = `${input.isToday ? 'today' : 'tomorrow'}, ${dayMonth(input.requestDate)}`;
  const subject = one
    ? 'A traveler is waiting for your answer'
    : `${input.offerCount} travelers are waiting for your answer`;
  const news = one
    ? `Good news: ${name ?? 'a traveler'} offered to carry it, and the offer is still waiting for you.`
    : `Good news: ${input.offerCount} travelers offered to carry it, and their offers are still waiting for you.`;
  return email({
    subject,
    preheader: news,
    eyebrow: subject,
    title: input.isToday ? 'Your parcel can still leave today' : 'Your parcel can still leave on time',
    hello: greet(input.senderFirstName),
    blocks: [
      para(`You wanted to send ${item} from ${city(input.pickupCity)} to ${city(input.destinationCity)} before ${when}.`),
      para(`**${news}**`),
      para(
        one
          ? `If it suits you, accept it and pay online: your booking is confirmed right away. If you no longer need it, you can also decline it, so that ${name ?? 'the traveler'} knows.`
          : 'If one of them suits you, accept it and pay online: your booking is confirmed right away. If you no longer need them, you can also decline them, so that the travelers know.'
      ),
      button(one && name ? `View ${name}’s offer` : one ? 'View the offer' : 'View the offers', `${BASE_URL}/me?tab=sends`),
      para('Any questions? Write to us at contact@jibly.io, we will be happy to help.'),
    ],
  });
}

// ---- cancellations and refusals ---------------------------------------------

type AltTrip = In<'tripCancelledSenderEmail'>['alternatives'][number];

function otherTravelers(list: AltTrip[], route: string): Block[] {
  if (!list.length) {
    return [
      para(`No other traveler is listed on ${route} at the moment. New trips are published every day, and you can also post your parcel as a request so that the next traveler going that way can find you.`),
    ];
  }
  return [
    heading(plural(list.length, 'Another traveler on your route', 'Other travelers on your route')),
    cards(
      list.map((a) => ({
        title: routeOf(a.departureCity, a.arrivalCity),
        detail: `${a.travelerFirstName || 'A traveler'} · ${a.departureDate} · from ${eur(a.compensationMin)}`,
      }))
    ),
  ];
}

const HOLD_RELEASED =
  '**You have not been charged.** The hold on your card has been released: if your bank still shows it, it will disappear within a few days.';

export function tripCancelledSenderEmail(input: In<'tripCancelledSenderEmail'>) {
  const traveler = input.travelerFirstName || 'Your traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  const amount = eur((input.refund?.amountCents ?? 0) / 100);
  const money = !input.refund
    ? null
    : input.refund.kind === 'released'
    ? HOLD_RELEASED
    : input.refund.kind === 'refunded'
    ? `**We are refunding you ${amount}.** It goes back to the card you paid with, usually within 5 to 10 days depending on your bank.`
    : `**Your ${amount} refund is in progress.** The automatic refund did not go through, so a member of our team is completing it by hand. You will receive a confirmation once it is done.`;
  return email({
    subject: `${traveler} cancelled · your parcel ${route} will not be carried`,
    preheader: `The trip that was to carry ${input.itemLabel} was cancelled: here is what happens next`,
    eyebrow: 'Trip cancelled',
    title: `${traveler} can no longer carry ${input.itemLabel}`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`The trip ${route} on ${input.departureDate} was cancelled, so your parcel will not be carried. ${input.reasonLine}`),
      !!input.note && note('Their message', `“${input.note}”`),
      !!money && para(money),
      ...otherTravelers(input.alternatives, route),
      button('Find another traveler', input.searchUrl),
      small('There is nothing for you to do about the cancelled booking: it is already closed on your side. You have not been charged anything for it beyond what is stated above.'),
    ],
  });
}

export function proposalDeclinedTravelerEmail(input: In<'proposalDeclinedTravelerEmail'>) {
  const sender = input.senderFirstName || 'The sender';
  const route = routeOf(input.pickupCity, input.destinationCity);
  const alts = input.alternatives;
  return email({
    subject: `Offer declined · ${route}`,
    preheader: `Your offer on ${route} was not selected`,
    eyebrow: 'Offer declined',
    title: `${sender} will not be sending ${input.itemLabel} with you`,
    hello: greet(input.travelerFirstName),
    blocks: [
      para(`Your offer on ${route} was declined. Nothing was charged and you owe nothing: you are free of any commitment.`),
      para('Senders sometimes change their plans, find another solution or simply choose someone else. It says nothing about your profile.'),
      ...(alts.length
        ? [
            heading(plural(alts.length, 'Another parcel on your route', 'Other parcels on your route')),
            cards(
              alts.map((a) => ({
                title: a.itemLabel,
                detail: `${routeOf(a.pickupCity, a.destinationCity)} · before ${a.byDate} · ${eur(a.budget)}`,
              }))
            ),
          ]
        : [
            para(`No other parcel is waiting on ${route} at the moment. New parcels are posted every day, and your trip stays online: a sender can still book it directly.`),
          ]),
      button('View parcels to carry', `${BASE_URL}/voyager`),
    ],
  });
}

export function bookingDeclinedSenderEmail(input: In<'bookingDeclinedSenderEmail'>) {
  const traveler = input.travelerFirstName || 'The traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  return email({
    subject: `Request declined · ${route}`,
    preheader: `${traveler} cannot carry your parcel: here is what happens next`,
    eyebrow: 'Request declined',
    title: `${traveler} cannot carry ${input.itemLabel}`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`Your booking request on ${route} was not accepted.`),
      para(input.holdReleased ? HOLD_RELEASED : '**You have not been charged.**'),
      para('Travelers sometimes have little space, a change of plans or a limit on the type of item. It says nothing about your profile.'),
      ...otherTravelers(input.alternatives, route),
      button('Find another traveler', input.searchUrl),
    ],
  });
}

// ---- delivery ---------------------------------------------------------------

export function deliveryProvedEmail(input: In<'deliveryProvedEmail'>) {
  const traveler = input.travelerFirstName || 'Your traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  return email({
    subject: `${traveler} delivered ${input.itemLabel} · ${route}`,
    preheader: `A photo of your parcel ${route}`,
    eyebrow: 'Delivered',
    title: `${traveler} delivered ${input.itemLabel}`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`${traveler} sent a photo of your parcel ${route}${input.receiverName ? ` and says it was handed to ${input.receiverName}` : ''}.`),
      button('View the photo', `${BASE_URL}/me?booking=${input.bookingId}`),
    ],
  });
}

export function deliveryAutoClosedEmail(input: In<'deliveryAutoClosedEmail'>) {
  const traveler = input.travelerFirstName || 'Your traveler';
  const mid = input.travelerFirstName || 'your traveler';
  const route = routeOf(input.pickupCity, input.destinationCity);
  return email({
    subject: `Delivery closed · ${input.itemLabel} · ${route}`,
    preheader: 'No problem reported: the delivery closed automatically',
    eyebrow: 'Closed',
    title: 'Your delivery is closed',
    hello: greet(input.senderFirstName),
    blocks: [
      para(`${traveler} proved the delivery of ${input.itemLabel} (${route}) ${input.days} days ago and no problem was reported, so the delivery closed automatically and ${mid} has been paid.`),
      note(
        'Is something wrong?',
        'Tell us anyway. Report a problem from the parcel in your account: the payment has gone out, but a parcel that never arrived is still something we need to know about and deal with.'
      ),
      button('View this parcel', `${BASE_URL}/me?booking=${input.bookingId}`),
      small(`You can now leave a review for ${mid}: it is what the next sender on this route will read.`),
    ],
  });
}

// ---- matches and prices -----------------------------------------------------

export function tripMatchSenderEmail(input: In<'tripMatchSenderEmail'>) {
  const from = city(input.tripDepartureCity);
  const to = city(input.tripArrivalCity);
  const pickup = city(input.requestPickupCity);
  const route = `${from} → ${to}`;
  const date = dayMonth(input.tripDate);
  const nearby = input.tier === 'nearby';
  const late = !nearby && input.daysLate > 0;
  const days = `${input.daysLate} ${plural(input.daysLate, 'day', 'days')}`;
  const traveler = input.travelerFirstName ?? 'A traveler';
  const item = input.itemLabel ? `“${input.itemLabel}”` : 'your parcel';
  const title = late
    ? `${traveler} is traveling ${route} on ${date}, ${days} after your date`
    : nearby
    ? `${traveler} is leaving ${from} for ${to} on ${date}`
    : `${traveler} is traveling ${route} on ${date}`;
  return email({
    subject: late
      ? `Better late than never: a traveler is going ${route} on ${date}`
      : nearby
      ? `A traveler is leaving ${from} for ${to}`
      : `A traveler on your route ${route}`,
    preheader: title,
    eyebrow: late ? 'Better late than never' : nearby ? 'A traveler near you' : 'A traveler on your route',
    title,
    hello: greet(input.senderFirstName),
    blocks: [
      para(
        late
          ? `You wanted to send ${item} from ${pickup} to ${to} before ${dayMonth(input.requestDate)}. This traveler is making exactly that trip, ${days} later. If your parcel can wait a little longer, better late than never!`
          : nearby
          ? `You are waiting for someone to carry ${item} from ${pickup} to ${to}. Nobody is leaving from ${pickup} for now, but this traveler is leaving from ${from}. If you can get your parcel to ${from} before they leave, they can take it.`
          : `You are waiting for someone to carry ${item} from ${pickup} to ${to}. This traveler is making exactly that trip.`
      ),
      para(`**${late ? 'Still interested? Book the trip.' : nearby ? 'Interested?' : 'Would you like them to carry your parcel?'}**`),
      button('View the trip and book', `${BASE_URL}${input.bookUrlPath}`),
      small(
        late
          ? 'If you no longer need it, simply ignore this email.'
          : 'If this trip doesn’t suit you, simply ignore this email: your request stays online.'
      ),
    ],
  });
}

export function priceNegotiationEmail(input: In<'priceNegotiationEmail'>) {
  const route = routeOf(input.pickupCity, input.destinationCity);
  const item = input.itemLabel ? ` (“${input.itemLabel}”)` : '';
  const amount = eur(input.amount);
  const idReq = input.kind === 'offer_to_traveler' && !!input.identityRequired;
  const who = input.otherFirstName ?? (input.kind === 'offer_to_traveler' ? 'A sender' : 'The traveler');

  const copy =
    input.kind === 'offer_to_traveler'
      ? {
          label: 'New price offer',
          title: `${who} offers you ${amount}`,
          amountLabel: 'You will receive',
          body: `${who} would like you to carry a parcel${item} on ${route} and suggests a different price. Their payment is already on hold on their card; nothing has been charged yet.`,
          next: input.canCounter
            ? 'You can accept, decline, or make one counter-offer.'
            : 'You can accept or decline.',
          cta: 'Answer the offer',
        }
      : input.kind === 'counter_to_sender'
      ? {
          label: 'Counter-offer',
          title: `${who} suggests ${amount}`,
          amountLabel: 'Total price suggested',
          body: `For your parcel${item} on ${route}, ${input.otherFirstName ?? 'the traveler'} is making you a counter-offer of ${amount} (Jibly fee included). Your previous payment authorization was cancelled.`,
          next: input.canCounter
            ? 'You can accept it by paying, decline it, or suggest one last price.'
            : 'You can accept it by paying (the booking is then confirmed), or decline it.',
          cta: 'View the counter-offer',
        }
      : {
          label: 'Offer declined',
          title: `${who} did not accept your price`,
          amountLabel: 'Price offered',
          body: `${who} declined your offer of ${amount} on ${route}. Nothing was charged: the hold on your card has been released.`,
          next: 'Your request stays visible: other travelers can still make you an offer.',
          cta: 'View my parcels',
        };

  const rows: [string, string][] = [['Route', route], [copy.amountLabel, amount]];
  if (input.kind === 'offer_to_traveler' && input.senderTotal != null) {
    rows.push(['The sender pays, Jibly fee included', eur(input.senderTotal)]);
  }
  return email({
    subject: idReq ? `Good news: ${copy.title} · ${route}` : `${copy.title} · ${route}`,
    preheader: copy.body,
    eyebrow: copy.label,
    title: copy.title,
    hello: greet(input.recipientFirstName),
    blocks: [
      para(copy.body),
      facts(rows),
      para(copy.next),
      idReq && identityNotice(),
      button(copy.cta, `${BASE_URL}${input.path}`),
    ],
  });
}

// ---- sent by hand from /admin -----------------------------------------------

export function tripReminderBroadcastEmail(input: In<'tripReminderBroadcastEmail'>) {
  return email({
    subject: 'Traveling soon? Add your next flights on Jibly',
    preheader: 'Every flight you add can help a sender, and earn you a little.',
    eyebrow: 'Quick reminder',
    title: 'Add all your upcoming flights on Jibly',
    hello: greet(input.firstName),
    unsubscribeUrl: input.unsubscribeUrl,
    blocks: [
      para('Do you have a trip planned in the coming weeks or months? Add it to Jibly now, even if it is still a long way off.'),
      para('Every trip you publish is visible to senders looking for someone on that route. They can ask you to carry their parcel, and you earn money with the kilos you don’t use.'),
      para('Several trips planned? Add them all: every flight is one more chance to be contacted.'),
      button('Add a flight', `${BASE_URL}/voyager`),
      small('It takes a minute.'),
    ],
  });
}

// Plain links rather than buttons, as in French: Gmail files it better.
export function winterHolidaysBroadcastEmail(input: In<'winterHolidaysBroadcastEmail'>) {
  const line = (title: string, body: string, cta: string, url: string): Block => ({
    html: `<p style="margin:0 0 14px;font-size:15px;color:${BRAND.inkSoft};line-height:1.6;"><strong style="color:${BRAND.ink};">${escapeHtml(title)}</strong> ${escapeHtml(body)} <a href="${url}" style="color:${BRAND.lavender};font-weight:600;text-decoration:underline;">${escapeHtml(cta)}</a></p>`,
    text: `${title} ${body}\n${cta}: ${url}`,
  });
  return email({
    subject: 'The winter holidays are coming: are you traveling?',
    preheader: 'Your spare kilos can make someone happy this holiday season.',
    title: 'The winter holidays are coming: are you traveling?',
    hello: greet(input.firstName),
    unsubscribeUrl: input.unsubscribeUrl,
    blocks: [
      para('The end-of-year holidays are just around the corner, and with them the suitcases, the reunions and the gifts for the whole family. 🎄'),
      line('Are you traveling?', 'Add your flight, your spare kilos can help someone out.', 'Add my flight', `${BASE_URL}/voyager`),
      line('Sending a gift?', 'Many travelers are leaving in December, now is the time.', 'Send a parcel', `${BASE_URL}/envoyer`),
      para('The whole Jibly team wishes you very happy holidays and safe travels!'),
    ],
  });
}

export function unfinishedPaymentEmail(input: In<'unfinishedPaymentEmail'>) {
  const route =
    input.pickupCity && input.destinationCity
      ? ` from ${city(input.pickupCity)} to ${city(input.destinationCity)}`
      : '';
  const withWho = input.travelerFirstName ? ` with ${input.travelerFirstName}` : '';
  const lead = 'With Jibly, send your parcels with peace of mind.';
  const points: [string, string][] = [
    ['Verified identities', 'so you know who you are trusting with your parcel.'],
    ['Secure payment', 'so you can book with confidence.'],
    ['Personal support', 'our team is available throughout your delivery.'],
  ];
  return email({
    subject: 'Your booking was not completed',
    preheader: lead,
    hello: greet(input.firstName),
    blocks: [
      para(`You recently started booking the delivery of your parcel${route}${withWho}, but your booking has not been completed yet.`),
      para(`**${lead}**`),
      para('We designed our platform to make sending parcels between individuals simpler, more affordable and safer:'),
      {
        html: `<ul style="margin:0 0 14px;padding-left:20px;font-size:15px;color:${BRAND.inkSoft};line-height:1.6;">${points
          .map(([k, v]) => `<li style="margin:0 0 6px;">${bold(`**${k}**: ${v}`)}</li>`)
          .join('')}</ul>`,
        text: points.map(([k, v]) => `- ${k}: ${v}`).join('\n'),
      },
      para('A question, a doubt or a problem with your booking? Email us at contact@jibly.io.'),
      button(
        input.resumePath ? 'Complete my booking' : 'View available trips',
        `${BASE_URL}${input.resumePath ?? '/'}`
      ),
      para('See you soon on Jibly!'),
    ],
  });
}

export function payoutBankRefusedEmail(input: In<'payoutBankRefusedEmail'>) {
  return email({
    subject: 'Your transfer could not be completed',
    preheader: 'Check your bank details to get paid.',
    title: 'Your bank details need checking',
    hello: greet(input.firstName),
    blocks: [
      para(`Your bank refused the transfer of ${eur(input.amountEur)} for your delivery. Most often, the account number or the account holder’s name does not match.`),
      para('Your money is safe. Check your bank details and we will restart the transfer automatically.'),
      button('Check my details', `${BASE_URL}/me?tab=payouts`),
    ],
  });
}

// ---- cancellation and refund, sender side ------------------------------------

export function bookingCancelledBySenderEmail(input: In<'bookingCancelledBySenderEmail'>) {
  const route = routeOf(input.pickupCity, input.destinationCity);
  const amount = eur(input.amountCents / 100);
  const reasonLine =
    input.reason === 'traveller_unresponsive'
      ? ' You told us the traveler was not responding: that is the reason we have recorded.'
      : input.reason === 'handover_not_agreed'
      ? ' You told us you could not agree on the handover with the traveler: that is the reason we have recorded.'
      : '';
  return email({
    subject: `Cancellation confirmed · ${route}`,
    preheader: `Your booking ${route} is cancelled: here is what happens next`,
    eyebrow: 'Booking cancelled',
    title: 'Your cancellation is confirmed',
    hello: greet(input.senderFirstName),
    blocks: [
      para(`We confirm that your booking for ${input.itemLabel} (${route}) is cancelled.${reasonLine}`),
      input.money === 'hold_released' && note('You have not been charged.', 'The hold on your card has been released: if your bank still shows it, it will disappear within a few days.', 'lavender'),
      input.money === 'under_review' &&
        note(
          `Your ${amount} payment is under review.`,
          'The traveler had already accepted your parcel, so the refund is not automatic: our team is reviewing the cancellation and will get back to you. If a refund is made, you will receive a confirmation email.',
          'lavender'
        ),
      button('View my booking', input.bookingUrl),
      small('A question, or something to send us? Just reply to this email.'),
    ],
  });
}

export function refundIssuedSenderEmail(input: In<'refundIssuedSenderEmail'>) {
  const route = routeOf(input.pickupCity, input.destinationCity);
  const amount = eur(input.refundedCents / 100);
  const partial = input.refundedCents < input.paidCents;
  return email({
    subject: `Refund of ${amount} issued`,
    preheader: `${amount} is on its way back to your card within 5 to 10 business days`,
    eyebrow: 'Refund issued',
    eyebrowColor: BRAND.mint,
    title: `We have refunded you ${amount}`,
    hello: greet(input.senderFirstName),
    blocks: [
      para(`Your booking for ${input.itemLabel} (${route}) has been refunded.`),
      facts([
        ['Amount', `${partial ? `${amount} (of ${eur(input.paidCents / 100)} paid)` : amount} to the card you paid with`],
        ['Timing', '5 to 10 business days, depending on your bank'],
      ]),
      button('View my booking', input.bookingUrl),
      small('Not seeing it after that? Reply to this email and we will check with you.'),
    ],
  });
}
