import type { Locale } from '@/lib/i18n/translations';

// Bridge to the iPhone / Android app (see mobile/README.md). The app shows this
// same website, so everything here must do nothing in an ordinary browser. The
// plugins are imported on demand: visitors to the site never download them.

type CapacitorGlobal = { isNativePlatform?: () => boolean; getPlatform?: () => string };

export function nativePlatform(): 'ios' | 'android' | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  const p = cap.getPlatform?.();
  return p === 'ios' || p === 'android' ? p : null;
}

// Push is switched on per platform once its keys exist, e.g. "ios,android".
// Android CRASHES if asked to register in a build without google-services.json,
// so this must stay off until that file is in the app.
const PUSH_PLATFORMS = (process.env.NEXT_PUBLIC_PUSH_PLATFORMS ?? '')
  .split(',')
  .map((s) => s.trim());

export function pushEnabled(): boolean {
  const p = nativePlatform();
  return !!p && PUSH_PLATFORMS.includes(p);
}

const TOKEN_KEY = 'jibly-push-token';

export async function savePushToken(token: string): Promise<void> {
  const platform = nativePlatform();
  if (!platform) return;
  const res = await fetch('/api/push/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, platform }),
  });
  if (res.ok) window.localStorage.setItem(TOKEN_KEY, token);
}

/**
 * Stop notifying this phone. Called BEFORE signing out, while the session is
 * still valid: otherwise the next person to use the phone would see the
 * previous member's messages on the lock screen.
 */
export async function forgetPushToken(): Promise<void> {
  if (!nativePlatform()) return;
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    await fetch('/api/push/register', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
      signal: AbortSignal.timeout(4000),
    });
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Signing out must never be blocked by this.
  }
}

const PHOTO_PROMPT: Record<Locale, [title: string, take: string, choose: string, cancel: string]> = {
  fr: ['Photo', 'Prendre une photo', 'Choisir une photo', 'Annuler'],
  en: ['Photo', 'Take a photo', 'Choose a photo', 'Cancel'],
  es: ['Foto', 'Hacer una foto', 'Elegir una foto', 'Cancelar'],
  de: ['Foto', 'Foto aufnehmen', 'Foto auswählen', 'Abbrechen'],
  nl: ['Foto', 'Foto maken', 'Foto kiezen', 'Annuleren'],
  it: ['Foto', 'Scatta una foto', 'Scegli una foto', 'Annulla'],
  pt: ['Fotografia', 'Tirar uma fotografia', 'Escolher uma fotografia', 'Cancelar'],
  ar: ['صورة', 'التقاط صورة', 'اختيار صورة', 'إلغاء'],
};

/**
 * Photo from the phone's camera or library, in the app. `fallback` opens the
 * ordinary file picker: used in a browser, and in the app if the camera is
 * unavailable or access to it was refused.
 */
export async function pickPhoto(
  locale: Locale,
  onPhoto: (file: File) => void,
  fallback: () => void,
): Promise<void> {
  if (!nativePlatform()) {
    fallback();
    return;
  }
  let file: File;
  try {
    const { Camera, CameraResultType, CameraSource } = await import('@capacitor/camera');
    const [title, take, choose, cancel] = PHOTO_PROMPT[locale];
    const photo = await Camera.getPhoto({
      source: CameraSource.Prompt,
      resultType: CameraResultType.Base64,
      quality: 80,
      width: 2000,
      height: 2000,
      correctOrientation: true,
      promptLabelHeader: title,
      promptLabelPicture: take,
      promptLabelPhoto: choose,
      promptLabelCancel: cancel,
    });
    if (!photo.base64String) return;
    const bytes = Uint8Array.from(atob(photo.base64String), (ch) => ch.charCodeAt(0));
    const ext = photo.format === 'png' || photo.format === 'webp' ? photo.format : 'jpeg';
    file = new File([bytes], `photo.${ext}`, { type: `image/${ext}` });
  } catch (e) {
    // Closing the sheet is also reported as an error; it is not one.
    if (!/cancel/i.test(e instanceof Error ? e.message : String(e))) fallback();
    return;
  }
  onPhoto(file);
}
