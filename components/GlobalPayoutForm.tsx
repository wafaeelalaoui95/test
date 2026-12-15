'use client';

import { useEffect, useState } from 'react';
import { Info, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/lib/i18n/context';
import { GLOBAL_PAYOUT_COPY } from '@/lib/i18n/global-payout-copy';
import { GLOBAL_BANK_FEE_CENTS, GLOBAL_COUNTRIES } from '@/lib/stripe/global-countries';
import { toIban, usesRib } from '@/lib/stripe/bank-number';
import { formatEuros } from '@/lib/utils';

// =============================================================================
// GlobalPayoutForm — bank details for travellers paid outside Europe
// =============================================================================
// One screen: name, bank account, optional phone (plus an address in the few
// countries that require one). The bank fee comes before the account number, so
// nobody discovers it on their statement.

type Field = { name: string; label: string; placeholder: string };

export function GlobalPayoutForm({
  country,
  onDone,
}: {
  country: string;
  onDone: (payoutsEnabled: boolean) => void;
}) {
  const { locale } = useI18n();
  const c = GLOBAL_PAYOUT_COPY[locale];
  const { currency, needsAddress } = GLOBAL_COUNTRIES[country];
  const rib = usesRib(country);

  const [fields, setFields] = useState<Field[] | null>(null);
  const [bank, setBank] = useState<Record<string, string>>({});
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function fail(code: string) {
    console.warn('[global-payout]', code);
    setErr((c.errors as Record<string, string>)[code] ?? c.errors.generic);
  }

  useEffect(() => {
    let cancelled = false;
    setFields(null);
    setBank({});
    setErr(null);
    fetch(`/api/connect/global?country=${country}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.code ?? 'generic');
        if (cancelled) return;
        setFields(d.fields);
        if (d.fields.some((f: Field) => f.name === 'bank_account_type')) {
          setBank({ bank_account_type: 'checking' });
        }
      })
      .catch((e) => {
        if (cancelled) return;
        setFields([]);
        fail(e.message);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country]);

  async function submit() {
    setErr(null);
    if (rib && !toIban(country, bank.account_number ?? '')) {
      fail('invalid_rib');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/connect/global', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country,
          firstName,
          lastName,
          ...(phone.trim() ? { phone } : {}),
          ...(needsAddress ? { address: { line1, city, postalCode, state } } : {}),
          bank,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) fail(d.code ?? 'generic');
      else onDone(d.payoutsEnabled === true);
    } catch {
      fail('generic');
    } finally {
      setLoading(false);
    }
  }

  const input =
    'w-full rounded-xl border border-ink-100 bg-white px-3.5 py-2.5 text-[14px] text-ink-600';
  const label = 'block text-[13px] font-medium text-ink-600 mb-1.5';

  let countryName = country;
  let currencyName = currency.toUpperCase();
  try {
    countryName =
      new Intl.DisplayNames([locale], { type: 'region' }).of(country) ?? country;
    currencyName =
      new Intl.DisplayNames([locale], { type: 'currency' }).of(currencyName) ??
      currencyName;
  } catch {
    /* the codes are readable enough */
  }
  const fee = GLOBAL_BANK_FEE_CENTS / 100;
  const fill = (s: string) =>
    s
      .replace('{country}', countryName)
      .replace('{currency}', currencyName)
      .replace('{fee}', formatEuros(fee))
      .replace('{gross}', formatEuros(30))
      .replace('{net}', formatEuros(30 - fee));

  if (!fields) {
    return <Loader2 className="w-4 h-4 animate-spin text-ink-400 my-3" />;
  }
  if (!fields.length) {
    return <p className="text-[13px] text-blush-500">{err ?? c.errors.generic}</p>;
  }

  const fieldLabel = (f: Field) => {
    if (f.name === 'account_number' && rib) return c.rib;
    if (f.name === 'swift_code') return c.swift;
    if (f.name === 'bank_account_type') return c.accountType;
    return f.label;
  };

  const ready =
    firstName.trim() &&
    lastName.trim() &&
    fields.every((f) => bank[f.name]?.trim()) &&
    (!needsAddress || (line1.trim() && city.trim()));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (ready && !loading) submit();
      }}
    >
      <h3 className="text-[16px] font-semibold text-ink-900 mb-1">{c.title}</h3>
      <p className="text-[13px] text-ink-400 mb-4">{c.sub}</p>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <label>
          <span className={label}>{c.firstName}</span>
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" className={input} />
        </label>
        <label>
          <span className={label}>{c.lastName}</span>
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" className={input} />
        </label>
      </div>

      {needsAddress && (
        <div className="mb-3">
          <span className={label}>{c.address}</span>
          <input aria-label={c.line1} value={line1} onChange={(e) => setLine1(e.target.value)} placeholder={c.line1} className={`${input} mb-3`} />
          <div className="grid grid-cols-2 gap-3">
            <input aria-label={c.city} value={city} onChange={(e) => setCity(e.target.value)} placeholder={c.city} className={input} />
            <input aria-label={c.postalCode} value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder={c.postalCode} className={input} />
          </div>
          {country === 'AU' && (
            <input aria-label={c.state} value={state} onChange={(e) => setState(e.target.value)} placeholder={c.state} className={`${input} mt-3`} />
          )}
        </div>
      )}

      <div className="rounded-xl bg-cream-50 border border-ink-100 p-4 my-4 flex gap-2.5">
        <Info className="w-4 h-4 text-ink-400 mt-0.5 shrink-0" strokeWidth={1.75} />
        <div className="text-[13px] text-ink-500 leading-relaxed">
          <p className="font-semibold text-ink-900">{fill(c.feeTitle)}</p>
          <p className="mt-1">{fill(c.feeBody)}</p>
          <p className="mt-1">{fill(c.feeExample)}</p>
          <p className="mt-1">{c.delay}</p>
        </div>
      </div>

      {fields.map((f) => (
        <label key={f.name} className="block mb-3">
          <span className={label}>{fieldLabel(f)}</span>
          {f.name === 'bank_account_type' ? (
            <select
              value={bank[f.name] ?? 'checking'}
              onChange={(e) => setBank({ ...bank, [f.name]: e.target.value })}
              className={input}
            >
              <option value="checking">{c.checking}</option>
              <option value="savings">{c.savings}</option>
            </select>
          ) : (
            <input
              value={bank[f.name] ?? ''}
              onChange={(e) => setBank({ ...bank, [f.name]: e.target.value })}
              placeholder={f.name === 'account_number' && rib ? '' : f.placeholder}
              autoComplete="off"
              spellCheck={false}
              dir="ltr"
              className={input}
            />
          )}
          {f.name === 'account_number' && (
            <span className="block mt-1.5 text-[12px] text-ink-400 leading-relaxed">
              {c.checkTwice}
            </span>
          )}
        </label>
      ))}

      <label className="block mb-4">
        <span className={label}>{c.phone}</span>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+" autoComplete="tel" dir="ltr" className={input} />
      </label>

      <Button type="submit" disabled={!ready || loading} size="sm" fullWidth>
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {c.save}
      </Button>
      <p className="mt-2 text-[12px] text-ink-400 text-center">{c.privacy}</p>
      {err && (
        <p role="alert" className="mt-3 text-[12px] text-blush-500 text-center">
          {err}
        </p>
      )}
    </form>
  );
}
