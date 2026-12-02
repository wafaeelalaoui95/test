'use client';

import { useState } from 'react';
import { Loader2, ShoppingBag, Receipt } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { formatEuros } from '@/lib/utils';
import { emitBookingPatch } from '@/components/PriceNegotiation';
import { ViewProofButton } from '@/components/ImageLightbox';

// =============================================================================
// « Achète-le pour moi » — the traveller declares the purchase (lib/purchase.ts)
// =============================================================================
// Shown under the current step of the traveller's card in place of the pickup
// code: there is no handover with the sender, the purchase IS the step.

type PurchaseBooking = {
  id: string;
  purchase_budget_eur?: number | null;
  purchase_item_link?: string | null;
  purchase_paid_eur?: number | null;
  purchase_receipt_url?: string | null;
  purchase_refund_cents?: number | null;
};

const ALLOWED = 'image/jpeg,image/png,image/webp,image/heic,image/heif';

export function PurchaseReportBlock({ booking }: { booking: PurchaseBooking }) {
  const { t } = useI18n();
  const [price, setPrice] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const budget = Number(booking.purchase_budget_eur ?? 0);
  const link = booking.purchase_item_link?.trim();

  async function submit() {
    setErr(null);
    const v = Number(price.replace(',', '.'));
    if (!Number.isFinite(v) || v <= 0 || !file) {
      setErr(t.buy_err_generic);
      return;
    }
    if (v > budget) {
      setErr(t.buy_err_over_budget);
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('bookingIntentId', booking.id);
      fd.append('paidEur', String(v));
      fd.append('receipt', file);
      const res = await fetch('/api/booking/report-purchase', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.warn('[report-purchase]', res.status, data?.error);
        setErr(data?.error === 'purchase_over_budget' ? t.buy_err_over_budget : t.buy_err_generic);
        return;
      }
      if (data.patch) emitBookingPatch(booking.id, data.patch);
      else if (typeof window !== 'undefined') window.location.reload();
    } catch {
      setErr(t.buy_err_generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md rounded-xl bg-lavender-50/70 border border-lavender-200/60 px-3.5 py-3 space-y-2.5">
      <div className="text-[13px] text-ink-600 leading-snug">
        {t.buy_report_desc.replace('{amount}', formatEuros(budget))}
      </div>
      {link && (
        <div className="text-[12px] text-ink-500 break-all">
          {/^https?:\/\//i.test(link) ? (
            <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="underline">
              {link}
            </a>
          ) : (
            link
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2 items-end">
        <label className="block">
          <span className="block text-[11px] text-ink-400 mb-1">{t.buy_report_price}</span>
          <input
            type="text"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^0-9.,]/g, ''))}
            className="w-28 rounded-lg border border-ink-100 bg-white px-3 py-1.5 text-[14px] text-ink-600 focus:border-ink-500 focus:outline-none"
          />
        </label>
        <label className="block flex-1 min-w-[160px]">
          <span className="block text-[11px] text-ink-400 mb-1">{t.buy_report_receipt}</span>
          <input
            type="file"
            accept={ALLOWED}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-[12px] text-ink-500 file:me-2 file:rounded-full file:border-0 file:bg-white file:px-3 file:py-1 file:text-[12px] file:font-semibold"
          />
        </label>
      </div>
      {err && <div className="text-[12px] text-blush-500">{err}</div>}
      <button
        type="button"
        onClick={submit}
        disabled={busy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lavender-500 hover:bg-lavender-600 disabled:opacity-60 text-white text-[12px] font-semibold transition-colors"
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShoppingBag className="w-3.5 h-3.5" />}
        {t.buy_report_title}
      </button>
    </div>
  );
}

/** Small line on either card once the purchase is declared. */
export function PurchaseSummary({
  booking,
  role,
}: {
  booking: PurchaseBooking;
  role: 'sender' | 'traveler';
}) {
  const { t } = useI18n();
  if (!booking.purchase_paid_eur) return null;
  const paid = Number(booking.purchase_paid_eur);
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-500">
      <Receipt className="w-3.5 h-3.5 text-ink-400" />
      <span>{t.buy_bought.replace('{amount}', formatEuros(paid))}</span>
      {booking.purchase_receipt_url && (
        <ViewProofButton
          url={booking.purchase_receipt_url}
          label={t.buy_view_receipt}
          className="font-semibold text-lavender-700 underline"
        />
      )}
      {role === 'traveler' && (
        <span className="text-ink-400">· {t.buy_reimbursed_note.replace('{amount}', formatEuros(paid))}</span>
      )}
      {role === 'sender' && <span className="text-ink-400">· {t.buy_unused_refunded}</span>}
    </div>
  );
}
