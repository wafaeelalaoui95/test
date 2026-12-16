'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Loader2, Search, Image as ImageIcon, ExternalLink, ArrowRight, Clock, Copy, Check } from 'lucide-react';
import { CATEGORY_LABELS, STATUS_LABELS, DisputeDecision } from '@/components/AdminDisputes';
import { BookingRefund } from '@/components/BookingRefund';
import { isDisputeSettled } from '@/lib/disputes';
import type { Status, Step } from '@/lib/admin-transactions';

// =============================================================================
// AdminTransactions — every booking, what it needs, and what is behind it
// =============================================================================
// Opens on « À traiter »: only bookings a human has to act on, each saying what
// to do (lib/admin-transactions.ts decides). Opening a row shows what an
// operator actually uses — the people, the parcel, the money, the photos, the
// chat. Every stored column is still there, closed, under « Détails techniques »:
// those with a French label first, the rest under their raw name.

export type Row = {
  id: string;
  createdAt: string;
  route: string;
  item: string | null;
  euros: number | null;
  paid: boolean;
  senderName: string | null;
  travelerName: string | null;
  hasPhoto: boolean;
  status: Status;
  step: Step;
};
type Detail = {
  booking: Record<string, any>;
  status: Status;
  step: Step;
  bank: 'ready' | 'checking' | 'rejected' | 'missing' | null;
  travelerEuros: number;
  refundableEuros: number;
  refundBlocked: string | null;
  sender: Record<string, any> | null;
  traveler: Record<string, any> | null;
  trip: Record<string, any> | null;
  request: Record<string, any> | null;
  attestations: Record<string, any>[];
  disputes: Record<string, any>[];
  reviews: Record<string, any>[];
  offers: Record<string, any>[];
  messages: Record<string, any>[];
  signed: Record<string, string>;
};

const LABELS: Record<string, string> = {
  id: 'Identifiant',
  created_at: 'Créée le',
  updated_at: 'Modifiée le',
  status: 'Statut (base)',
  sender_id: 'Expéditeur (id)',
  traveler_user_id: 'Voyageur (id)',
  traveler_trip_id: 'Trajet (id)',
  shipping_request_id: 'Demande (id)',
  user_id: 'Utilisateur (id)',
  item_category: 'Catégorie',
  item_title: 'Objet',
  item_description: 'Description',
  photo_url: 'Photo du colis',
  proposed_price: 'Rémunération voyageur (€)',
  original_price: 'Prix initial (€)',
  price_pending_by: 'Contre-offre en attente de',
  price_updated_at: 'Prix modifié le',
  sender_countered: 'Contre-offre de l’expéditeur',
  traveler_countered: 'Contre-offre du voyageur',
  pickup_city: 'Départ',
  destination_city: 'Arrivée',
  initiated_by: 'Initiée par',
  traveler_message: 'Message du voyageur',
  payment_intent_id: 'Paiement Stripe',
  payment_status: 'Statut du paiement',
  payment_amount: 'Montant payé',
  refunded_amount: 'Montant remboursé',
  transfer_id: 'Virement au voyageur (Stripe)',
  pickup_code: 'Code de remise',
  delivery_code: 'Code de livraison',
  pickup_confirmed_at: 'Remise confirmée le',
  pickup_confirmed_by: 'Remise confirmée par (id)',
  received_confirmed_at: 'Livraison confirmée le',
  auto_released_at: 'Libérée automatiquement le',
  delivery_proof_url: 'Preuve de livraison',
  delivery_proof_uploaded_at: 'Preuve envoyée le',
  delivery_proof_receiver_name: 'Nom de la personne qui a reçu',
  delivery_proof_notes: 'Note de livraison',
  cancelled_at: 'Annulée le',
  cancellation_reason: 'Raison de l’annulation',
  cancellation_note: 'Précision sur l’annulation',
  cancelled_by: 'Annulée par (id)',
  departure_date: 'Date de départ',
  arrival_date: 'Date d’arrivée',
  desired_delivery_date: 'Date souhaitée',
  departure_city: 'Ville de départ',
  arrival_city: 'Ville d’arrivée',
  departure_country: 'Pays de départ',
  arrival_country: 'Pays d’arrivée',
  available_space: 'Espace disponible',
  space: 'Espace',
  size: 'Taille',
  parcel_size: 'Taille du colis',
  weight_kg: 'Poids (kg)',
  declared_value: 'Valeur déclarée (€)',
  urgency: 'Urgence',
  accepted_categories: 'Catégories acceptées',
  notes: 'Notes',
  description: 'Description',
  full_name: 'Nom',
  email: 'E-mail',
  phone: 'Téléphone',
  city: 'Ville',
  country: 'Pays',
  bio: 'Bio',
  avatar_url: 'Photo de profil',
  verification_level: 'Niveau de vérification',
  identity_verified_at: 'Identité vérifiée le',
  rating: 'Note',
  trips_completed: 'Trajets terminés',
  stripe_account_id: 'Compte Stripe Connect',
  stripe_customer_id: 'Client Stripe',
  kind: 'Type',
  statement: 'Texte déclaré',
  locale: 'Langue',
  policy_version: 'Version des conditions',
  reason: 'Raison',
  details: 'Détails',
  reporter_id: 'Signalé par (id)',
  reported_user_id: 'Contre (id)',
  resolution: 'Décision',
  resolved_at: 'Tranché le',
  reviewer_id: 'Auteur (id)',
  reviewed_user_id: 'Concerne (id)',
  comment: 'Commentaire',
  amount: 'Montant',
  proposed_by: 'Proposé par',
  message: 'Message',
  booking_intent_id: 'Réservation (id)',
};

