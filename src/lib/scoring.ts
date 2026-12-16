// Mock exam building and scoring. Percent by domain only: we never invent a scaled score.

export interface WeightedDomain {
  id: string;
  /** Number of questions the handbook lists for this domain */
  weight: number;
}

/**
 * Split `total` questions across domains in proportion to their weights,
 * using the largest-remainder method so the counts add up exactly to `total`.
 */
export function allocateByWeight(domains: WeightedDomain[], total: number): Record<string, number> {
  const sum = domains.reduce((a, d) => a + d.weight, 0);
  if (sum <= 0) return Object.fromEntries(domains.map((d) => [d.id, 0]));
  const raw = domains.map((d) => ({ id: d.id, exact: (d.weight / sum) * total }));
  const out: Record<string, number> = {};
  let assigned = 0;
  for (const r of raw) {
    out[r.id] = Math.floor(r.exact);
    assigned += out[r.id];
  }
  const byRemainder = [...raw].sort((a, b) => b.exact - Math.floor(b.exact) - (a.exact - Math.floor(a.exact)));
  for (let i = 0; assigned < total; i++, assigned++) out[byRemainder[i % byRemainder.length].id]++;
  return out;
}

/** Deterministic shuffle (mulberry32) so a saved mock can be rebuilt identically. */
export function seededShuffle<T>(items: T[], seed: number): T[] {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface MockPick {
  ids: string[];
  /** Domains where the bank had fewer questions than the weighting asked for */
  shortfall: Record<string, number>;
}

export function pickMockQuestions(
  bank: { id: string; domain: string }[],
  domains: WeightedDomain[],
  total: number,
  seed: number,
): MockPick {
  const want = allocateByWeight(domains, total);
  const ids: string[] = [];
  const shortfall: Record<string, number> = {};
  for (const d of domains) {
    const pool = seededShuffle(
      bank.filter((q) => q.domain === d.id),
      seed + d.id.length * 7919,
    );
    const take = pool.slice(0, want[d.id]);
    if (take.length < want[d.id]) shortfall[d.id] = want[d.id] - take.length;
    ids.push(...take.map((q) => q.id));
  }
  return { ids: seededShuffle(ids, seed), shortfall };
}

export interface DomainScore {
  domain: string;
  correct: number;
  total: number;
  /** 0–100, rounded; null if no questions */
  percent: number | null;
}

export interface MockScore {
  correct: number;
  answered: number;
  total: number;
  percent: number;
  byDomain: DomainScore[];
}

export function scoreMock(
  questions: { id: string; domain: string; correctIndex: number }[],
  answers: Record<string, number | undefined>,
): MockScore {
  const byDomain = new Map<string, DomainScore>();
  let correct = 0;
  let answered = 0;
  for (const q of questions) {
    const ds = byDomain.get(q.domain) ?? { domain: q.domain, correct: 0, total: 0, percent: null };
    ds.total++;
    const a = answers[q.id];
    if (a !== undefined) answered++;
    if (a === q.correctIndex) {
      ds.correct++;
      correct++;
    }
    byDomain.set(q.domain, ds);
  }
  for (const ds of byDomain.values()) ds.percent = ds.total ? Math.round((ds.correct / ds.total) * 100) : null;
  return {
    correct,
    answered,
    total: questions.length,
    percent: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    byDomain: [...byDomain.values()],
  };
}

export interface ReadinessInput {
  /** Percent scores of completed full (100-question) mocks, oldest first */
  fullMockPercents: number[];
  /** Mastery 0–100 per domain */
  masteryByDomain: Record<string, number>;
  /** True when every domain has content in the app */
  allDomainsAvailable: boolean;
}

export interface Readiness {
  level: 'not-yet' | 'getting-close' | 'looks-ready';
  reasons: string[];
}

export const READY_MOCK_PERCENT = 80;
export const READY_MASTERY_PERCENT = 70;

/** A rough guide, shown as an estimate, never as a prediction. */
export function readiness(input: ReadinessInput): Readiness {
  const reasons: string[] = [];
  const last2 = input.fullMockPercents.slice(-2);
  const mocksOk = last2.length === 2 && last2.every((p) => p >= READY_MOCK_PERCENT);
  const weak = Object.entries(input.masteryByDomain).filter(([, m]) => m < READY_MASTERY_PERCENT);

  if (!input.allDomainsAvailable) reasons.push('Some domains are not in the app yet.');
  if (last2.length < 2) reasons.push(`Take ${2 - last2.length} more full mock exam${last2.length === 1 ? '' : 's'}.`);
  else if (!mocksOk) reasons.push(`Aim for ${READY_MOCK_PERCENT}% or more on your last two full mocks.`);
  if (weak.length) reasons.push(`${weak.length} domain${weak.length === 1 ? ' is' : 's are'} below ${READY_MASTERY_PERCENT}% mastery.`);

  if (input.allDomainsAvailable && mocksOk && weak.length === 0) return { level: 'looks-ready', reasons: ['Your recent mocks and mastery are strong.'] };
  const close = last2.length > 0 && last2.every((p) => p >= READY_MOCK_PERCENT - 10) && weak.length <= 2;
  return { level: close ? 'getting-close' : 'not-yet', reasons };
}
