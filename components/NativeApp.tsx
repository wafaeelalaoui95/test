'use client';

import { useEffect } from 'react';
import { useAuth } from '@/lib/supabase/auth-provider';
import { nativePlatform, pushEnabled, savePushToken } from '@/lib/native';

/** Runs only inside the iPhone / Android app. Renders nothing. */
export function NativeApp() {
  const { user } = useAuth();
  const userId = user?.id;

  // Android's back button: previous page, or leave the app from the first one.
  useEffect(() => {
    if (nativePlatform() !== 'android') return;
    let gone = false;
    let remove: (() => void) | undefined;
    import('@capacitor/app')
      .then(async ({ App }) => {
        const h = await App.addListener('backButton', ({ canGoBack }) => {
          if (canGoBack) window.history.back();
          else App.minimizeApp();
        });
        if (gone) h.remove();
        else remove = () => h.remove();
      })
      .catch(() => {});
    return () => {
      gone = true;
      remove?.();
    };
  }, []);

  // Push: only once signed in. Asking a first-time visitor for permission gets
  // a "no", and iPhone never lets an app ask twice.
  useEffect(() => {
    if (!userId || !pushEnabled()) return;
    let gone = false;
    const handles: { remove: () => void }[] = [];
    (async () => {
      const { PushNotifications } = await import('@capacitor/push-notifications');
      handles.push(
        await PushNotifications.addListener('registration', (t) => {
          savePushToken(t.value).catch(() => {});
        }),
        await PushNotifications.addListener('registrationError', (e) => {
          console.warn('[push] registration failed:', e.error);
        }),
        await PushNotifications.addListener('pushNotificationActionPerformed', (a) => {
          const link: unknown = a.notification.data?.link;
          // Our own pages only, never another site.
          if (typeof link === 'string' && /^\/(?![/\\])/.test(link)) {
            window.location.assign(link);
          }
        }),
      );
      if (gone) {
        handles.forEach((h) => h.remove());
        return;
      }
      let { receive } = await PushNotifications.checkPermissions();
      if (receive === 'prompt' || receive === 'prompt-with-rationale') {
        ({ receive } = await PushNotifications.requestPermissions());
      }
      if (receive === 'granted' && !gone) await PushNotifications.register();
    })().catch((e) => console.warn('[push] setup failed:', e));
    return () => {
      gone = true;
      handles.forEach((h) => h.remove());
    };
  }, [userId]);

  return null;
}
