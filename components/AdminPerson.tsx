'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Block, Card, Facts, Fields, TransactionList, type Row } from '@/components/AdminTransactions';
import { CATEGORY_LABELS, STATUS_LABELS } from '@/components/AdminDisputes';

// =============================================================================
// AdminPerson — everything about one member, on one page
// =============================================================================
// Opened from AdminSearch. Bookings are the same lines as in Transactions: they
// open into the same detail, chat and photos included, with the same actions.

type Person = {
  id: string;
  profile: Record<string, any> | null;
  account: {
    email: string | null;
    createdAt: string;
    lastSignInAt: string | null;
    emailConfirmed: boolean;
    campaign: string | null;
  } | null;
  bank: 'ready' | 'checking' | 'rejected' | 'missing';
  bankLabel: string | null;
  sent: Row[];
  carried: Row[];
  requests: Record<string, any>[];
  trips: Record<string, any>[];
  disputes: Record<string, any>[];
  reviews: Record<string, any>[];
  names: Record<string, string | null>;
};

const BANK = {
  ready: 'Prête à recevoir de l’argent',
  checking: 'En cours de vérification chez Stripe',
  rejected: 'Refusée par la banque',
  missing: 'Pas encore renseignée',
};

const STATUS: Record<string, string> = {
  draft: 'Brouillon',
  open: 'Ouvert',
  pending: 'En attente',
  matched: 'Réservé',
  in_transit: 'En transit',
  completed: 'Terminé',
  delivered: 'Livré',
  cancelled: 'Annulé',
  flagged: 'Signalé',
};

const day = (s: string | null | undefined) => (s ? new Date(s).toLocaleDateString('fr-FR', { dateStyle: 'medium' }) : null);
const route = (from: unknown, to: unknown) => `${from ?? '?'} → ${to ?? '?'}`;

