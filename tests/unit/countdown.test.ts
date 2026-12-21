import { describe, it, expect } from 'vitest';
import { countdown, daysBetween } from '../../src/lib/countdown';

const base = { lessonsTotal: 41, lessonsDone: 0, fullMocksDone: 0 };

describe('countdown', () => {
  it('counts days', () => {
    expect(daysBetween('2027-01-01', '2027-03-01')).toBe(59);
  });

  it('spreads remaining lessons over the weeks before the review window', () => {
    // 70 days left → 56 learning days = 8 weeks → 41/8 = 5.1 → 6 a week
    const c = countdown({ ...base, today: '2027-01-01', examDate: '2027-03-12' });
    expect(c.daysLeft).toBe(70);
    expect(c.phase).toBe('learn');
    expect(c.lessonsPerWeek).toBe(6);
    expect(c.tight).toBe(false);
    expect(c.milestones.map((m) => m.key)).toEqual(['lessons', 'mock1', 'mock2', 'light', 'exam']);
    expect(c.milestones[0].date).toBe('2027-02-26');
    expect(c.milestones[2].date).toBe('2027-03-05');
  });

  it('flags a tight schedule', () => {
    const c = countdown({ ...base, today: '2027-01-01', examDate: '2027-01-29' }); // 28 days, 2 learning weeks
    expect(c.lessonsPerWeek).toBe(21);
    expect(c.tight).toBe(true);
  });

  it('switches to review in the last two weeks', () => {
    const c = countdown({ ...base, lessonsDone: 41, today: '2027-03-01', examDate: '2027-03-12' });
    expect(c.phase).toBe('review');
    expect(c.focus).toMatch(/full mock/);
    expect(c.milestones.find((m) => m.key === 'lessons')?.done).toBe(true);
  });

  it('keeps the last days light and drops mocks that no longer fit', () => {
    const c = countdown({ ...base, lessonsDone: 41, today: '2027-03-10', examDate: '2027-03-12' });
    expect(c.phase).toBe('final-days');
    expect(c.milestones.map((m) => m.key)).toEqual(['lessons', 'light', 'exam']);
  });

  it('keeps finished mocks in the list even late on', () => {
    const c = countdown({ ...base, lessonsDone: 41, fullMocksDone: 2, today: '2027-03-11', examDate: '2027-03-12' });
    expect(c.milestones.filter((m) => m.done === true).map((m) => m.key)).toEqual(['lessons', 'mock1', 'mock2']);
  });

  it('handles exam day and after', () => {
    expect(countdown({ ...base, today: '2027-03-12', examDate: '2027-03-12' }).phase).toBe('exam-day');
    expect(countdown({ ...base, today: '2027-03-13', examDate: '2027-03-12' }).phase).toBe('after');
  });
});