const TONE: Record<string, string> = {
  dispute: 'bg-blush-50 text-blush-500 border-blush-100',
  cancelled_owed: 'bg-blush-50 text-blush-500 border-blush-100',
  failed: 'bg-blush-50 text-blush-500 border-blush-100',
  paid_out: 'bg-mint-50 text-mint-600 border-mint-200',
  refunded: 'bg-cream-100 text-ink-400 border-ink-100',
  cancelled: 'bg-cream-100 text-ink-400 border-ink-100',
  cancelled_refunded: 'bg-cream-100 text-ink-400 border-ink-100',
};
const toneOf = (c: string) => TONE[c] ?? 'bg-lavender-50 text-ink-600 border-lavender-200';

const OVER = ['paid_out', 'refunded', 'cancelled', 'cancelled_refunded', 'cancelled_owed'];
const FILTERS: { id: string; label: string; match: (r: Row) => boolean }[] = [
  { id: 'todo', label: 'À traiter', match: (r) => r.step.kind === 'todo' },
  { id: 'live', label: 'En cours', match: (r) => !OVER.includes(r.status.code) },
  { id: 'done', label: 'Terminées', match: (r) => r.status.code === 'paid_out' },
  { id: 'cancelled', label: 'Annulées', match: (r) => r.status.code.startsWith('cancelled') || r.status.code === 'refunded' },
  { id: 'all', label: 'Toutes', match: () => true },
];

const CENTS = new Set([
  'payment_amount',
  'refunded_amount',
  'amount_cents',
  'transfer_amount',
  'platform_fee_amount',
  'purchase_refund_cents',
]);
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const fmtDateTime = (s: string) => new Date(s).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
const fmtDay = (s: string) => new Date(s).toLocaleDateString('fr-FR', { dateStyle: 'medium' });
const eur = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

