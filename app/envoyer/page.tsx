'use client';

import { DateField } from '@/components/ui/DateField';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Sparkles,
  Plane,
  ShieldCheck,
  X,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea, Checkbox, Input, todayLocal } from '@/components/ui/Form';
import { Stepper } from '@/components/ui/Stepper';
import { CountryCityPicker } from '@/components/ui/CountryCityPicker';
import { StripePaymentForm } from '@/components/StripePaymentForm';
import { useIdentityGate } from '@/components/IdentityGate';
import { ParcelPhotoInput } from '@/components/ParcelPhotoInput';
import { ParcelSizeValue } from '@/components/ParcelSizeValue';
import { PurchaseOption, PurchaseBreakdownRows, parsePurchaseBudget } from '@/components/PurchaseOption';
import { checkPurchaseBudget, purchaseChargeCents } from '@/lib/purchase';
import {
  ITEM_CATEGORIES,
  FORBIDDEN_CATEGORIES,
  MIN_COMPENSATION_EUR,
  MAX_COMPENSATION_EUR,
  SENDER_LOW_EUR,
  PARCEL_SIZES,
  MAX_DECLARED_VALUE_EUR,
} from '@/lib/constants';
import { isVagueDescription, detectRiskKeywords } from '@/lib/safety';
import { attestationStatement } from '@/lib/attestations';
import { formatShortDate, displayName, nameInitial, formatEuros, priceBreakdown } from '@/lib/utils';
import { countryDisplayName, cityDisplayName } from '@/lib/countries';
import { useI18n } from '@/lib/i18n/context';
import { userMessage } from '@/lib/user-error';
import { useAuth } from '@/lib/supabase/auth-provider';
import { browser } from '@/lib/supabase/queries';
import type { ItemCategory, AvailableSpace } from '@/lib/types';
import type { MatchingTrip, TieredMatchingTrip } from '@/lib/supabase/queries';

// The flow now has TWO modes:
//   - "choose" : search bar + travelers → instant book via modal (default)
//   - "public" : fallback wizard for when no traveler matches or user opts out
type Mode = 'choose' | 'public';

// Persist the in-progress request form so it survives the identity-
// verification round-trip (a full redirect to Stripe and back). Expires after
// 24h so a stale route/date doesn't resurface days later.
const DRAFT_KEY = 'jibly:envoyer-draft';
const DRAFT_TTL = 24 * 60 * 60 * 1000;
function loadEnvoyerDraft(): any {
  if (typeof window === 'undefined') return null;
  try {
    const d = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || 'null');
    if (!d || !d._ts || Date.now() - d._ts > DRAFT_TTL) return null;
    return d;
  } catch {
    return null;
  }
}

