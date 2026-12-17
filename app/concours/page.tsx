// app/concours/page.tsx
//
// Landing page of the contest (the link in the Instagram post). The text is in
// lib/i18n/contest-copy.ts, in every language of the site.

import { CONTEST, contestPhase } from '@/lib/contest';
import { pageMetadata } from '@/lib/seo';
import { ConcoursClient } from './ConcoursClient';

// The page changes by itself when the contest opens and closes.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata(
  '/concours',
  `Giveaway : ${CONTEST.prize} € pour ton prochain vol`,
  `Publie ton voyage sur Jibly du ${CONTEST.startLabel} au ${CONTEST.endLabel} et tente de gagner un bon d’achat de ${CONTEST.prize} € de la compagnie aérienne de ton choix.`
);

export default function ConcoursPage() {
  return <ConcoursClient phase={contestPhase()} />;
}
