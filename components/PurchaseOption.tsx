'use client';

import { ShoppingBag } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { formatEuros } from '@/lib/utils';
import {
  PURCHASE_MAX_EUR,
  checkPurchaseBudget,
  purchaseProcessingCents,
} from '@/lib/purchase';

// =============================================================================
// « Achète-le pour moi » — the sender's side of the form (lib/purchase.ts)
// =============================================================================

/** Parse what the sender typed ("45", "45,90") → euros, or NaN. */
export function parsePurchaseBudget(input: string): number {
  const v = Number(input.replace(',', '.').replace(/[^0-9.]/g, ''));
  return input.trim() === '' ? NaN : Math.round(v * 100) / 100;
}

export function PurchaseOption({
  enabled,
  onEnabled,
  budget,
  onBudget,
  link,
  onLink,
}: {
  enabled: boolean;
  onEnabled: (v: boolean) => void;
  budget: string;
  onBudget: (v: string) => void;
  link: string;
  onLink: (v: string) => void;
}) {
  const { t } = useI18n();
  const value = parsePurchaseBudget(budget);
  const invalid = enabled && budget.trim() !== '' && !checkPurchaseBudget(value);

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        enabled ? 'border-ink-500 bg-cream-100' : 'border-ink-100 bg-white'
      }`}
    >
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onEnabled(e.target.checked)}
          className="mt-1 h-4 w-4 accent-ink-500"
        />
        <span className="flex-1">
          <span className="flex items-center gap-1.5 font-semibold text-[15px] text-ink-600">
            <ShoppingBag className="w-4 h-4" />
            {t.buy_toggle_title}
          </span>
          <span className="block text-[13px] text-ink-400 mt-1 leading-relaxed">
            {t.buy_toggle_desc}
          </span>
        </span>
      </label>

      {enabled && (
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-[13px] font-medium text-ink-500 mb-2">
              {t.buy_budget_label.replace('{max}', String(PURCHASE_MAX_EUR))}
            </label>
            <div className="relative max-w-[200px]">
              <input
                type="text"
                inputMode="decimal"
                value={budget}
                onChange={(e) => onBudget(e.target.value.replace(/[^0-9.,]/g, ''))}
                className="w-full rounded-xl border border-ink-100 bg-white px-4 py-3 pe-9 text-[15px] text-ink-600 focus:border-ink-500 focus:outline-none focus:ring-2 focus:ring-ink-100"
              />
              <span className="absolute end-4 top-1/2 -translate-y-1/2 text-ink-400">€</span>
            </div>
            {invalid && (
              <p className="mt-2 text-[13px] text-blush-500">
                {t.buy_budget_label.replace('{max}', String(PURCHASE_MAX_EUR))}
              </p>
            )}
          </div>
          <div>
            <label className="block text-[13px] font-medium text-ink-500 mb-2">{t.buy_link_label}</label>
            <input
              type="text"
              value={link}
              maxLength={300}
              placeholder={t.buy_link_placeholder}
              onChange={(e) => onLink(e.target.value)}
              className="w-full rounded-xl border border-ink-100 bg-white px-4 py-3 text-[15px] text-ink-600 focus:border-ink-500 focus:outline-none focus:ring-2 focus:ring-ink-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Extra lines in a price breakdown: item budget + processing. */
export function PurchaseBreakdownRows({ budgetEur }: { budgetEur: number }) {
  const { t } = useI18n();
  if (!checkPurchaseBudget(budgetEur)) return null;
  return (
    <>
      <div className="flex justify-between text-[13px] text-ink-500">
        <span>{t.buy_item_budget}</span>
        <span className="num-display">{formatEuros(budgetEur)}</span>
      </div>
      <div className="flex justify-between text-[13px] text-ink-500">
        <span>{t.buy_processing_fee}</span>
        <span className="num-display">{formatEuros(purchaseProcessingCents(budgetEur) / 100)}</span>
      </div>
    </>
  );
}
