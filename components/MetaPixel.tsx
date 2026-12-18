'use client';

// Meta Pixel: loads only after the visitor accepts advertising cookies (see
// CookieConsent), then sends PageView on every page, including client-side
// navigation, ViewContent on the giveaway page, and any conversion the server
// left in a cookie during a redirect. Renders nothing. Rules in lib/meta/shared.ts.

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CONTEST } from '@/lib/contest';
import {
  CONSENT_EVENT,
  flushPendingConversions,
  metaActive,
  trackPageView,
  trackViewContent,
} from '@/lib/meta/client';

export function MetaPixel() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(metaActive());
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!active) return;
    trackPageView();
    if (pathname === '/concours') {
      trackViewContent({
        content_name: 'giveaway',
        content_category: 'giveaway',
        content_ids: [CONTEST.id],
      });
    }
    flushPendingConversions();
  }, [active, pathname]);

  return null;
}
