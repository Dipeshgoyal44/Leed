// Spaced repetition.
//
// Rules (kept deliberately simple so they are easy to explain to the learner):
// - A miss, or a correct answer she marked "Guessed" (a lucky guess), puts the
//   item on the review ladder at step 0: it comes back in 1 day.
// - Each correct, non-guessed review moves one step up: 1 → 3 → 7 → 14 days.
// - A correct, non-guessed answer on the 14-day step makes the item "mastered".
//   Mastered items get a light check after 30 days. A miss there restarts at 1 day.
// - A brand-new item answered correctly and not guessed is "known": it is not put
//   on the ladder, but gets the same light 30-day check.

export const LADDER_DAYS = [1, 3, 7, 14] as const;
export const LIGHT_CHECK_DAYS = 30;

export type Confidence = 'guess' | 'fair' | 'sure';

export interface Attempt {
  /** ISO timestamp */
  at: string;
  correct: boolean;
  confidence: Confidence;
}

export interface ItemState {
  id: string;
  kind: 'question' | 'card';
  /** -1 = not on ladder (new or known/mastered); 0..3 = ladder index */
  step: number;
  /** ISO date (YYYY-MM-DD) the item is next due, or null if never scheduled */
  due: string | null;
  mastered: boolean;
  /** true if the most recent correct answer was a guess */
  luckyGuess: boolean;
  attempts: Attempt[];
}

export function newItemState(id: string, kind: ItemState['kind']): ItemState {
  return { id, kind, step: -1, due: null, mastered: false, luckyGuess: false, attempts: [] };
}

/** Add whole days to a YYYY-MM-DD date string (UTC-safe). */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d) + days * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

/** Local calendar date as YYYY-MM-DD. */
export function localDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Was this answer a real success for scheduling purposes? */
export function isSolid(correct: boolean, confidence: Confidence): boolean {
  return correct && confidence !== 'guess';
}

export function review(
  prev: ItemState,
  correct: boolean,
  confidence: Confidence,
  today: string,
  at: string = new Date().toISOString(),
): ItemState {
  const attempts = [...prev.attempts, { at, correct, confidence }];
  const luckyGuess = correct && confidence === 'guess';

  if (!isSolid(correct, confidence)) {
    return { ...prev, attempts, step: 0, due: addDays(today, LADDER_DAYS[0]), mastered: false, luckyGuess };
  }

  // Solid answer.
  if (prev.step === -1) {
    // New, known, or mastered item answered well: light check later.
    return { ...prev, attempts, luckyGuess: false, due: addDays(today, LIGHT_CHECK_DAYS) };
  }

  const next = prev.step + 1;
  if (next >= LADDER_DAYS.length) {
    return { ...prev, attempts, luckyGuess: false, step: -1, mastered: true, due: addDays(today, LIGHT_CHECK_DAYS) };
  }
  return { ...prev, attempts, luckyGuess: false, step: next, due: addDays(today, LADDER_DAYS[next]) };
}

export function isDue(s: ItemState, today: string): boolean {
  return s.due !== null && s.due <= today;
}

/** An item counts towards mastery if its last answer was solid. */
export function isMasteredForStats(s: ItemState | undefined): boolean {
  if (!s || s.attempts.length === 0) return false;
  const last = s.attempts[s.attempts.length - 1];
  return isSolid(last.correct, last.confidence);
}

/** Days overdue (0 if due today). Used to order reviews, most overdue first. */
export function overdueDays(s: ItemState, today: string): number {
  if (!s.due) return 0;
  const a = Date.parse(s.due + 'T00:00:00Z');
  const b = Date.parse(today + 'T00:00:00Z');
  return Math.max(0, Math.round((b - a) / 86_400_000));
}
