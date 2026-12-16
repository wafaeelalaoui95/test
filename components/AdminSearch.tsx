'use client';

import { useEffect, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';

// =============================================================================
// AdminSearch — find a member by e-mail, name or phone, from any section
// =============================================================================
// Searches as you type. Enter opens the first result, so pasting an e-mail and
// pressing Enter is enough. See /api/admin/person.

type Person = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  deleted: boolean;
};
type Found = { q: string; people: Person[]; more: number; failed?: boolean };

export function AdminSearch({ onPick }: { onPick: (id: string) => void }) {
  const [q, setQ] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  // Enter pressed before the answer came back: open it as soon as it does.
  const [waiting, setWaiting] = useState(false);

  const term = q.trim();
  const ready = found?.q === term ? found : null;

  useEffect(() => {
    if (term.length < 2) return;
    const ctl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch('/api/admin/person', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: term }),
          signal: ctl.signal,
        });
        if (!r.ok) throw new Error(String(r.status));
        const d = await r.json();
        setFound({ q: term, people: d.people ?? [], more: d.more ?? 0 });
      } catch {
        if (!ctl.signal.aborted) setFound({ q: term, people: [], more: 0, failed: true });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [term]);

  function pick(p: Person) {
    setQ('');
    setFound(null);
    setWaiting(false);
    onPick(p.id);
  }

  useEffect(() => {
    if (!waiting || !ready) return;
    if (ready.people[0]) pick(ready.people[0]);
    else setWaiting(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, ready]);

  return (
    <div className="relative mb-6 max-w-2xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (term.length >= 2) setWaiting(true);
        }}
      >
        <Search className="w-4 h-4 text-ink-400 absolute start-4 top-1/2 -translate-y-1/2" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setWaiting(false);
          }}
          onKeyDown={(e) => e.key === 'Escape' && setQ('')}
          aria-label="Chercher une personne"
          placeholder="Chercher une personne : e-mail, nom ou téléphone"
          autoComplete="off"
          spellCheck={false}
          className="w-full ps-11 pe-11 py-3.5 rounded-full border border-ink-100 bg-white text-[15px] text-ink-600 outline-none focus:border-ink-400"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ('')}
            aria-label="Effacer"
            className="absolute end-3 top-1/2 -translate-y-1/2 p-1.5 text-ink-300 hover:text-ink-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {term.length >= 2 && (
        <div className="absolute z-20 inset-x-0 mt-2 bg-white rounded-2xl border border-ink-100 shadow-lg overflow-hidden">
          {!ready ? (
            <p className="px-5 py-4 text-[13px] text-ink-400 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Recherche…
            </p>
          ) : ready.failed ? (
            <p className="px-5 py-4 text-[13px] text-blush-500">La recherche n’a pas abouti. Réessayez.</p>
          ) : !ready.people.length ? (
            <p className="px-5 py-4 text-[13px] text-ink-400">Aucun compte ne correspond.</p>
          ) : (
            <ul className="divide-y divide-ink-50">
              {ready.people.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => pick(p)} className="w-full text-start px-5 py-3 hover:bg-cream-50">
                    <div className="text-[14px] font-semibold text-ink-600">
                      {p.name ?? '(sans nom)'}
                      {p.deleted && <span className="font-normal text-ink-400"> · compte supprimé</span>}
                    </div>
                    <div className="text-[13px] text-ink-400 break-words">
                      {[p.email, p.phone, p.city].filter(Boolean).join(' · ') || '—'}
                    </div>
                  </button>
                </li>
              ))}
              {ready.more > 0 && (
                <li className="px-5 py-3 text-[13px] text-ink-400">
                  {ready.more} autre{ready.more > 1 ? 's' : ''} : précisez la recherche.
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
