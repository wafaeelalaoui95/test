'use client';

import { useEffect, useRef } from 'react';
import { useI18n } from '@/lib/i18n/context';
import { useAuth } from '@/lib/supabase/auth-provider';
import { getBrowserClient } from '@/lib/supabase/client';

/**
 * Keeps a signed-in member's site language on their account (`ui_locale` in the
 * auth metadata), so their emails arrive in it. See lib/email/language.ts.
 *
 * Waits for auth `loading` to end: the auth provider treats a slow getUser()
 * as a broken session, so nothing here may compete with that first call.
 * One attempt per language per page load; a failure is retried next visit.
 */
export function LocaleSync() {
  const { locale, ready } = useI18n();
  const { user, loading } = useAuth();
  const tried = useRef<string | null>(null);
  const saved = user?.user_metadata?.ui_locale;

  useEffect(() => {
    if (!ready || loading || !user || saved === locale) return;
    const key = `${user.id}:${locale}`;
    if (tried.current === key) return;
    tried.current = key;
    getBrowserClient()
      .auth.updateUser({ data: { ui_locale: locale } })
      .then(({ error }) => {
        if (error) console.warn('[locale-sync]', error.message);
      })
      .catch(() => {});
  }, [ready, loading, user, saved, locale]);

  return null;
}