export function AdminTransactions() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('todo');
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/transactions');
      if (!r.ok) throw new Error(String(r.status));
      setRows((await r.json()).transactions);
    } catch {
      setError('Impossible de charger les transactions. Rechargez la page.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const needle = q.trim().toLowerCase();
  const shown = useMemo(() => {
    if (!rows) return [];
    // Someone typing a name wants that person, not "that person if they happen
    // to be in the current tab": a search always looks everywhere.
    if (needle)
      return rows.filter((r) =>
        [r.id, r.route, r.item, r.senderName, r.travelerName, r.status.label, r.step.text]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(needle)
      );
    // The open row stays put even once it no longer belongs here: acting on a
    // booking often takes it out of « À traiter », and the result of the action
    // is written inside it.
    const match = FILTERS.find((x) => x.id === filter)!.match;
    return rows.filter((r) => match(r) || r.id === openId);
  }, [rows, needle, filter, openId]);

  if (error) return <p className="text-[14px] text-blush-500">{error}</p>;
  if (!rows)
    return (
      <div className="flex items-center gap-2 text-[14px] text-ink-400">
        <Loader2 className="w-4 h-4 animate-spin" /> Chargement…
      </div>
    );

  return (
    <div>
      <div className="flex flex-col lg:flex-row gap-3 mb-4">
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => {
            const on = !needle && filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  setFilter(f.id);
                  setQ('');
                  setOpenId(null);
                }}
                aria-pressed={on}
                className={`px-3.5 py-2 rounded-full text-[13px] font-medium border ${
                  on ? 'bg-ink-600 text-white border-ink-600' : 'border-ink-100 text-ink-500 hover:bg-cream-100'
                }`}
              >
                {f.label} <span className={on ? 'text-white/60' : 'text-ink-300'}>{rows.filter(f.match).length}</span>
              </button>
            );
          })}
        </div>
        <label className="relative flex-1">
          <Search className="w-4 h-4 text-ink-300 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="admin-tx-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Chercher partout : nom, ville, objet…"
            className="w-full ps-10 pe-4 py-2.5 rounded-full border border-ink-100 bg-white text-[14px] text-ink-600 outline-none focus:border-ink-300"
          />
        </label>
      </div>

      {!shown.length && (
        <p className="text-[14px] text-ink-400 py-6">
          {needle
            ? 'Aucune transaction ne correspond.'
            : filter === 'todo'
            ? 'Rien à traiter. Tout avance sans vous.'
            : 'Aucune transaction ici.'}
        </p>
      )}

      {shown.length > 0 && (
        <TransactionList rows={shown} openId={openId} onOpen={setOpenId} onChange={load} />
      )}
    </div>
  );
}

/** Booking lines that open into their full detail. Also used by AdminPerson. */
export function TransactionList({
  rows,
  openId,
  onOpen,
  onChange,
}: {
  rows: Row[];
  openId: string | null;
  onOpen: (id: string | null) => void;
  onChange: () => Promise<void>;
}) {
  return (
    <ul className="bg-white rounded-2xl border border-ink-50 divide-y divide-ink-50 overflow-hidden">
      {rows.map((r) => {
        const open = openId === r.id;
        return (
          <li key={r.id}>
            <button
              onClick={() => onOpen(open ? null : r.id)}
              aria-expanded={open}
              className="w-full text-start px-5 py-4 hover:bg-cream-50 flex items-center gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold text-ink-600 flex items-center gap-1.5">
                  <span className="sm:truncate">
                    {r.item ?? '(sans objet)'} · {r.route}
                  </span>
                  {r.hasPhoto && <ImageIcon className="w-3.5 h-3.5 text-ink-300 flex-shrink-0" />}
                </div>
                <div className="text-[13px] text-ink-400 sm:truncate">
                  {r.senderName ?? '?'} → {r.travelerName ?? '?'} · {fmtDay(r.createdAt)}
                </div>
                <StepLine step={r.step} />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 items-end flex-shrink-0">
                <div className="text-[13px] text-ink-500 text-end tabular-nums">
                  {r.euros != null ? eur(r.euros) : '—'}
                  {!r.paid && r.euros != null && <div className="text-[11px] text-ink-300">non payé</div>}
                </div>
                <span
                  className={`text-[12px] font-medium px-2.5 py-1 rounded-full border max-w-[9rem] sm:max-w-none text-center ${toneOf(r.status.code)}`}
                >
                  {r.status.label}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-ink-300 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
              />
            </button>
            {open && <TransactionDetail id={r.id} onChange={onChange} />}
          </li>
        );
      })}
    </ul>
  );
}

function StepLine({ step }: { step: Step }) {
  if (step.kind === 'none') return null;
  return step.kind === 'todo' ? (
    <div className="mt-1 text-[13px] font-semibold text-blush-500 flex items-start gap-1.5">
      <ArrowRight className="w-3.5 h-3.5 mt-[3px] flex-shrink-0" /> {step.text}
    </div>
  ) : (
    <div className="mt-1 text-[13px] text-ink-400 flex items-start gap-1.5">
      <Clock className="w-3.5 h-3.5 mt-[3px] flex-shrink-0" /> {step.text}
    </div>
  );
}

