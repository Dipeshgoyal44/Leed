import { describe, it, expect } from 'vitest';
import { newItemState, review, addDays, isDue, LADDER_DAYS, isMasteredForStats, overdueDays } from '@/lib/srs';
import { daysStudiedInLastWeek } from '@/lib/stats';

const T = '2026-12-16';

describe('addDays', () => {
  it('crosses month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });
});

describe('review ladder', () => {
  it('a miss comes back after 1, then 3, 7 and 14 days', () => {
    let s = review(newItemState('q1', 'question'), false, 'sure', T);
    expect(s.due).toBe(addDays(T, 1));
    let day = s.due!;
    const seen: number[] = [1];
    for (const gap of LADDER_DAYS.slice(1)) {
      s = review(s, true, 'sure', day);
      expect(s.due).toBe(addDays(day, gap));
      seen.push(gap);
      day = s.due!;
    }
    expect(seen).toEqual([1, 3, 7, 14]);
    expect(s.mastered).toBe(false);
    s = review(s, true, 'fair', day);
    expect(s.mastered).toBe(true);
    expect(s.due).toBe(addDays(day, 30));
  });

  it('a lucky guess is treated like a miss and flagged', () => {
    const s = review(newItemState('q1', 'question'), true, 'guess', T);
    expect(s.step).toBe(0);
    expect(s.due).toBe(addDays(T, 1));
    expect(s.luckyGuess).toBe(true);
    expect(isMasteredForStats(s)).toBe(false);
  });

  it('a miss part-way up the ladder restarts at 1 day', () => {
    let s = review(newItemState('q', 'card'), false, 'sure', T);
    s = review(s, true, 'sure', addDays(T, 1));
    s = review(s, true, 'sure', addDays(T, 4));
    expect(s.step).toBe(2);
    s = review(s, false, 'fair', addDays(T, 11));
    expect(s.step).toBe(0);
    expect(s.due).toBe(addDays(T, 12));
  });

  it('a new item answered well gets only a light 30-day check', () => {
    const s = review(newItemState('q', 'question'), true, 'sure', T);
    expect(s.step).toBe(-1);
    expect(s.due).toBe(addDays(T, 30));
    expect(isMasteredForStats(s)).toBe(true);
  });

  it('mastered items that are later missed go back on the ladder', () => {
    let s: ReturnType<typeof newItemState> = { ...newItemState('q', 'question'), mastered: true, due: T };
    s = review(s, false, 'sure', T);
    expect(s.mastered).toBe(false);
    expect(s.step).toBe(0);
  });

  it('due and overdue calculations', () => {
    const s = { ...newItemState('q', 'question'), due: '2026-12-10' };
    expect(isDue(s, T)).toBe(true);
    expect(overdueDays(s, T)).toBe(6);
    expect(isDue({ ...s, due: '2026-12-17' }, T)).toBe(false);
    expect(isDue(newItemState('x', 'card'), T)).toBe(false);
  });

  it('keeps every attempt', () => {
    let s = newItemState('q', 'question');
    s = review(s, false, 'sure', T, 'a');
    s = review(s, true, 'guess', T, 'b');
    expect(s.attempts.map((a) => a.at)).toEqual(['a', 'b']);
  });
});

describe('gentle streak', () => {
  it('counts study days in the last 7 days only', () => {
    expect(daysStudiedInLastWeek(['2026-12-16', '2026-12-14', '2026-12-10', '2026-12-09'], T)).toBe(3);
    expect(daysStudiedInLastWeek([], T)).toBe(0);
  });
});
