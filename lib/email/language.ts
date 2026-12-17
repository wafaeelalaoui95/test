import { frOrEn, isLocale } from '@/lib/i18n/translations';

// =============================================================================
// Which language a member's emails are written in
// =============================================================================
// Emails exist in French and English. The language a member uses on the site
// is kept in their auth metadata under `ui_locale`: written at sign-up
// (app/signup/page.tsx) and kept current by components/LocaleSync.tsx.
// Every sender already loads the auth user to get the address, so reading it
// costs nothing and needs no database column.
//
// French site → French emails; any other language → English (frOrEn).
// Nothing recorded → French: those accounts predate this (2026-12-17), when
// the public was French-speaking. Their next signed-in visit records it.

export type EmailLang = 'fr' | 'en';

export function emailLang(
  user: { user_metadata?: Record<string, any> | null } | null | undefined
): EmailLang {
  const saved = user?.user_metadata?.ui_locale;
  return isLocale(saved) ? frOrEn(saved) : 'fr';
}

/** A date for an email: "3 déc. 2026" / "3 Dec 2026". */
export function emailDate(
  date: string | Date,
  lang: EmailLang,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
): string {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', options).format(new Date(date));
}

// ITEM_CATEGORIES holds translation KEYS; these are the words for a sentence.
const YOUR_ITEM: Record<EmailLang, Record<string, string>> = {
  fr: {
    documents: 'vos documents',
    cles: 'vos clés',
    vetements: 'vos vêtements',
    electronique: 'vos appareils électroniques',
    petits_objets: 'votre colis',
    otc: 'vos médicaments',
  },
  en: {
    documents: 'your documents',
    cles: 'your keys',
    vetements: 'your clothes',
    electronique: 'your electronics',
    petits_objets: 'your parcel',
    otc: 'your medicines',
  },
};

const AN_ITEM: Record<EmailLang, Record<string, string>> = {
  fr: {
    documents: 'Des documents',
    cles: 'Des clés',
    vetements: 'Des vêtements',
    electronique: 'Des appareils électroniques',
    petits_objets: 'Un colis',
    otc: 'Des médicaments',
  },
  en: {
    documents: 'Documents',
    cles: 'Keys',
    vetements: 'Clothes',
    electronique: 'Electronics',
    petits_objets: 'A parcel',
    otc: 'Medicines',
  },
};

/** The member's own words, quoted: « Livres » / “Books”. */
export function quoted(words: string, lang: EmailLang): string {
  return lang === 'fr' ? `« ${words} »` : `“${words}”`;
}

/** The sender's parcel inside a sentence: « Livres », "vos documents"… */
export function yourItem(
  title: string | null | undefined,
  category: string | null | undefined,
  lang: EmailLang
): string {
  const words = title?.trim();
  if (words) return quoted(words, lang);
  return YOUR_ITEM[lang][category ?? ''] ?? YOUR_ITEM[lang].petits_objets;
}

/** The parcel as an entry in a list: Livres, "Des documents"… */
export function anItem(
  title: string | null | undefined,
  category: string | null | undefined,
  lang: EmailLang
): string {
  return title?.trim() || AN_ITEM[lang][category ?? ''] || AN_ITEM[lang].petits_objets;
}