const BANK: Record<NonNullable<Detail['bank']>, string> = {
  ready: 'Banque prête',
  checking: 'Banque en cours de vérification',
  rejected: 'Banque refusée',
  missing: 'Coordonnées bancaires manquantes',
};

function TransactionDetail({ id, onChange }: { id: string; onChange: () => Promise<void> }) {
  const [d, setD] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [done, setDone] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/admin/transactions?id=${encodeURIComponent(id)}`);
      if (!r.ok) throw new Error(String(r.status));
      setD(await r.json());
      setError(null);
    } catch {
      setError('Impossible de charger le détail. Rechargez la page.');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // After money moved or a report was settled: say so, then re-read both.
  async function acted(result: string | null) {
    setDone(result ?? 'Décision enregistrée.');
    await Promise.all([load(), onChange()]);
  }

  if (error)
    return (
      <div className="px-5 pb-5 text-[13px]">
        {done && <p className="font-semibold text-ink-600">{done}</p>}
        <p className="text-blush-500">{error}</p>
      </div>
    );
  if (!d)
    return (
      <div className="px-5 pb-5 flex items-center gap-2 text-[13px] text-ink-400">
        <Loader2 className="w-4 h-4 animate-spin" /> Chargement du détail…
      </div>
    );

  const b = d.booking;
  const req = d.request ?? {};
  const nameOf = (uid: string | null | undefined) =>
    uid && uid === d.sender?.id
      ? `${d.sender?.full_name ?? 'Expéditeur'} (expéditeur)`
      : uid && uid === d.traveler?.id
      ? `${d.traveler?.full_name ?? 'Voyageur'} (voyageur)`
      : uid ?? '—';

  const personName = (uid: string | null): string | null =>
    uid === d.sender?.id ? d.sender?.full_name ?? null : uid === d.traveler?.id ? d.traveler?.full_name ?? null : null;

  // Photos of the parcel, wherever they were saved. The same file is often on
  // the request, the booking and the declaration: shown once. Profile pictures
  // are left out — they say nothing about the parcel.
  const photos: { label: string; src: string }[] = [];
  const seen = new Set<string>();
  const walk = (v: any, where: string, key = '') => {
    if (typeof v === 'string' && d.signed[v]) {
      if (!seen.has(v)) photos.push({ label: PHOTO_LABELS[key] ?? where, src: d.signed[v] });
      seen.add(v);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, where, key));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, where, k));
  };
  walk(b, 'Réservation');
  walk(d.request, 'Demande');
  walk(d.disputes, 'Signalement');
  walk(d.attestations, 'Déclaration');

  const timeline = (
    [
      ['Réservée', b.created_at],
      ['Remise au voyageur', b.pickup_confirmed_at],
      ['Preuve de livraison', b.delivery_proof_uploaded_at],
      ['Code de livraison saisi', b.received_confirmed_at],
      ['Clôture sans code', b.auto_released_at],
      ['Voyageur payé', b.transferred_at],
      ['Annulée', b.cancelled_at],
      ['Remboursée', b.refunded_at],
    ] as [string, string | null | undefined][]
  ).filter(([, v]) => v);

  const weight = b.weight_kg ?? req.weight_kg;
  const value = b.declared_value_eur ?? req.declared_value_eur;
  const tripDay = d.trip?.departure_date;

  return (
    <div className="px-5 pb-6 flex flex-col gap-4 text-[13px]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <CopyId id={b.id} />
        {b.payment_intent_id && (
          <a
            href={`https://dashboard.stripe.com/payments/${b.payment_intent_id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 underline text-ink-500"
          >
            Ouvrir dans Stripe <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {done && <p role="status" className="rounded-xl bg-mint-50 px-4 py-3 font-semibold text-ink-600">{done}</p>}

      <ol className="flex flex-wrap gap-x-6 gap-y-2">
        {timeline.map(([k, v]) => (
          <li key={k}>
            <div className="text-[12px] text-ink-300">{k}</div>
            <div className="font-medium text-ink-600 tabular-nums">{fmtDateTime(v!)}</div>
          </li>
        ))}
      </ol>

      <div className="grid lg:grid-cols-2 gap-4">
        <PersonCard role="Expéditeur" p={d.sender} />
        <PersonCard role="Voyageur" p={d.traveler} extra={d.bank ? BANK[d.bank] : null} alert={d.bank === 'missing' || d.bank === 'rejected'} />

        <Card title="Colis">
          <Facts
            rows={[
              ['Objet', b.item_title ?? b.item_category],
              ['Catégorie', b.item_title ? b.item_category : null],
              ['Description', b.item_description ?? req.item_description],
              ['Poids', weight != null ? `${weight} kg` : null],
              ['Valeur déclarée', value != null ? eur(Number(value)) : null],
              ['Départ du voyageur', tripDay ? fmtDay(tripDay) : null],
              ['Date souhaitée', req.desired_delivery_date ? fmtDay(req.desired_delivery_date) : null],
              ['Destinataire', req.recipient_name],
              ['Message du voyageur', b.traveler_message],
              ['Code de remise', b.pickup_code],
              ['Code de livraison', b.delivery_code],
              ['Reçu par', b.delivery_proof_receiver_name],
              ['Note de livraison', b.delivery_proof_notes],
              ['Raison de l’annulation', [b.cancellation_reason, b.cancellation_note].filter(Boolean).join(' — ')],
            ]}
          />
        </Card>

        <Card title="Argent">
          <Facts
            rows={[
              [b.payment_status === 'authorized' ? 'Bloqué sur la carte' : 'Payé par l’expéditeur', b.payment_amount != null ? eur(b.payment_amount / 100) : 'Rien pour l’instant'],
              ['Statut du paiement', PAYMENT[b.payment_status] ?? b.payment_status],
              [b.transfer_id ? 'Versé au voyageur' : 'À verser au voyageur', b.transfer_id || (b.payment_status === 'captured' && b.status !== 'cancelled') ? eur(d.travelerEuros) : null],
              ['Commission Jibly', b.platform_fee_amount != null ? eur(b.platform_fee_amount / 100) : null],
              ['Déjà remboursé', b.refunded_amount > 0 ? eur(b.refunded_amount / 100) : null],
              ['Encore remboursable', b.payment_status === 'captured' ? eur(d.refundableEuros) : null],
              ['Budget achat', b.purchase_budget_eur > 0 ? eur(Number(b.purchase_budget_eur)) : null],
              ['Prix d’achat déclaré', b.purchase_paid_eur != null ? eur(Number(b.purchase_paid_eur)) : null],
            ]}
          />
          {!d.refundBlocked ? (
            <BookingRefund
              bookingId={b.id}
              maxEuros={d.refundableEuros}
              travelerPaid={!!b.transfer_id}
              travelerDue={!b.transfer_id && b.status !== 'cancelled'}
              startOpen={d.status.code === 'cancelled_owed'}
              onDone={acted}
            />
          ) : (
            b.payment_status === 'captured' && <p className="mt-2 text-ink-400">{d.refundBlocked}</p>
          )}
        </Card>
      </div>

      {d.disputes.length > 0 && (
        <Card title={d.disputes.length > 1 ? 'Signalements' : 'Signalement'}>
          <div className="flex flex-col gap-3">
            {d.disputes.map((x) => (
              <div key={x.id}>
                <div className="font-semibold text-ink-600">
                  {CATEGORY_LABELS[x.category] ?? x.category}
                  <span className="font-normal text-ink-400">
                    {' '}· par {nameOf(x.reporter_id)} · {STATUS_LABELS[x.status] ?? x.status}
                  </span>
                </div>
                {x.description && <p className="text-ink-500 whitespace-pre-wrap break-words mt-0.5">{x.description}</p>}
                {x.admin_notes && <p className="text-ink-400 mt-0.5">Votre note : {x.admin_notes}</p>}
                <div className="mt-2">
                  <DisputeDecision
                    d={{
                      id: x.id,
                      status: x.status,
                      settled: isDisputeSettled(x.status),
                      reporter: personName(x.reporter_id),
                      reported: personName(x.reported_user_id),
                      travelerSide:
                        b.traveler_user_id && x.reporter_id === b.traveler_user_id
                          ? 'reporter'
                          : b.traveler_user_id && x.reported_user_id === b.traveler_user_id
                          ? 'reported'
                          : null,
                      booking: {
                        euros: (b.payment_amount ?? 0) / 100,
                        paymentStatus: b.payment_status,
                        paidOut: !!b.transfer_id,
                      },
                    }}
                    onDone={acted}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {photos.map((p) => (
            <a key={p.src} href={p.src} target="_blank" rel="noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.label} className="w-full aspect-square object-cover rounded-xl border border-ink-50" />
              <div className="text-[12px] text-ink-400 mt-1">{p.label}</div>
            </a>
          ))}
        </div>
      )}

      <Block title={`Chat (${d.messages.length})`}>
        {d.messages.length ? (
          <ul className="flex flex-col gap-2">
            {d.messages.map((m) => (
              <li key={m.id} className="bg-cream-50 rounded-xl px-3 py-2">
                <div className="text-[11px] text-ink-300">
                  {nameOf(m.sender_id)} · {m.created_at ? fmtDateTime(m.created_at) : ''}
                </div>
                <div className="text-ink-600 whitespace-pre-wrap break-words">{m.body ?? m.message ?? ''}</div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="Aucun message." />
        )}
      </Block>

      {d.reviews.length > 0 && (
        <Block title={`Avis (${d.reviews.length})`}>
          <ul className="flex flex-col gap-2">
            {d.reviews.map((r) => (
              <li key={r.id} className="text-ink-600">
                <span className="font-semibold">{r.rating}/5</span> par {nameOf(r.reviewer_id)}
                {r.comment && <p className="text-ink-500">{r.comment}</p>}
              </li>
            ))}
          </ul>
        </Block>
      )}

      <Block title="Détails techniques">
        <div className="flex flex-col gap-3">
          <List title="Réservation" rows={[b]} signed={d.signed} nameOf={nameOf} />
          <List title="Demande d’envoi" rows={d.request ? [d.request] : []} signed={d.signed} nameOf={nameOf} />
          <List title="Trajet" rows={d.trip ? [d.trip] : []} signed={d.signed} nameOf={nameOf} />
          <List title="Expéditeur" rows={d.sender ? [d.sender] : []} signed={d.signed} nameOf={nameOf} />
          <List title="Voyageur" rows={d.traveler ? [d.traveler] : []} signed={d.signed} nameOf={nameOf} />
          <List title="Déclarations signées" rows={d.attestations} signed={d.signed} nameOf={nameOf} />
          <List title="Signalements" rows={d.disputes} signed={d.signed} nameOf={nameOf} />
          <List title="Offres de prix" rows={d.offers} signed={d.signed} nameOf={nameOf} />
        </div>
      </Block>
    </div>
  );
}

const PHOTO_LABELS: Record<string, string> = {
  photo_url: 'Colis',
  item_photo_url: 'Colis',
  delivery_proof_url: 'Preuve de livraison',
  purchase_receipt_url: 'Reçu d’achat',
  prescription_url: 'Ordonnance',
  photos_urls: 'Signalement',
};

const PAYMENT: Record<string, string> = {
  unpaid: 'Non payé',
  authorized: 'Autorisé, pas encore débité',
  captured: 'Débité',
  refunded: 'Remboursé en totalité',
  canceled: 'Autorisation annulée',
  failed: 'Échoué',
};

function CopyId({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard?.writeText(id).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        })
      }
      className="inline-flex items-center gap-1 underline text-ink-500"
    >
      {done ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {done ? 'Identifiant copié' : 'Copier l’identifiant'}
    </button>
  );
}

function PersonCard({
  role,
  p,
  extra,
  alert,
}: {
  role: string;
  p: Record<string, any> | null;
  extra?: string | null;
  alert?: boolean;
}) {
  if (!p) return <Card title={role}><Empty text="Compte introuvable." /></Card>;
  const verified = p.verification_level === 'id_verified' || p.verification_level === 'trusted';
  return (
    <Card title={role}>
      <div className="font-semibold text-ink-600 text-[14px]">{p.full_name ?? '(sans nom)'}</div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
        {p.email && <a href={`mailto:${p.email}`} className="underline text-ink-600 break-all">{p.email}</a>}
        {p.phone && <a href={`tel:${p.phone}`} className="underline text-ink-600">{p.phone}</a>}
        <a href={`/u/${p.id}`} target="_blank" rel="noreferrer" className="underline text-ink-400">Profil</a>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-ink-400">
        {(p.city || p.country) && <span>{[p.city, p.country].filter(Boolean).join(', ')}</span>}
        <span>{verified ? 'Identité vérifiée' : 'Identité non vérifiée'}</span>
        {extra && <span className={alert ? 'text-blush-500 font-semibold' : ''}>{extra}</span>}
      </div>
    </Card>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink-50 bg-white px-4 py-3.5 min-w-0">
      <h4 className="text-[12px] font-semibold text-ink-300 mb-1.5">{title}</h4>
      {children}
    </section>
  );
}

/** Label / value lines; a line with nothing in it is not shown at all. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-1.5">
      {rows
        .filter(([, v]) => v !== null && v !== undefined && v !== '')
        .map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <dt className="text-ink-400 w-40 flex-shrink-0">{k}</dt>
            <dd className="text-ink-600 font-medium min-w-0 break-words whitespace-pre-wrap">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

export function Block({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="rounded-2xl border border-ink-50 bg-white min-w-0">
      <summary className="cursor-pointer px-4 py-3 font-semibold text-ink-600 text-[14px]">{title}</summary>
      <div className="px-4 pb-4 min-w-0">{children}</div>
    </details>
  );
}

function List({
  title,
  rows,
  signed,
  nameOf,
  open,
}: {
  title: string;
  rows: Record<string, any>[];
  signed: Record<string, string>;
  nameOf: (id: string) => string;
  open?: boolean;
}) {
  return (
    <Block title={`${title} (${rows.length})`} open={open}>
      {rows.length ? (
        <div className="flex flex-col gap-4">
          {rows.map((r, i) => (
            <div key={r.id ?? i} className="border-t border-ink-50 pt-3 first:border-0 first:pt-0">
              <Fields obj={r} signed={signed} nameOf={nameOf} />
            </div>
          ))}
        </div>
      ) : (
        <Empty text="Aucun." />
      )}
    </Block>
  );
}

function Empty({ text = 'Aucune donnée.' }: { text?: string }) {
  return <p className="text-ink-300">{text}</p>;
}

/** Every column of a row: labelled when known, raw name otherwise. */
export function Fields({
  obj,
  signed,
  nameOf,
}: {
  obj: Record<string, any>;
  signed: Record<string, string>;
  nameOf: (id: string) => string;
}) {
  const entries = Object.entries(obj).sort(([a], [b]) => {
    const ka = a in LABELS ? 0 : 1;
    const kb = b in LABELS ? 0 : 1;
    return ka - kb;
  });
  return (
    <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
      {entries.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-ink-300 text-[12px]">{LABELS[k] ?? k}</dt>
          <dd className="text-ink-600 font-medium break-words">{fmt(k, v, signed, nameOf)}</dd>
        </div>
      ))}
    </dl>
  );
}

function fmt(k: string, v: any, signed: Record<string, string>, nameOf: (id: string) => string): ReactNode {
  if (v === null || v === undefined || v === '') return <span className="text-ink-200">—</span>;
  if (typeof v === 'boolean') return v ? 'Oui' : 'Non';
  if (typeof v === 'number' && CENTS.has(k)) return `${(v / 100).toFixed(2)} €`;
  if (typeof v === 'string' && signed[v])
    return (
      <a href={signed[v]} target="_blank" rel="noreferrer" className="underline">
        Voir la photo
      </a>
    );
  if (typeof v === 'string' && ISO.test(v)) return fmtDateTime(v);
  if (typeof v === 'string' && /_id$|_by$/.test(k) && /^[0-9a-f-]{36}$/i.test(v)) return nameOf(v);
  if (typeof v === 'object')
    return <pre className="text-[12px] whitespace-pre-wrap break-words font-mono">{JSON.stringify(v, null, 2)}</pre>;
  return <span className="whitespace-pre-wrap">{String(v)}</span>;
}
