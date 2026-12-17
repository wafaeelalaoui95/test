// app/concours/reglement/page.tsx
//
// The text is in rules.ts: French, and an English translation for everyone
// who does not use the site in French.

import { pageMetadata } from '@/lib/seo';
import { ReglementClient } from './ReglementClient';

export const metadata = pageMetadata(
  '/concours/reglement',
  'Règlement du giveaway',
  'Règlement complet du giveaway Jibly : conditions, lot, tirage au sort et données personnelles.'
);

export default function ReglementPage() {
  return <ReglementClient />;
}
