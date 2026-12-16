import { describe, it, expect } from 'vitest';
import { planSession, interleave, type DueItem } from '@/lib/session';

const q = (id: string, domain = 'process', overdueDays = 0): DueItem => ({ id, kind: 'question', domain, overdueDays });
const lesson = { id: 'L1', minutes: 5 };
const news = Array.from({ length: 50 }, (_, i) => ({ id: `n${i}`, domain: i % 2 ? 'ea' : 'process' }));

describe('planSession', () => {
  it('orders: due reviews, then lesson, then new questions', () => {
    const p = planSession({ minutes: 15, due: [q('a'), q('b')], nextLesson: lesson, newQuestions: news });
    const types = p.steps.map((s) => s.type);
    expect(types.slice(0, 2)).toEqual(['review', 'review']);
    expect(types[2]).toBe('lesson');
    expect(types.slice(3).every((t) => t === 'new')).toBe(true);
    expect(p.estimatedMinutes).toBeLessThanOrEqual(15);
    expect(p.newCount).toBe(8);
  });

  it('never exceeds the chosen minutes', () => {
    for (const minutes of [5, 10, 15, 20, 30, 45]) {
      const due = Array.from({ length: 80 }, (_, i) => q(`d${i}`, i % 3 ? 'ea' : 'mr', i % 5));
      const p = planSession({ minutes, due, nextLesson: lesson, newQuestions: news });
      expect(p.estimatedMinutes).toBeLessThanOrEqual(minutes);
    }
  });

  it('with a big backlog, reviews fill the time around the lesson and the rest is reported', () => {
    const due = Array.from({ length: 40 }, (_, i) => q(`d${i}`));
    const p = planSession({ minutes: 20, due, nextLesson: lesson, newQuestions: news });
    expect(p.includesLesson).toBe(true);
    expect(p.reviewCount).toBe(15);
    expect(p.reviewsLeftOver).toBe(25);
    expect(p.newCount).toBe(0);
  });

  it('5 minutes with reviews due: reviews only, no lesson', () => {
    const p = planSession({ minutes: 5, due: [q('a'), q('b')], nextLesson: lesson, newQuestions: news });
    expect(p.includesLesson).toBe(false);
    expect(p.reviewCount).toBe(2);
    expect(p.newCount).toBe(3);
  });

  it('5 minutes and nothing due: the lesson still fits', () => {
    const p = planSession({ minutes: 5, due: [], nextLesson: lesson, newQuestions: news });
    expect(p.includesLesson).toBe(true);
  });

  it('most overdue reviews come first', () => {
    const p = planSession({ minutes: 2, due: [q('fresh', 'process', 0), q('old', 'process', 9), q('mid', 'process', 3)], nextLesson: null, newQuestions: [] });
    expect(p.steps.map((s) => s.id)).toEqual(['old', 'mid']);
  });

  it('cards are cheaper than questions', () => {
    const due: DueItem[] = Array.from({ length: 10 }, (_, i) => ({ id: `c${i}`, kind: 'card', domain: 'process', overdueDays: 0 }));
    const p = planSession({ minutes: 5, due, nextLesson: null, newQuestions: [] });
    expect(p.reviewCount).toBe(10);
  });

  it('nothing to do produces an empty plan', () => {
    const p = planSession({ minutes: 15, due: [], nextLesson: null, newQuestions: [] });
    expect(p.steps).toEqual([]);
  });
});

describe('interleave', () => {
  it('alternates domains', () => {
    const out = interleave([q('a1', 'a'), q('a2', 'a'), q('b1', 'b'), q('b2', 'b')]);
    expect(out.map((x) => x.id)).toEqual(['a1', 'b1', 'a2', 'b2']);
  });
});
