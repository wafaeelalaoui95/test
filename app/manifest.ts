import type { MetadataRoute } from 'next';

// Makes Jibly installable ("Add to Home Screen"): it then opens full-screen
// with its own icon, like an app. Served at /manifest.webmanifest.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Jibly',
    short_name: 'Jibly',
    description:
      'Envoyez un document ou un petit colis à l’étranger avec un voyageur vérifié qui fait déjà le trajet.',
    lang: 'fr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FBF8F2',
    theme_color: '#FBF8F2',
    categories: ['travel', 'shopping', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      // The J sits well inside the central safe zone, so the same artwork
      // works when Android crops it into a circle or squircle.
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
