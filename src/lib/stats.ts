import { addDays } from './srs';

/** Gentle streak: how many of the last 7 days (including today) had study. Never shames a missed day. */
export function daysStudiedInLastWeek(days: string[], today: string): number {
  const set = new Set(days);
  let n = 0;
  for (let i = 0; i < 7; i++) if (set.has(addDays(today, -i))) n++;
  return n;
}