export default function EnvoyerPage() {
  const { t, locale } = useI18n();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const gate = useIdentityGate();
  const STEPS = [t.send_step_route, t.send_step_item, t.send_step_details, t.send_step_confirm];

  // True once any saved draft has been restored (see effect below). Until
  // then we don't persist, so we never clobber the draft with defaults.
  const [draftRestored, setDraftRestored] = useState(false);

  // Mode controls whether we're on the search bar (choose) or in the
  // public-request wizard. Users start in 'choose' — they see travelers
  // first and only fall back to the wizard if needed.
  const [mode, setMode] = useState<Mode>('choose');

  // ---- Shared form data (used by both modes) ----
  const [fromCity, setFromCity] = useState('');
  const [fromCountry, setFromCountry] = useState('');
  const [toCity, setToCity] = useState('');
  const [toCountry, setToCountry] = useState('');
  const [date, setDate] = useState('');

  // ---- Live preview of matching trips ----
  // Tiered results: exact city→city first, then country-level alternatives
  // (départ ailleurs dans le pays, arrivée ailleurs dans le pays, …). Each
  // trip carries a `tier` so we can group them in the UI.
  const [tieredTrips, setTieredTrips] = useState<TieredMatchingTrip[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  // ---- Instant-booking modal state ----
  const [tripToBook, setTripToBook] = useState<MatchingTrip | null>(null);

  // ---- Public-request wizard state (only used in 'public' mode) ----
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<ItemCategory | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [size, setSize] = useState<AvailableSpace | null>(null);
  const [declaredValue, setDeclaredValue] = useState('');
  // Who collects the parcel at destination. true = the sender; false = a third
  // party whose name goes in recipientName.
  const [recipientSelf, setRecipientSelf] = useState(true);
  const [recipientName, setRecipientName] = useState('');
  const [budget, setBudget] = useState(30);
  // « Achète-le pour moi » (lib/purchase.ts)
  const [buyForMe, setBuyForMe] = useState(false);
  const [purchaseBudget, setPurchaseBudget] = useState('');
  const [purchaseLink, setPurchaseLink] = useState('');
  const purchaseBudgetEur = buyForMe ? parsePurchaseBudget(purchaseBudget) : NaN;
  const purchaseExtra = checkPurchaseBudget(purchaseBudgetEur)
    ? purchaseChargeCents(purchaseBudgetEur) / 100
    : 0;
  const [terms, setTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Live search for travelers — debounced. Fires while in 'choose' mode only.
  // Tiered match: one country→country query, classified into exact /
  // pays→ville / ville→pays / pays→pays. If we don't know both countries
  // (cities typed freeform rather than picked), fall back to an exact-only
  // city match.
  useEffect(() => {
    if (mode !== 'choose') return;
    if (!fromCity || !toCity || !date) {
      setTieredTrips([]);
      return;
    }
    let cancelled = false;
    setPreviewLoading(true);
    const handle = setTimeout(async () => {
      try {
        let results: TieredMatchingTrip[];
        if (fromCountry && toCountry) {
          results = await browser.listMatchingTripsTiered(
            fromCountry, toCountry, fromCity, toCity, date, user?.id || null
          );
        } else {
          const strict = await browser.listMatchingTripsForRequest(
            fromCity, toCity, date, user?.id || null
          );
          results = strict.map((t) => ({ ...t, tier: 'exact' as const }));
        }
        if (cancelled) return;
        setTieredTrips(results);
      } catch (e) {
        console.warn('[envoyer] preview failed:', e);
        if (!cancelled) setTieredTrips([]);
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [fromCity, toCity, fromCountry, toCountry, date, mode, user?.id]);

  // Restore a draft saved before an identity-verification redirect (same
  // rationale as /voyager: the redirect fully reloads the page). Done in an
  // effect — not useState initialisers — to avoid an SSR hydration mismatch.
  useEffect(() => {
    // A route handed to us in the URL beats anything saved. It only gets here
    // from a link we wrote ourselves — the "find another traveller" button and
    // email a sender gets when their traveller cancels — and that is a fresh,
    // explicit intent, whereas the draft is whatever they last half-filled.
    const params =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const linkedFrom = params?.get('from')?.trim();
    const linkedTo = params?.get('to')?.trim();

    const d = loadEnvoyerDraft();
    if (d) {
      setMode(d.mode ?? 'choose');
      setFromCity(d.fromCity ?? '');
      setFromCountry(d.fromCountry ?? '');
      setToCity(d.toCity ?? '');
      setToCountry(d.toCountry ?? '');
      setDate(d.date ?? '');
      setStep(d.step ?? 0);
      setCategory(d.category ?? null);
      setItemTitle(d.itemTitle ?? '');
      setDescription(d.description ?? '');
      // The file is already uploaded by this point, so the URL survives the
      // identity redirect on its own — restoring it saves picking again.
      setPhotoUrl(d.photoUrl ?? null);
      setSize(d.size ?? null);
      setDeclaredValue(d.declaredValue ?? '');
      setRecipientSelf(d.recipientSelf ?? true);
      setRecipientName(d.recipientName ?? '');
      setBudget(d.budget ?? 30);
      setBuyForMe(d.buyForMe ?? false);
      setPurchaseBudget(d.purchaseBudget ?? '');
      setPurchaseLink(d.purchaseLink ?? '');
      setTerms(d.terms ?? false);
    }

    if (linkedFrom && linkedTo) {
      // Back to the search, not into the middle of a half-finished wizard.
      setMode('choose');
      setStep(0);
      setFromCity(linkedFrom);
      setToCity(linkedTo);
      setFromCountry(params?.get('fromCountry')?.trim() ?? '');
      setToCountry(params?.get('toCountry')?.trim() ?? '');
      // Their old date is why they are here — it belonged to a trip that is
      // not happening. Left blank so the picker asks for a new one rather than
      // silently searching against a date that is now meaningless.
      setDate('');
      const url = new URL(window.location.href);
      ['from', 'to', 'fromCountry', 'toCountry'].forEach((k) => url.searchParams.delete(k));
      window.history.replaceState({}, '', url.toString());
    }

    setDraftRestored(true);
  }, []);

  // Persist on every change so the identity-verification redirect doesn't wipe
  // the user's progress. Gated on draftRestored so it can't overwrite the
  // saved draft with defaults before the restore effect above has run.
  useEffect(() => {
    if (!draftRestored || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          _ts: Date.now(),
          mode, step, fromCity, fromCountry, toCity, toCountry, date,
          category, itemTitle, description, photoUrl, size, declaredValue,
          recipientSelf, recipientName, budget, terms,
          buyForMe, purchaseBudget, purchaseLink,
        })
      );
    } catch {
      /* ignore quota / private-mode errors */
    }
  }, [draftRestored, mode, step, fromCity, fromCountry, toCity, toCountry, date,
      category, itemTitle, description, size, declaredValue, recipientSelf, recipientName, budget, terms,
      buyForMe, purchaseBudget, purchaseLink]);

  // ---- WIZARD canNext (public mode only) ----
  const canNext = () => {
    if (step === 0) return fromCity && toCity && date;
    if (step === 1) {
      // Title is required; description is optional.
      if (!category || !itemTitle.trim()) return false;
      // Size and value are required now that the Terms say the sender provides
      // them — an optional field the Terms describe as mandatory is the worst
      // of both.
      if (!size) return false;
      const v = Number(declaredValue);
      if (!declaredValue || !Number.isFinite(v) || v < 0 || v > MAX_DECLARED_VALUE_EUR) {
        return false;
      }
      // The item name must be specific — the traveler needs to know exactly
      // what they carry. Block "colis", "cadeau", "médicaments", etc.
      if (isVagueDescription(itemTitle)) return false;
      // If a third party collects, their name is required.
      if (!recipientSelf && !recipientName.trim()) return false;
      if (buyForMe && !checkPurchaseBudget(purchaseBudgetEur)) return false;
      return true;
    }
    if (step === 2) return budget > 0;
    if (step === 3) return terms;
    return false;
  };

  // ---- PUBLIC-MODE SUBMIT ----
  async function handlePublicSubmit() {
    if (!user) {
      router.push('/login?next=/envoyer');
      return;
    }
    // Identity must be verified before a request can be published.
    if (!gate.ensureVerified()) return;
    if (!fromCity || !toCity || !category) return;
    if (
      fromCity.trim().toLowerCase() === toCity.trim().toLowerCase() &&
      fromCountry.trim().toLowerCase() === toCountry.trim().toLowerCase()
    ) {
      setSubmitError(t.error_same_route);
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      await browser.createShippingRequest({
        user_id: user.id,
        item_title: itemTitle.trim() || null,
        item_category: category,
        item_description: description,
        pickup_country: fromCountry,
        pickup_city: fromCity,
        destination_country: toCountry,
        destination_city: toCity,
        recipient_name: recipientSelf ? null : recipientName.trim(),
        desired_delivery_date: date,
        budget,
        // The band's ceiling, so it compares with a traveller's capacity.
        weight_kg: PARCEL_SIZES.find((s) => s.value === size)?.maxKg ?? null,
        declared_value_eur: declaredValue ? Number(declaredValue) : null,
        urgency_level: 'standard',
        prescription_url: null,
        photo_url: photoUrl,
        terms_agreed_at: new Date().toISOString(),
        status: 'pending',
        // Only sent for a purchase, so ordinary requests never depend on the
        // 2026-12-02-buy-for-me.sql columns.
        ...(buyForMe && checkPurchaseBudget(purchaseBudgetEur)
          ? {
              purchase_budget_eur: purchaseBudgetEur,
              purchase_item_link: purchaseLink.trim() ? purchaseLink.trim().slice(0, 300) : null,
            }
          : {}),
      });
      // Request published — clear the saved draft so it doesn't resurface.
      try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(userMessage(t, err, t.auth_error_generic));
    } finally {
      setSubmitting(false);
    }
  }

  function switchToPublic() {
    // Preserve what they typed in the search bar — no need to ask again.
    // Jump to step 1 since the route is already filled in.
    setMode('public');
    setStep(1);
  }

  // =========================================================================
  // SUCCESS SCREEN (public-mode only — instant-booking handles its own redirect)
  // =========================================================================
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 py-20">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center"
        >
          <div className="w-14 h-14 rounded-full bg-mint-500 mx-auto flex items-center justify-center mb-7">
            <Check className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-600 mb-4 tracking-[-0.025em]">
            {t.send_success_title}
          </h1>
          <p className="text-[16px] text-ink-400 mb-9 leading-relaxed">
            {t.env_success_subtitle}
          </p>
          <div className="flex flex-col gap-2.5">
            <Link href="/me">
              <Button variant="secondary" fullWidth>{t.nav_my_space}</Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" fullWidth>{t.send_success_back}</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // CHOOSE MODE — search bar + travelers list
  // =========================================================================
  if (mode === 'choose') {
    const hasRouteAndDate = fromCity && toCity && date;

    // Split tiered results into their groups (already ordered closest-first).
    const exactTrips = tieredTrips.filter((t) => t.tier === 'exact');
    const fromCountryTrips = tieredTrips.filter((t) => t.tier === 'from_country');
    const toCountryTrips = tieredTrips.filter((t) => t.tier === 'to_country');
    const bothCountryTrips = tieredTrips.filter((t) => t.tier === 'both_country');
    const hasResults = tieredTrips.length > 0;
    const hasAlternatives =
      fromCountryTrips.length + toCountryTrips.length + bothCountryTrips.length > 0;

    // One group block: heading + count + up-to-8 bookable cards.
    const renderGroup = (trips: TieredMatchingTrip[], label: string) => (
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-lavender-500" />
          <p className="text-[14px] font-semibold text-ink-600">{label}</p>
          <span className="text-[13px] text-ink-400">
            {trips.length === 1
              ? t.env_traveler_count_one
              : t.env_traveler_count_other.replace('{count}', String(trips.length))}
          </span>
        </div>
        <div className="space-y-2.5">
          {trips.slice(0, 8).map((trip) => (
            <TripBookableCard
              key={trip.id}
              trip={trip}
              onBook={() => {
                if (gate.ensureVerified()) setTripToBook(trip);
              }}
            />
          ))}
          {trips.length > 8 && (
            <p className="text-[12px] text-ink-400 text-center pt-2">
              {t.env_more_travelers.replace('{count}', String(trips.length - 8))}
            </p>
          )}
        </div>
      </div>
    );

    return (
      <div className="min-h-screen py-12 lg:py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="mb-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-600 mb-3 tracking-[-0.03em]">
              {t.send_title}
            </h1>
            <p className="text-[16px] text-ink-400 leading-relaxed">
              {t.env_choose_subtitle}
            </p>
          </div>

          {/* Horizontal search bar — same look as the home */}
          <div className="bg-white rounded-3xl shadow-[0_8px_40px_-12px_rgba(24,20,16,0.10)] border border-ink-50/60 p-2">
            <div className="flex flex-col md:flex-row md:items-stretch">
              <div className="relative px-5 py-3.5 rounded-2xl hover:bg-cream-50/60 transition-colors text-start flex-1 min-w-0">
                <label className="block text-[11px] font-semibold text-ink-500 tracking-[0.08em] uppercase mb-1.5">
                  {t.search_label_from}
                </label>
                <CountryCityPicker
                  country={fromCountry}
                  city={fromCity}
                  onChange={({ country, city }) => {
                    setFromCountry(country);
                    setFromCity(city);
                  }}
                  enableNearby
                />
              </div>

              <div className="hidden md:block w-px bg-ink-50 my-3 flex-shrink-0" />

              <div className="relative px-5 py-3.5 rounded-2xl hover:bg-cream-50/60 transition-colors text-start flex-1 min-w-0">
                <label className="block text-[11px] font-semibold text-ink-500 tracking-[0.08em] uppercase mb-1.5">
                  {t.search_label_to}
                </label>
                <CountryCityPicker
                  country={toCountry}
                  excludeCountry={fromCountry}
                  city={toCity}
                  onChange={({ country, city }) => {
                    setToCountry(country);
                    setToCity(city);
                  }}
                />
              </div>

              <div className="hidden md:block w-px bg-ink-50 my-3 flex-shrink-0" />

              <div className="relative px-5 py-3.5 rounded-2xl hover:bg-cream-50/60 transition-colors text-start flex-1 min-w-0">
                <label className="block text-[11px] font-semibold text-ink-500 tracking-[0.08em] uppercase mb-1.5">
                  {t.search_label_before}
                </label>
                <div className="relative">
                  <Calendar className="absolute start-0 top-1 w-3.5 h-3.5 text-ink-300 pointer-events-none" />
                  <DateField
                    value={date}
                    onChange={setDate}
                    min={todayLocal()}
                    className="w-full ps-5 pe-2 bg-transparent text-[15px] text-ink-600 focus:outline-none num-display"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results section */}
          <div className="mt-8">
            {!hasRouteAndDate ? (
              <p className="text-[14px] text-ink-400 text-center py-8">
                {t.env_fill_route_prompt}
              </p>
            ) : previewLoading ? (
              <div className="flex items-center justify-center gap-2.5 py-8 text-[13px] text-ink-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.env_searching_travelers}</span>
              </div>
            ) : hasResults ? (
              <div className="space-y-8">
                {/* Exact city→city matches — the primary, instantly-bookable list */}
                {exactTrips.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles className="w-4 h-4 text-lavender-500" />
                      <p className="text-[14px] font-semibold text-ink-600">
                        {exactTrips.length === 1
                          ? t.env_travelers_available_one
                          : t.env_travelers_available_other.replace('{count}', String(exactTrips.length))}
                      </p>
                      <span className="text-[13px] text-ink-400">
                        {t.env_before_date.replace('{date}', formatShortDate(date))}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {exactTrips.slice(0, 8).map((trip) => (
                        <TripBookableCard
                          key={trip.id}
                          trip={trip}
                          onBook={() => {
                            // Block booking + payment until identity is verified.
                            if (gate.ensureVerified()) setTripToBook(trip);
                          }}
                        />
                      ))}
                      {exactTrips.length > 8 && (
                        <p className="text-[12px] text-ink-400 text-center pt-2">
                          {t.env_more_travelers.replace('{count}', String(exactTrips.length - 8))}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Country-level alternatives, grouped closest-first */}
                {hasAlternatives && (
                  <div className="space-y-6">
                    {exactTrips.length > 0 && (
                      <div className="flex items-center gap-3">
                        <div className="h-px flex-1 bg-ink-100" />
                        <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-400">
                          {t.env_alternatives_title}
                        </span>
                        <div className="h-px flex-1 bg-ink-100" />
                      </div>
                    )}
                    {fromCountryTrips.length > 0 &&
                      renderGroup(
                        fromCountryTrips,
                        t.env_tier_from_country
                          .replace('{country}', countryDisplayName(fromCountry, locale))
                          .replace('{city}', cityDisplayName(toCity, locale))
                      )}
                    {toCountryTrips.length > 0 &&
                      renderGroup(
                        toCountryTrips,
                        t.env_tier_to_country
                          .replace('{city}', cityDisplayName(fromCity, locale))
                          .replace('{country}', countryDisplayName(toCountry, locale))
                      )}
                    {bothCountryTrips.length > 0 &&
                      renderGroup(
                        bothCountryTrips,
                        t.env_tier_both_country
                          .replace('{from}', countryDisplayName(fromCountry, locale))
                          .replace('{to}', countryDisplayName(toCountry, locale))
                      )}
                  </div>
                )}

                <div className="mt-6 pt-6 border-t border-ink-100">
                  <button
                    onClick={switchToPublic}
                    className="w-full text-center text-[14px] text-ink-500 hover:text-ink-600 transition-colors group"
                  >
                    {t.env_none_suitable}{' '}
                    <span className="font-semibold underline underline-offset-2 group-hover:text-lavender-600">
                      {t.env_publish_public_request}
                    </span>{' '}
                    <ArrowRight className="rtl:-scale-x-100 inline w-3.5 h-3.5 -mt-0.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            ) : (
              /* Nobody on this route — the moment a sender is most likely to
                 close the tab. It used to read as a dead end with a quiet
                 button underneath: the headline said "no traveller", the way
                 out was one line of grey text below it.
                 The offer leads now, and it is the honest one — publishing
                 costs nothing and commits to nothing, since payment only
                 happens if they accept an offer later. No new mechanism:
                 switchToPublic is the wizard that already exists.
                 A plain JS comment, not a braced JSX one: this sits in a
                 ternary branch, which takes a single expression, so braces
                 here parse as an object literal and the error surfaces
                 hundreds of lines earlier. */
              <div className="max-w-md mx-auto my-8 rounded-2xl bg-lavender-50 border border-lavender-200 px-6 py-8 text-center">
                <div className="w-14 h-14 rounded-full bg-white mx-auto flex items-center justify-center mb-5">
                  <Plane className="w-6 h-6 text-lavender-500" />
                </div>
                <p className="text-[13px] font-semibold text-ink-400 mb-1.5">
                  {t.env_no_traveler_this_route}
                </p>
                <h3 className="text-[21px] font-extrabold text-ink-600 mb-3 tracking-[-0.02em] text-balance">
                  {t.env_publish_free_title}
                </h3>
                <p className="text-[14px] text-ink-500 mb-6 leading-relaxed">
                  {t.env_no_traveler_publish_hint}
                </p>
                <Button onClick={switchToPublic}>
                  {t.env_publish_free_cta}
                  <ArrowRight className="rtl:-scale-x-100 w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* INSTANT BOOKING MODAL */}
        <AnimatePresence>
          {tripToBook && user && (
            <InstantBookModal
              trip={tripToBook}
              senderId={user.id}
              // Use the trip's real route, not the search query — for an
              // alternative-tier match (e.g. Paris→Tunis booked from a
              // Marseille→Tunis search) the handoff happens on the traveler's
              // actual route, so the booking must record that.
              pickupCity={tripToBook.departure_city}
              destinationCity={tripToBook.arrival_city}
              onClose={() => setTripToBook(null)}
              onSuccess={() => router.push('/me')}
            />
          )}
        </AnimatePresence>

        {gate.modal}
      </div>
    );
  }

  // =========================================================================
  // PUBLIC WIZARD — for when no traveler matched or user opted out
  // =========================================================================
  return (
    <div className="min-h-screen py-12 lg:py-20">
      <div className="mx-auto max-w-2xl px-5 sm:px-8">
        <div className="mb-6">
          <button
            onClick={() => setMode('choose')}
            className="inline-flex items-center gap-1.5 text-[13px] text-ink-400 hover:text-ink-600 transition-colors"
          >
            <ArrowLeft className="rtl:-scale-x-100 w-3.5 h-3.5" />
            {t.env_back_to_travelers}
          </button>
        </div>

        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-600 mb-3 tracking-[-0.03em]">
            {t.env_public_request_title}
          </h1>
          <p className="text-[16px] text-ink-400 leading-relaxed">
            {t.env_public_request_subtitle}
          </p>
        </div>

        <div className="mb-10">
          <Stepper steps={STEPS} current={step} />
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-ink-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              {step === 0 && (
                <div className="space-y-5">
                  <h2 className="text-xl font-bold text-ink-600 tracking-[-0.015em]">{t.send_route_title}</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium text-ink-500 mb-2">{t.send_label_from}</label>
                      <CountryCityPicker
                        country={fromCountry}
                        city={fromCity}
                        onChange={({ country, city }) => {
                          setFromCountry(country);
                          setFromCity(city);
                        }}
                        enableNearby
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-ink-500 mb-2">{t.send_label_to}</label>
                      <CountryCityPicker
                        country={toCountry}
                        excludeCountry={fromCountry}
                        city={toCity}
                        onChange={({ country, city }) => {
                          setToCountry(country);
                          setToCity(city);
                        }}
                      />
                    </div>
                  </div>
                  <DateField
                    label={t.send_label_date}
                    value={date}
                    onChange={setDate}
                    min={todayLocal()}
                    className="w-full rounded-xl border border-ink-100 bg-white px-4 py-3 text-[15px] text-ink-600 transition-colors focus:border-ink-500 focus:outline-none focus:ring-2 focus:ring-ink-100"
                  />
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-ink-600 tracking-[-0.015em]">{t.send_item_title}</h2>

                  <div className="grid grid-cols-2 gap-3">
                    {ITEM_CATEGORIES.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setCategory(c.value)}
                        className={`p-4 rounded-2xl border text-start transition-all ${
                          category === c.value
                            ? 'border-ink-500 bg-cream-100'
                            : 'border-ink-100 bg-white hover:border-ink-300'
                        }`}
                      >
                        <div className="text-2xl mb-2">{c.icon}</div>
                        <div className="font-semibold text-[15px] text-ink-600">{t[c.labelKey]}</div>
                        <div className="text-[13px] text-ink-400 mt-1">{t[c.descKey]}</div>
                      </button>
                    ))}
                  </div>

                  {/* « Achète-le pour moi » — right under the categories. */}
                  <PurchaseOption
                    enabled={buyForMe}
                    onEnabled={setBuyForMe}
                    budget={purchaseBudget}
                    onBudget={setPurchaseBudget}
                    link={purchaseLink}
                    onLink={setPurchaseLink}
                  />

                  {category === 'otc' && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-butter-50 border border-butter-200 rounded-2xl p-4"
                    >
                      <p className="text-[13px] text-ink-600 leading-relaxed flex items-start gap-2">
                        <span className="text-base flex-shrink-0">⚠️</span>
                        <span>{t.send_certify_otc_disclaimer}</span>
                      </p>
                    </motion.div>
                  )}

                  <div>
                    <Input
                      label={t.send_item_name_label}
                      placeholder={t.send_item_name_placeholder}
                      value={itemTitle}
                      onChange={(e) => setItemTitle(e.target.value)}
                      maxLength={60}
                    />
                    {itemTitle.trim().length > 0 && isVagueDescription(itemTitle) && (
                      <p className="mt-2 text-[13px] text-blush-500 leading-relaxed">
                        {t.safety_vague_desc}
                      </p>
                    )}
                  </div>

                  <Textarea
                    label={`${t.send_label_description} (${t.common_optional})`}
                    placeholder={t.send_placeholder_description}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />

                  {/* Right after the description, because both answer the
                      traveller's one question: what am I actually carrying. */}
                  <ParcelPhotoInput value={photoUrl} onChange={setPhotoUrl} />

                  <ParcelSizeValue
                    size={size}
                    onSize={setSize}
                    value={declaredValue}
                    onValue={setDeclaredValue}
                  />

                  {detectRiskKeywords(`${itemTitle} ${description}`).length > 0 && (
                    <div className="bg-butter-50 border border-butter-200 rounded-2xl p-4">
                      <p className="text-[13px] text-ink-600 leading-relaxed flex items-start gap-2">
                        <span className="text-base flex-shrink-0">⚠️</span>
                        <span>{t.safety_sensitive_alert}</span>
                      </p>
                    </div>
                  )}

                  <RecipientPicker
                    self={recipientSelf}
                    name={recipientName}
                    onSelfChange={setRecipientSelf}
                    onNameChange={setRecipientName}
                  />

                  <div className="rounded-2xl bg-blush-50 p-4">
                    <p className="text-[12px] font-semibold text-blush-500 uppercase tracking-[0.08em] mb-2.5">
                      {t.send_forbidden_title}
                    </p>
                    <p className="text-[14px] text-ink-500 leading-relaxed">
                      {FORBIDDEN_CATEGORIES[locale].join(' · ')}
                    </p>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-7">
                  <h2 className="text-xl font-bold text-ink-600 tracking-[-0.015em]">{t.send_details_title}</h2>

                  <div>
                    <div className="flex items-baseline justify-between mb-3">
                      <label className="block text-[14px] font-semibold text-ink-500">{t.send_label_budget}</label>
                      <div className="flex items-baseline text-2xl font-bold text-ink-600 num-display tracking-[-0.02em]">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={budget}
                          aria-label={t.send_label_budget}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/[^0-9]/g, '');
                            setBudget(digits === '' ? 0 : Math.min(Number(digits), 20000));
                          }}
                          onBlur={() =>
                            // Whole euros. The slider can only land on
                            // multiples of five, but this field is free text,
                            // and compensation columns are integers — what a
                            // sender offers is a round number even though what
                            // they end up paying is not.
                            setBudget((b) =>
                              Math.max(
                                MIN_COMPENSATION_EUR,
                                Math.min(Math.round(b) || MIN_COMPENSATION_EUR, MAX_COMPENSATION_EUR)
                              )
                            )
                          }
                          style={{ width: `${String(budget).length + 0.5}ch` }}
                          className="bg-transparent text-end outline-none focus:text-mint-700"
                        />
                        <span>{t.common_eur}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={MIN_COMPENSATION_EUR}
                      max={MAX_COMPENSATION_EUR}
                      step={5}
                      value={Math.min(budget, MAX_COMPENSATION_EUR)}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="w-full h-1.5 bg-ink-100 rounded-full appearance-none accent-ink-500"
                    />
                    <div className="flex justify-between text-[12px] text-ink-300 mt-2">
                      <span>{MIN_COMPENSATION_EUR}{t.common_eur}</span>
                      <span>{MAX_COMPENSATION_EUR}{t.common_eur}</span>
                    </div>

                    {/* What the sender actually pays. The number above is what
                        the TRAVELER receives — the fee rides on top and is the
                        sender's — so showing only the budget meant the total
                        first appeared at the payment screen. */}
                    <div className="mt-4 rounded-xl bg-cream-100 border border-ink-50 px-4 py-3 space-y-1.5">
                      <div className="flex justify-between text-[13px] text-ink-500">
                        <span>{t.send_traveller_receives}</span>
                        <span className="num-display">{formatEuros(budget)}</span>
                      </div>
                      <div className="flex justify-between text-[13px] text-ink-500">
                        <span>{t.prof_jibly_protection_fee}</span>
                        <span className="num-display">{formatEuros(priceBreakdown(budget).fees)}</span>
                      </div>
                      {buyForMe && <PurchaseBreakdownRows budgetEur={purchaseBudgetEur} />}
                      <div className="flex justify-between text-[14px] font-semibold text-ink-900 pt-1.5 border-t border-ink-100">
                        <span>{t.send_you_pay}</span>
                        <span className="num-display">
                          {formatEuros(Math.round((priceBreakdown(budget).total + purchaseExtra) * 100) / 100)}
                        </span>
                      </div>
                      {purchaseExtra > 0 && (
                        <p className="text-[12px] text-ink-400 pt-1">{t.buy_unused_refunded}</p>
                      )}
                    </div>
                    {/* A warning, not a gate: a sender who wants to try at 10 €
                        still publishes. The old "above 80 €" note is gone — the
                        ceiling makes it unreachable. */}
                    {budget < SENDER_LOW_EUR && (
                      <p className="flex items-start gap-2 text-[13px] text-butter-700 bg-butter-50 border border-butter-200 rounded-xl px-3.5 py-2.5 mt-4 leading-relaxed">
                        <span className="flex-shrink-0">💡</span>
                        <span>{t.send_budget_hint_low}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-ink-600 tracking-[-0.015em]">{t.send_confirm_title}</h2>

                  <div className="bg-cream-100 rounded-2xl p-5 space-y-3 text-[14px]">
                    <Row label={t.send_recap_route} value={`${cityDisplayName(fromCity, locale)} → ${cityDisplayName(toCity, locale)}`} />
                    <Row label={t.send_recap_date} value={date} />
                    <Row label={t.send_recap_item} value={category ? t[ITEM_CATEGORIES.find(c => c.value === category)!.labelKey] : '-'} />
                    <Row label={t.send_recipient_label} value={recipientSelf ? t.send_recipient_me : recipientName.trim() || t.send_recipient_other} />
                    <Row label={t.send_recap_budget} value={`${budget}${t.common_eur}`} />
                    {purchaseExtra > 0 && (
                      <Row label={t.buy_toggle_title} value={formatEuros(purchaseBudgetEur)} />
                    )}
                  </div>

              <Checkbox
                    name="certify"
                    checked={terms}
                    onChange={(e) => setTerms(e.target.checked)}
                    label={
                      <span className="text-[13px] text-ink-600 leading-relaxed">
                        {t.send_certify_label}
                      </span>
                    }
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {submitError && (
            <div className="mt-5 rounded-xl bg-blush-50 px-4 py-3 text-[14px] text-blush-500">
              {submitError}
            </div>
          )}

          <div className="flex gap-3 mt-8 pt-6 border-t border-ink-50">
            {step > 0 && (
              <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={submitting}>
                <ArrowLeft className="rtl:-scale-x-100 w-4 h-4" />
                {t.common_back}
              </Button>
            )}
            <div className="flex-1" />
            {step < STEPS.length - 1 ? (
              <Button disabled={!canNext()} onClick={() => setStep(step + 1)}>
                {t.common_next}
                <ArrowRight className="rtl:-scale-x-100 w-4 h-4" />
              </Button>
            ) : (
              <Button disabled={!canNext() || submitting || authLoading} onClick={handlePublicSubmit}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {t.send_publish}
              </Button>
            )}
          </div>
        </div>
      </div>

      {gate.modal}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-ink-400">{label}</span>
      <span className="font-semibold text-ink-600 text-end">{value}</span>
    </div>
  );
}

// =============================================================================
// RecipientPicker — "Moi" / "Quelqu'un d'autre" toggle. When a third party
// collects the parcel, reveals a name field. Shared by both flows (wizard +
// instant-book modal).
// =============================================================================
function RecipientPicker({
  self,
  name,
  onSelfChange,
  onNameChange,
}: {
  self: boolean;
  name: string;
  onSelfChange: (v: boolean) => void;
  onNameChange: (v: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div>
      <label className="block text-[13px] font-semibold text-ink-500 mb-2.5">
        {t.send_recipient_label}
      </label>
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { value: true, label: t.send_recipient_me },
          { value: false, label: t.send_recipient_other },
        ].map((opt) => {
          const active = self === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => onSelfChange(opt.value)}
              className={`px-3 py-2.5 rounded-xl border text-[14px] font-medium transition-all ${
                active
                  ? 'border-ink-500 bg-cream-100 text-ink-600'
                  : 'border-ink-100 bg-white text-ink-500 hover:border-ink-300'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {!self && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 space-y-3"
        >
          {/* The code, before the question about the person.
              Sending to someone else quietly adds a step the sender does not
              know about until the night the parcel lands: the delivery code
              goes to THEM, and the traveller cannot close the delivery without
              it. Discovering that at the airport is how a parcel sits in
              someone's bag for a week. Telling them here costs one sentence. */}
          <div className="rounded-2xl bg-butter-50 border border-butter-200 px-4 py-3">
            <p className="text-[13px] text-ink-600 leading-relaxed">
              {t.send_recipient_code_notice}
            </p>
          </div>

          {/* A relationship rather than a name. Nothing has ever displayed the
              recipient's name — not to the traveller, not in the admin — so it
              was personal data collected for nobody. The delivery code is what
              proves who is collecting; "ma mère" tells the traveller what they
              need and names no one. */}
          <Input
            label={t.send_recipient_rel_label}
            placeholder={t.send_recipient_rel_placeholder}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            maxLength={80}
          />
        </motion.div>
      )}
    </div>
  );
}

// =============================================================================
// TripBookableCard — clickable card with a "Réserver" button.
// =============================================================================
function TripBookableCard({
  trip,
  onBook,
}: {
  trip: MatchingTrip;
  onBook: () => void;
}) {
  const { t } = useI18n();
  const name = displayName(trip.user?.full_name) || t.env_traveler_default;
  const initial = nameInitial(trip.user?.full_name);
  const verified =
    trip.user?.verification_level === 'id_verified' ||
    trip.user?.verification_level === 'trusted';

  return (
    <div className="bg-white rounded-xl px-3 py-2.5 border border-ink-50 hover:border-ink-200 transition-colors">
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-lavender-100 flex items-center justify-center font-bold text-[13px] text-lavender-700">
          {initial}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[14px] flex-wrap">
            <span className="font-semibold text-ink-600">{name}</span>
            {verified ? (
              <ShieldCheck className="w-3.5 h-3.5 text-mint-500" strokeWidth={2.5} />
            ) : (
              // Not verified yet: a traveller verifies when accepting a first
              // parcel, and no booking can be confirmed before that. Say so,
              // rather than leave the sender wondering.
              <span
                className="inline-flex items-center gap-1 text-[11px] text-ink-400"
                title={t.verif_pending_hint}
              >
                <ShieldCheck className="w-3 h-3" strokeWidth={2} />
                {t.verif_pending}
              </span>
            )}
            {/* Rating hidden until it is computed from reviews — see
                ProfileClient. The `> 0` guard was not enough: a seeded score
                still shows, and it is earned by nobody. */}
            {(trip.user?.trips_completed ?? 0) > 0 && (
              <span className="text-[11px] text-ink-300">
                {t.env_trips_completed.replace('{count}', String(trip.user!.trips_completed))}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-ink-400 mt-0.5">
            <Plane className="w-3 h-3 -rotate-12" />
            <span className="num-display">{formatShortDate(trip.departure_date)}</span>
            {trip.flight_number && (
              <span className="text-ink-300">· {trip.flight_number}</span>
            )}
            <span className="text-ink-300">·</span>
            <span className="font-semibold text-ink-600 num-display">
              {formatEuros(priceBreakdown(trip.compensation_min).total)}
            </span>
          </div>
          <div className="text-[11px] text-ink-300 mt-0.5">
            {[trip.departure_city, ...(trip.extra_departure_cities ?? [])].join(', ')} →{' '}
            {[trip.arrival_city, ...(trip.extra_arrival_cities ?? [])].join(', ')}
          </div>
        </div>
        <button
          type="button"
          onClick={onBook}
          className="flex-shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-ink-500 hover:bg-ink-600 text-cream-50 text-[12px] font-semibold transition-colors"
        >
          {t.env_book}
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// InstantBookModal — heart of the instant flow.
// Two phases: 1) describe package (category + description), 2) pay via Stripe.
// On success: creates a shipping_request + a booking_intent linking the trip.
// =============================================================================
function InstantBookModal({
  trip,
  senderId,
  pickupCity,
  destinationCity,
  onClose,
  onSuccess,
}: {
  trip: MatchingTrip;
  senderId: string;
  pickupCity: string;
  destinationCity: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { t, locale } = useI18n();
  const [phase, setPhase] = useState<'describe' | 'pay' | 'success'>('describe');
  const [category, setCategory] = useState<ItemCategory | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [size, setSize] = useState<AvailableSpace | null>(null);
  const [declaredValue, setDeclaredValue] = useState('');
  const [recipientSelf, setRecipientSelf] = useState(true);
  const [recipientName, setRecipientName] = useState('');
  const [certified, setCertified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  // « Achète-le pour moi » (lib/purchase.ts)
  const [buyForMe, setBuyForMe] = useState(false);
  const [purchaseBudget, setPurchaseBudget] = useState('');
  const [purchaseLink, setPurchaseLink] = useState('');
  const purchaseBudgetEur = buyForMe ? parsePurchaseBudget(purchaseBudget) : NaN;
  const purchaseOk = !buyForMe || checkPurchaseBudget(purchaseBudgetEur);
  const purchaseExtra =
    buyForMe && checkPurchaseBudget(purchaseBudgetEur) ? purchaseChargeCents(purchaseBudgetEur) / 100 : 0;

  const travelerName = displayName(trip.user?.full_name) || t.env_traveler_default_def;
  // The traveler sets their compensation; the sender pays that + the Jibly
  // fee on top (same model as the profile-booking flow). `price` is the TOTAL
  // the sender is charged, stored as proposed_price so the wallet (which nets
  // out the fee) stays consistent.
  const breakdown = priceBreakdown(trip.compensation_min);
  const price = breakdown.total;
 const canPay =
    !!category &&
    itemTitle.trim().length > 0 &&
    !isVagueDescription(itemTitle) &&
    (recipientSelf || recipientName.trim().length > 0) &&
    // Same requirement as the public wizard: the Terms say the sender provides
    // a size and a value, so both flows have to ask for them or the Terms are
    // wrong about whichever one does not.
    !!size &&
    !!declaredValue &&
    Number(declaredValue) >= 0 &&
    Number(declaredValue) <= MAX_DECLARED_VALUE_EUR &&
    purchaseOk &&
    certified;

  async function handleAuthorized(paymentIntentId: string) {
    if (!category) return;
    setBusy(true);
    setErr(null);
    try {
      const req = await browser.createShippingRequest({
        user_id: senderId,
        item_title: itemTitle.trim() || null,
        item_category: category,
        item_description: description,
        pickup_country: '',
        pickup_city: pickupCity,
        destination_country: '',
        destination_city: destinationCity,
        recipient_name: recipientSelf ? null : recipientName.trim(),
        desired_delivery_date: trip.departure_date,
        budget: price,
        weight_kg: PARCEL_SIZES.find((s) => s.value === size)?.maxKg ?? null,
        declared_value_eur: declaredValue ? Number(declaredValue) : null,
        urgency_level: 'standard',
        prescription_url: null,
        photo_url: photoUrl,
        status: 'matched',
        // The booking copies its item budget from this request (DB trigger),
        // and the capture checks it against what the card was charged.
        ...(purchaseExtra > 0
          ? {
              purchase_budget_eur: purchaseBudgetEur,
              purchase_item_link: purchaseLink.trim() ? purchaseLink.trim().slice(0, 300) : null,
            }
          : {}),
      });

      const booking = await browser.createBookingIntent({
        sender_id: senderId,
        traveler_trip_id: trip.id,
        traveler_user_id: trip.user_id,
        item_category: category,
        item_title: itemTitle.trim() || null,
        item_description: description,
        proposed_price: price,
        pickup_city: pickupCity,
        destination_city: destinationCity,
        payment_intent_id: paymentIntentId,
        payment_status: 'authorized',
        payment_amount: Math.round(price * 100) + Math.round(purchaseExtra * 100),
        shipping_request_id: req.id || null,
        photo_url: photoUrl,
        weight_kg: PARCEL_SIZES.find((s) => s.value === size)?.maxKg ?? null,
        declared_value_eur: declaredValue ? Number(declaredValue) : null,
        initiated_by: 'sender',
        user_certified_at: new Date().toISOString(),
      });

      // File what the sender just certified. user_certified_at above is a
      // timestamp the browser chose and nothing more — it cannot say what the
      // sentence said, which prohibited-items list was in force, or what the
      // parcel was described as. /api/attestation resolves all of that on the
      // server and writes an insert-only row. See lib/attestations.ts.
      //
      // Deliberately after the booking rather than before: there is no booking
      // to attach a declaration to until this succeeds. A failure here leaves
      // a booking without its record, which the migration's coverage query
      // finds — better than a declaration pointing at nothing.
      if ((booking as any)?.id) {
        await fetch('/api/attestation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingIntentId: (booking as any).id,
            kind: 'sender_certification',
            locale,
          }),
        }).catch((e) => console.warn('[envoyer] attestation failed:', e));
      }

      setPhase('success');
    } catch (e: any) {
      setErr(userMessage(t, e, t.env_creation_failed));
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-ink-600/40 backdrop-blur-sm"
      onClick={() => !busy && onClose()}
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream-50 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between mb-5">
          <div className="flex-1 min-w-0">
            {phase !== 'success' && (
              <>
                <div className="text-[11px] font-semibold text-lavender-500 tracking-[0.12em] uppercase mb-2">
                  {phase === 'describe' ? t.env_describe_parcel : t.env_confirm_payment}
                </div>
                <h2 className="text-2xl font-extrabold text-ink-600 tracking-[-0.02em]">
                  {t.env_book_traveler.replace('{name}', travelerName)}
                </h2>
                <div className="text-[13px] text-ink-400 mt-1.5">
                  {cityDisplayName(pickupCity, locale)} → {cityDisplayName(destinationCity, locale)} · {formatShortDate(trip.departure_date)}
                  {trip.flight_number && <> · {trip.flight_number}</>}
                </div>
                <div className="mt-2">
                  <div className="inline-flex items-baseline gap-1.5">
                    <span className="text-[11px] text-ink-300 uppercase tracking-[0.08em]">{t.prof_total}</span>
                    <span className="text-xl font-extrabold text-ink-600 num-display">
                      {formatEuros(Math.round((breakdown.total + purchaseExtra) * 100) / 100)}
                    </span>
                  </div>
                  <div className="text-[11px] text-ink-400 mt-0.5 num-display">
                    {t.prof_traveler_compensation}: {formatEuros(breakdown.traveler)} · {t.prof_jibly_protection_fee}: {formatEuros(breakdown.fees)}
                    {purchaseExtra > 0 && (
                      <> · {t.buy_item_budget}: {formatEuros(purchaseBudgetEur)} · {t.buy_processing_fee}: {formatEuros(Math.round((purchaseExtra - purchaseBudgetEur) * 100) / 100)}</>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            disabled={busy}
            className="p-1.5 -me-1 -mt-1 rounded-full hover:bg-ink-50 text-ink-400 disabled:opacity-50"
            aria-label={t.env_close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {phase === 'describe' ? (
            <motion.div
              key="describe"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <label className="block text-[13px] font-semibold text-ink-500 mb-3">
                  {t.env_parcel_category}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {ITEM_CATEGORIES.map((c) => {
                    const active = category === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setCategory(c.value)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-start transition-all ${
                          active
                            ? 'border-ink-500 bg-cream-100'
                            : 'border-ink-100 bg-white hover:border-ink-300'
                        }`}
                      >
                        <span className="text-lg flex-shrink-0">{c.icon}</span>
                        <span className="text-[13px] font-medium text-ink-600 truncate">
                          {t[c.labelKey]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* « Achète-le pour moi » — right under the categories. */}
              <PurchaseOption
                enabled={buyForMe}
                onEnabled={setBuyForMe}
                budget={purchaseBudget}
                onBudget={setPurchaseBudget}
                link={purchaseLink}
                onLink={setPurchaseLink}
              />

              <div>
                <Input
                  label={t.send_item_name_label}
                  placeholder={t.send_item_name_placeholder}
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  maxLength={60}
                />
                {itemTitle.trim().length > 0 && isVagueDescription(itemTitle) && (
                  <p className="mt-2 text-[13px] text-blush-500 leading-relaxed">
                    {t.safety_vague_desc}
                  </p>
                )}
              </div>

              <Textarea
                label={`${t.env_description_label} (${t.common_optional})`}
                placeholder={t.env_description_placeholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              {/* Same placement as the public-request form: the photo belongs
                  next to the description, not in a later step. */}
              <ParcelPhotoInput value={photoUrl} onChange={setPhotoUrl} />

              <ParcelSizeValue
                size={size}
                onSize={setSize}
                value={declaredValue}
                onValue={setDeclaredValue}
              />

              {detectRiskKeywords(`${itemTitle} ${description}`).length > 0 && (
                <div className="bg-butter-50 border border-butter-200 rounded-xl px-4 py-3">
                  <p className="text-[12px] text-ink-600 leading-relaxed flex items-start gap-2">
                    <span className="text-base flex-shrink-0">⚠️</span>
                    <span>{t.safety_sensitive_alert}</span>
                  </p>
                </div>
              )}

              <RecipientPicker
                self={recipientSelf}
                name={recipientName}
                onSelfChange={setRecipientSelf}
                onNameChange={setRecipientName}
              />

              {category === 'otc' && (
                <div className="bg-butter-50 border border-butter-200 rounded-xl px-4 py-3">
                  <p className="text-[12px] text-ink-600 leading-relaxed flex items-start gap-2">
                    <span className="text-base flex-shrink-0">⚠️</span>
                    <span>{t.send_certify_otc_disclaimer}</span>
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-mint-50 border border-mint-200/60 px-4 py-3 text-[12px] text-ink-500 leading-relaxed">
                <div className="font-bold text-mint-700 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t.env_protection_title}
                </div>
                {t.env_protection_desc}
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={certified}
                  onChange={(e) => setCertified(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-ink-300 text-ink-500 focus:ring-2 focus:ring-lavender-500/30 cursor-pointer"
                />
                <span className="text-[12px] text-ink-600 leading-relaxed">
                  {/* The declaration comes from lib/attestations.ts, not from
                      the translations file, because THE SAME function renders
                      what is filed away. Product copy gets reworded for tone
                      and shortened to fit; a record of a sentence the person
                      never actually read is not evidence of anything. The
                      longer send_certify_label stays below as guidance. */}
                  {attestationStatement('sender_certification', locale, itemTitle.trim() || category)}
                </span>
              </label>

              <p className="text-[11px] text-ink-400 leading-relaxed">
                {t.send_certify_label}
              </p>

              <div className="flex justify-end">
                <Button disabled={!canPay} onClick={() => setPhase('pay')}>
                  {t.env_continue_to_payment}
                  <ArrowRight className="rtl:-scale-x-100 w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ) : phase === 'pay' ? (
            <motion.div
              key="pay"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              {err && (
                <div className="rounded-xl bg-blush-50 px-4 py-3 mb-4 text-[13px] text-blush-500">
                  {err}
                </div>
              )}
              <StripePaymentForm
                payFor={
                  purchaseExtra > 0
                    ? { tripId: trip.id, purchaseBudgetEur }
                    : { tripId: trip.id }
                }
                description={`Jibly · ${cityDisplayName(pickupCity, locale)} → ${cityDisplayName(destinationCity, locale)}`}
                onAuthorized={handleAuthorized}
                onCancel={() => setPhase('describe')}
              />
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-center py-4"
            >
              <div className="w-14 h-14 rounded-full bg-mint-500 mx-auto flex items-center justify-center mb-5">
                <CheckCircle2 className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <h3 className="text-2xl font-extrabold text-ink-600 tracking-[-0.02em] mb-2">
                {t.pay_success_title}
              </h3>
              <p className="text-[15px] text-ink-400 mb-7 leading-relaxed">
                {t.pay_success_text}
              </p>
              <Button fullWidth onClick={onSuccess}>
                {t.pay_success_cta}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
