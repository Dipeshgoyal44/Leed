import { describe, it, expect } from 'vitest';
import { allocateByWeight, pickMockQuestions, scoreMock, seededShuffle, readiness } from '@/lib/scoring';
import { GA_DOMAINS } from '@/lib/domains';

const weights = GA_DOMAINS.map((d) => ({ id: d.id, weight: d.examQuestions }));

describe('allocateByWeight', () => {
  it('splits 100 questions by handbook weights and adds up exactly', () => {
    const a = allocateByWeight(weights, 100);
    expect(Object.values(a).reduce((x, y) => x + y, 0)).toBe(100);
    expect(a.process).toBe(18);
    expect(a.ea).toBe(18);
    expect(a.ip).toBe(7);
  });
  it('splits 30 questions and adds up exactly', () => {
    const a = allocateByWeight(weights, 30);
    expect(Object.values(a).reduce((x, y) => x + y, 0)).toBe(30);
  });
});

describe('pickMockQuestions', () => {
  const bank = GA_DOMAINS.flatMap((d) => Array.from({ length: 40 }, (_, i) => ({ id: `${d.id}-${i}`, domain: d.id })));
  it('is deterministic for a seed and has no duplicates', () => {
    const a = pickMockQuestions(bank, weights, 100, 42);
    const b = pickMockQuestions(bank, weights, 100, 42);
    expect(a.ids).toEqual(b.ids);
    expect(new Set(a.ids).size).toBe(100);
    expect(a.shortfall).toEqual({});
  });
  it('reports a shortfall when a domain bank is too small', () => {
    const small = bank.filter((q) => q.domain !== 'ea');
    const p = pickMockQuestions(small, weights, 100, 1);
    expect(p.shortfall.ea).toBe(18);
    expect(p.ids.length).toBe(82);
  });
  it('seededShuffle keeps all items', () => {
    expect(seededShuffle([1, 2, 3, 4, 5], 7).sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('scoreMock', () => {
  it('gives percent overall and by domain, unanswered counts as wrong', () => {
    const qs = [
      { id: 'a', domain: 'process', correctIndex: 0 },
      { id: 'b', domain: 'process', correctIndex: 1 },
      { id: 'c', domain: 'ea', correctIndex: 2 },
      { id: 'd', domain: 'ea', correctIndex: 3 },
    ];
    const s = scoreMock(qs, { a: 0, b: 0, c: 2 });
    expect(s.correct).toBe(2);
    expect(s.answered).toBe(3);
    expect(s.percent).toBe(50);
    expect(s.byDomain.find((d) => d.domain === 'process')!.percent).toBe(50);
    expect(s.byDomain.find((d) => d.domain === 'ea')!.percent).toBe(50);
  });
});

describe('readiness', () => {
  const allGood = Object.fromEntries(GA_DOMAINS.map((d) => [d.id, 85]));
  it('looks ready only with two strong mocks, full mastery and all content present', () => {
    expect(readiness({ fullMockPercents: [82, 86], masteryByDomain: allGood, allDomainsAvailable: true }).level).toBe('looks-ready');
    expect(readiness({ fullMockPercents: [82, 86], masteryByDomain: allGood, allDomainsAvailable: false }).level).not.toBe('looks-ready');
    expect(readiness({ fullMockPercents: [86], masteryByDomain: allGood, allDomainsAvailable: true }).level).not.toBe('looks-ready');
  });
  it('explains what is missing', () => {
    const r = readiness({ fullMockPercents: [], masteryByDomain: { ...allGood, ea: 40 }, allDomainsAvailable: true });
    expect(r.level).toBe('not-yet');
    expect(r.reasons.join(' ')).toMatch(/2 more full mock/);
    expect(r.reasons.join(' ')).toMatch(/1 domain is below/);
  });
});