export function AdminPerson({ id, onClose }: { id: string; onClose: () => void }) {
  const [d, setD] = useState<Person | null>(null);
  const [error, setError] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/admin/person?id=${encodeURIComponent(id)}`);
      if (!r.ok) throw new Error(String(r.status));
      setD(await r.json());
      setError(false);
    } catch {
      setError(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <button onClick={onClose} className="inline-flex items-center gap-1.5 text-[13px] text-ink-500 hover:text-ink-600 mb-4">
      <ArrowLeft className="w-4 h-4" /> Fermer la fiche
    </button>
  );

  if (!d)
    return (
      <div>
        {back}
        {error ? (
          <p className="text-[14px] text-blush-500">Impossible de charger cette fiche. Réessayez.</p>
        ) : (
          <p className="flex items-center gap-2 text-[14px] text-ink-400">
            <Loader2 className="w-4 h-4 animate-spin" /> Chargement…
          </p>
        )}
      </div>
    );

  const p = d.profile ?? {};
  const nameOf = (uid: string) => (uid === d.id ? p.full_name ?? 'Cette personne' : d.names[uid] ?? 'Compte inconnu');
  const verified = p.verification_level === 'id_verified' || p.verification_level === 'trusted';
  const list = (rows: Row[]) => <TransactionList rows={rows} openId={openId} onOpen={setOpenId} onChange={load} />;

  return (
    <div>
      {back}
      {error && <p className="text-[13px] text-blush-500 mb-3">La fiche n’a pas pu être actualisée. Rechargez la page.</p>}

      <h2 className="text-2xl font-extrabold text-ink-600">{p.full_name ?? '(sans nom)'}</h2>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 mb-5 text-[14px]">
        {d.account?.email && (
          <a href={`mailto:${d.account.email}`} className="underline text-ink-600 break-all">
            {d.account.email}
          </a>
        )}
        {p.phone && (
          <a href={`tel:${p.phone}`} className="underline text-ink-600">
            {p.phone}
          </a>
        )}
        <a href={`/u/${d.id}`} target="_blank" rel="noreferrer" className="underline text-ink-400">
          Profil public
        </a>
        {p.deleted_at && <span className="text-blush-500 font-semibold">Compte supprimé le {day(p.deleted_at)}</span>}
      </div>

      <div className="flex flex-col gap-7 text-[13px]">
        <div className="grid lg:grid-cols-2 gap-4">
          <Card title="Compte">
            <Facts
              rows={[
                ['Ville', [p.city, p.country].filter(Boolean).join(', ')],
                ['Inscription', day(d.account?.createdAt ?? p.created_at)],
                ['Dernière connexion', d.account ? day(d.account.lastSignInAt) ?? 'Jamais' : null],
                ['E-mail confirmé', d.account ? (d.account.emailConfirmed ? 'Oui' : 'Non') : null],
                ['Venu par', d.account?.campaign],
              ]}
            />
          </Card>
          <Card title="Confiance et paiement">
            <Facts
              rows={[
                ['Identité', verified ? 'Vérifiée' : 'Non vérifiée'],
                ['Banque', BANK[d.bank]],
                ['Compte bancaire', d.bankLabel],
                ['Note', Number(p.rating) > 0 ? `${Number(p.rating).toFixed(1)} / 5` : null],
              ]}
            />
          </Card>
        </div>

        <Section title="Colis envoyés" count={d.sent.length} empty="Aucune réservation comme expéditeur.">
          {list(d.sent)}
        </Section>
        <Section title="Colis transportés" count={d.carried.length} empty="Aucune réservation comme voyageur.">
          {list(d.carried)}
        </Section>

        <Section title="Demandes d’envoi publiées" count={d.requests.length} empty="Aucune demande publiée.">
          <Lines
            rows={d.requests.map((r) => ({
              id: r.id,
              title: `${r.item_title || r.item_category || '(sans objet)'} · ${route(r.pickup_city, r.destination_city)}`,
              sub: [
                r.desired_delivery_date && `pour le ${day(r.desired_delivery_date)}`,
                r.budget != null && `${r.budget} €`,
                `publiée le ${day(r.created_at)}`,
              ],
              status: r.archived_at ? 'Archivée' : STATUS[r.status] ?? r.status,
            }))}
          />
        </Section>
        <Section title="Trajets publiés" count={d.trips.length} empty="Aucun trajet publié.">
          <Lines
            rows={d.trips.map((t) => ({
              id: t.id,
              title: route(t.departure_city, t.arrival_city),
              sub: [`départ le ${day(t.departure_date)}`, `publié le ${day(t.created_at)}`],
              status: STATUS[t.status] ?? t.status,
            }))}
          />
        </Section>

        <Section title="Signalements" count={d.disputes.length} empty="Aucun signalement.">
          <Lines
            rows={d.disputes.map((x) => ({
              id: x.id,
              title: CATEGORY_LABELS[x.category] ?? x.category,
              sub: [`${nameOf(x.reporter_id)} signale ${nameOf(x.reported_user_id)}`, day(x.created_at)],
              body: x.description,
              status: STATUS_LABELS[x.status] ?? x.status,
            }))}
          />
        </Section>
        <Section title="Avis" count={d.reviews.length} empty="Aucun avis.">
          <Lines
            rows={d.reviews.map((r) => ({
              id: r.id,
              title: `${r.rating} / 5`,
              sub: [`de ${nameOf(r.reviewer_id)} à ${nameOf(r.reviewed_user_id)}`, day(r.created_at)],
              body: r.comment,
            }))}
          />
        </Section>

        {d.profile && (
          <Block title="Détails techniques">
            <Fields obj={d.profile} signed={{}} nameOf={nameOf} />
          </Block>
        )}
      </div>
    </div>
  );
}

function Section({ title, count, empty, children }: { title: string; count: number; empty: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-[15px] font-semibold text-ink-600 mb-2">
        {title} <span className="text-ink-300 font-normal">{count}</span>
      </h3>
      {count ? children : <p className="text-ink-400">{empty}</p>}
    </section>
  );
}

type Line = { id: string; title: string; sub: (string | false | null | undefined)[]; body?: string | null; status?: string };

function Lines({ rows }: { rows: Line[] }) {
  return (
    <ul className="bg-white rounded-2xl border border-ink-50 divide-y divide-ink-50">
      {rows.map((r) => (
        <li key={r.id} className="px-5 py-3 flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold text-ink-600 break-words">{r.title}</div>
            <div className="text-ink-400">{r.sub.filter(Boolean).join(' · ')}</div>
            {r.body && <p className="text-ink-500 whitespace-pre-wrap break-words mt-1">{r.body}</p>}
          </div>
          {r.status && <span className="text-[12px] text-ink-500 flex-shrink-0">{r.status}</span>}
        </li>
      ))}
    </ul>
  );
}
