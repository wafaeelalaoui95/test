'use client';

import Link from 'next/link';
import { Instagram } from 'lucide-react';
import { Logo } from '@/components/illustrations/Logo';
import { useI18n } from '@/lib/i18n/context';
import { ROUTE_PAGES } from '@/lib/route-pages';
import { GUIDES, guideLabel } from '@/lib/guides';
import { frOrEn } from '@/lib/i18n/translations';
import { CookieSettingsLink } from '@/components/CookieConsent';

export function Footer() {
  const { t, locale } = useI18n();
  const en = frOrEn(locale) === 'en';
  const guides = GUIDES.filter((g) => g.featured).map((g) => (en && g.alt ? g.alt : g.path));
  return (
    <footer className="border-t border-ink-50 mt-0 bg-cream-50">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-12">
          <div className="col-span-2 md:col-span-4">
            <Logo size="sm" />
            <p className="mt-5 text-[15px] text-ink-400 max-w-xs leading-relaxed">
              {t.footer_tagline}
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h4 className="text-[12px] font-semibold text-ink-500 mb-5 uppercase tracking-[0.1em]">
              {t.footer_platform}
            </h4>
            <ul className="space-y-3 text-[14px] text-ink-400">
              <li><Link href="/envoyer" className="hover:text-ink-600 transition-colors">{t.nav_send}</Link></li>
              <li><Link href="/voyager" className="hover:text-ink-600 transition-colors">{t.nav_travel}</Link></li>
              <li><Link href="/" className="hover:text-ink-600 transition-colors">{t.nav_discover}</Link></li>
              <li><Link href="/me" className="hover:text-ink-600 transition-colors">{t.nav_my_space}</Link></li>
            </ul>
            {/* Popular routes: the only links to the route landing pages, which
                exist in French only, so other languages do not see them. */}
            {!en && (
              <ul className="mt-6 space-y-3 text-[14px] text-ink-400">
                {ROUTE_PAGES.map((r) => (
                  <li key={r.path}><Link href={r.path} className="hover:text-ink-600 transition-colors">{t.footer_route_prefix} {r.label}</Link></li>
                ))}
              </ul>
            )}
            {/* Shipping guides: French, or English for every other language. */}
            <ul className="mt-6 space-y-3 text-[14px] text-ink-400">
              {guides.map((path) => (
                <li key={path}><Link href={path} className="hover:text-ink-600 transition-colors">{guideLabel(path)}</Link></li>
              ))}
              <li><Link href={en ? '/en/guides' : '/guides'} className="hover:text-ink-600 transition-colors">{t.footer_all_guides}</Link></li>
            </ul>
          </div>

         <div className="md:col-span-2">
            <h4 className="text-[12px] font-semibold text-ink-500 mb-5 uppercase tracking-[0.1em]">
              {t.footer_trust}
            </h4>
            <ul className="space-y-3 text-[14px] text-ink-400">
              <li><Link href="/trust" className="hover:text-ink-600 transition-colors">{t.trust_eyebrow}</Link></li>
              <li><Link href="/trust#faq" className="hover:text-ink-600 transition-colors">FAQ</Link></li>
              <li><Link href="/objets-autorises" className="hover:text-ink-600 transition-colors">{t.footer_allowed_items}</Link></li>
              <li><Link href="/securite" className="hover:text-ink-600 transition-colors">{t.footer_safety}</Link></li>
              <li><Link href="/cgu" className="hover:text-ink-600 transition-colors">{t.footer_terms}</Link></li>
              <li><Link href="/confidentialite" className="hover:text-ink-600 transition-colors">{t.footer_privacy}</Link></li>
              <li><Link href="/annulation-remboursement" className="hover:text-ink-600 transition-colors">{t.footer_refund}</Link></li>
              <CookieSettingsLink className="hover:text-ink-600 transition-colors" />
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-[12px] font-semibold text-ink-500 mb-5 uppercase tracking-[0.1em]">
              {t.footer_community}
            </h4>
            <ul className="space-y-3 text-[14px] text-ink-400">
              <li>
                <a href="mailto:contact@jibly.io" className="hover:text-ink-600 transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/thejiblyapp"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram — @thejiblyapp"
                  title="@thejiblyapp"
                  className="inline-flex text-ink-400 hover:text-ink-600 transition-colors"
                >
                  <Instagram className="w-[18px] h-[18px]" strokeWidth={1.75} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-ink-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-[13px] text-ink-300">© 2026 Jibly</p>
        </div>
      </div>
    </footer>
  );
}
