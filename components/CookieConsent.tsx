'use client';

// The advertising-cookie question. Shown only when the Meta Pixel is configured
// (NEXT_PUBLIC_META_PIXEL_ID), never in the phone app, and only until the
// visitor answers. Refusing is as easy as accepting; the "Cookies" link in the
// footer reopens it to change the answer. Nothing from Meta loads before "Accept".

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n/context';
import type { Locale } from '@/lib/i18n/translations';
import { CONSENT_OPEN_EVENT, getConsent, metaAvailable, setConsent } from '@/lib/meta/client';

const COPY: Record<Locale, { text: string; more: string; accept: string; refuse: string; link: string }> = {
  fr: {
    text: 'Avec votre accord, Jibly utilise le pixel de Meta pour mesurer l’efficacité de ses publicités sur Facebook et Instagram. Si vous refusez, rien n’est transmis à Meta.',
    more: 'En savoir plus',
    accept: 'Accepter',
    refuse: 'Refuser',
    link: 'Cookies',
  },
  en: {
    text: 'With your consent, Jibly uses the Meta pixel to measure how well its Facebook and Instagram ads work. If you refuse, nothing is sent to Meta.',
    more: 'Learn more',
    accept: 'Accept',
    refuse: 'Refuse',
    link: 'Cookies',
  },
  es: {
    text: 'Con tu consentimiento, Jibly usa el píxel de Meta para medir la eficacia de sus anuncios en Facebook e Instagram. Si lo rechazas, no se envía nada a Meta.',
    more: 'Más información',
    accept: 'Aceptar',
    refuse: 'Rechazar',
    link: 'Cookies',
  },
  de: {
    text: 'Mit Ihrer Einwilligung nutzt Jibly das Meta-Pixel, um die Wirkung seiner Anzeigen auf Facebook und Instagram zu messen. Wenn Sie ablehnen, wird nichts an Meta übermittelt.',
    more: 'Mehr erfahren',
    accept: 'Akzeptieren',
    refuse: 'Ablehnen',
    link: 'Cookies',
  },
  nl: {
    text: 'Met uw toestemming gebruikt Jibly de Meta-pixel om te meten hoe goed zijn advertenties op Facebook en Instagram werken. Als u weigert, wordt er niets naar Meta gestuurd.',
    more: 'Meer informatie',
    accept: 'Accepteren',
    refuse: 'Weigeren',
    link: 'Cookies',
  },
  it: {
    text: 'Con il tuo consenso, Jibly usa il pixel di Meta per misurare l’efficacia dei suoi annunci su Facebook e Instagram. Se rifiuti, nulla viene inviato a Meta.',
    more: 'Scopri di più',
    accept: 'Accetta',
    refuse: 'Rifiuta',
    link: 'Cookie',
  },
  pt: {
    text: 'Com o seu consentimento, a Jibly usa o pixel da Meta para medir a eficácia dos seus anúncios no Facebook e no Instagram. Se recusar, nada é enviado à Meta.',
    more: 'Saber mais',
    accept: 'Aceitar',
    refuse: 'Recusar',
    link: 'Cookies',
  },
  ar: {
    text: 'بموافقتك، تستخدم Jibly بكسل Meta لقياس فعالية إعلاناتها على فيسبوك وإنستغرام. إذا رفضت، لا يُرسل أي شيء إلى Meta.',
    more: 'معرفة المزيد',
    accept: 'قبول',
    refuse: 'رفض',
    link: 'ملفات تعريف الارتباط',
  },
};

export function CookieConsent() {
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!metaAvailable()) return;
    if (getConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;
  const c = COPY[locale] ?? COPY.fr;
  const answer = (v: 'ads' | 'none') => {
    setConsent(v);
    setOpen(false);
  };
  const btn =
    'h-11 flex-1 sm:flex-none sm:px-6 rounded-full text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-400';

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={c.link}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-2xl border border-ink-100 bg-cream-50 p-4 shadow-lg sm:inset-x-6 sm:bottom-6 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <p className="text-[14px] leading-relaxed text-ink-500">
          {c.text}{' '}
          <Link href="/confidentialite" className="font-semibold text-ink-600 underline underline-offset-2">
            {c.more}
          </Link>
        </p>
        <div className="flex flex-shrink-0 gap-2">
          <button type="button" onClick={() => answer('none')} className={`${btn} bg-ink-500 text-cream-50 hover:bg-ink-600`}>
            {c.refuse}
          </button>
          <button type="button" onClick={() => answer('ads')} className={`${btn} bg-ink-500 text-cream-50 hover:bg-ink-600`}>
            {c.accept}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Footer link that reopens the question. Nothing when the Pixel is not configured. */
export function CookieSettingsLink({ className }: { className?: string }) {
  const { locale } = useI18n();
  const [show, setShow] = useState(false);
  useEffect(() => setShow(metaAvailable()), []);
  if (!show) return null;
  return (
    <li>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
        className={className}
      >
        {(COPY[locale] ?? COPY.fr).link}
      </button>
    </li>
  );
}
