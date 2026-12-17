// The contest (an airline voucher to win): one place for the dates and the rules the
// code enforces, so the page, the règlement and the API can never disagree.
//
// Changing a date or a condition changes the règlement people accept: bump
// rulesVersion at the same time. Never change them once the contest is open.

export const CONTEST = {
  id: 'billet-2026-12',
  rulesVersion: '2026-12-v4',
  // Paris time (UTC+1 in winter).
  startsAt: '2026-12-16T00:00:00+01:00',
  endsAt: '2027-02-07T23:59:59+01:00',
  startLabel: '16 décembre 2026',
  endLabel: '7 février 2027',
  drawLabel: '12 février 2027',
  drawDate: '2027-02-12',
  // The trip must still be ahead when published. No latest date, any route.
  firstDeparture: '2026-12-16',
  // Value in euros of the voucher, from the airline the winner chooses.
  prize: 200,
} as const;

export type ContestPhase = 'before' | 'open' | 'closed';

export function contestPhase(now: number = Date.now()): ContestPhase {
  if (now < Date.parse(CONTEST.startsAt)) return 'before';
  if (now > Date.parse(CONTEST.endsAt)) return 'closed';
  return 'open';
}

/** What /api/contest/enter answers to a signed-in visitor. */
export type ContestStatus = {
  entered: boolean;
  /** The trip that counts. Null: nothing eligible yet. */
  trip: { from: string; to: string; date: string } | null;
};
