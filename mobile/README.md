# Jibly: iPhone and Android app

A native shell (Capacitor 8) that opens https://jibly.io full-screen, with the
phone's camera, push notifications, a splash screen and an offline screen.

**The screens are the website.** Pushing to `main` updates the app for everyone.
A new store build is needed only when something in this folder changes.

App identifier: `io.jibly.app`. It is permanent once published in either store.

## Where things are

| What | Where |
| --- | --- |
| Address opened, offline page, allowed sites | `capacitor.config.json` |
| Offline screen | `www/offline.html` |
| Icons and splash | `make-icons.mjs` |
| iPhone / Android projects | `ios/`, `android/` |
| Camera and push, website side | `../lib/native.ts`, `../components/NativeApp.tsx` |
| Push sending | `../lib/push/send.ts`, `../app/api/push/` |
| Test builds (automatic, on GitHub) | `../.github/workflows/mobile.yml` |
| TestFlight builds (Codemagic, by hand) | `../codemagic.yaml` |

Only jibly.io and Stripe's identity and payout pages open inside the app. Other
links open in the phone's browser.

## Commands (Node 22, in this folder)

    npm install
    npx cap sync              # after any change in this folder
    node make-icons.mjs       # after changing the logo, then:
    npx capacitor-assets generate --android --ios

`capacitor-assets` also rewrites `mipmap-anydpi-v26/*.xml` with margins that
shrink the logo: restore those two files with git afterwards.

## Switching push on

Do it in this order. Until the last step, push does nothing.

1. Supabase, SQL editor: run `lib/supabase/migrations/2026-12-16-push-tokens.sql`.
2. iPhone: in the Apple Developer account, create a key with "Apple Push
   Notifications service". In Vercel, set `APNS_KEY` (content of the .p8 file),
   `APNS_KEY_ID` and `APNS_TEAM_ID`.
3. Android: create a Firebase project with an Android app `io.jibly.app`. Put
   `google-services.json` in `android/app/`. In Vercel, set
   `FCM_SERVICE_ACCOUNT` (content of the service account JSON).
4. In Vercel, set `PUSH_WEBHOOK_SECRET` to a long random value. In Supabase,
   Database > Webhooks, add one on `notifications`, event Insert, POST to
   `https://jibly.io/api/push/notification`, with the header
   `Authorization: Bearer <the same value>`.
5. In Vercel, set `NEXT_PUBLIC_PUSH_PLATFORMS` to `ios`, `android` or
   `ios,android`, and redeploy. **Never include `android` before a build
   containing `google-services.json` is what people have installed: without that
   file, Android closes the app when it asks for push.**

## To test on a real phone before submitting

- Card payment with 3-D Secure: the bank's step must stay inside the app.
- Payment methods that leave for another site (iDEAL, Bancontact...), if they
  are on in Stripe: they open in the browser and finish there, not in the app.
- Identity check: camera opens, and it returns to Jibly.
- Parcel photo and delivery proof, from the camera and from the library.
- Airplane mode: offline screen, then back by itself.
- Sign out: that phone no longer receives the member's notifications.
