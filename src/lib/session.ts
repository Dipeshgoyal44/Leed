// Sizes "Today's session" to fit the learner's chosen daily minutes.
// Order: due reviews first, then one lesson, then new questions.

export const COST_MINUTES = {
  question: 1,
  card: 0.35,
} as const;

/** Minimum time left over for reviews/new questions before we add a lesson. */
export const LESSON_MARGIN_MINUTES = 2;

export interface DueItem {
  id: string;
  kind: 'question' | 'card';
  overdueDays: number;
  /** Domain, used to interleave reviews across domains */
  domain: string;
}

export interface SessionInput {
  minutes: number;
  due: DueItem[];
  nextLesson: { id: string; minutes: number } | null;
  /** Unseen questions from lessons already completed, in preferred order */
  newQuestions: { id: string; domain: string }[];
}

export type SessionStep =
  | { type: 'review'; id: string; kind: 'question' | 'card' }
  | { type: 'lesson'; id: string }
  | { type: 'new'; id: string };

export interface SessionPlan {
  steps: SessionStep[];
  estimatedMinutes: number;
  reviewCount: number;
  /** Due items that did not fit today */
  reviewsLeftOver: number;
  includesLesson: boolean;
  newCount: number;
}

/**
 * Interleave items so consecutive items come from different domains where possible,
 * keeping the most overdue first within each domain.
 */
export function interleave<T extends { domain: string }>(items: T[]): T[] {
  const buckets = new Map<string, T[]>();
  for (const it of items) {
    const b = buckets.get(it.domain) ?? [];
    b.push(it);
    buckets.set(it.domain, b);
  }
  const out: T[] = [];
  const queues = [...buckets.values()];
  let i = 0;
  while (out.length < items.length) {
    const q = queues[i % queues.length];
    if (q.length) out.push(q.shift()!);
    i++;
  }
  return out;
}

export function planSession(input: SessionInput): SessionPlan {
  const minutes = Math.max(1, input.minutes);
  const due = [...input.due].sort((a, b) => b.overdueDays - a.overdueDays);

  const lessonMin = input.nextLesson?.minutes ?? 0;
  // A lesson fits if it leaves a little time for reviews, or if nothing is due.
  const lessonFits =
    input.nextLesson !== null && (minutes >= lessonMin + LESSON_MARGIN_MINUTES || (due.length === 0 && minutes >= lessonMin * 0.8));

  const reviewCap = lessonFits ? minutes - lessonMin : minutes;

  // Take reviews, most overdue first, until the cap.
  const chosen: DueItem[] = [];
  let used = 0;
  for (const d of due) {
    const c = COST_MINUTES[d.kind];
    // Skip anything that doesn't fit; a cheaper item later in the list may still fit.
    if (used + c > reviewCap + 1e-9) continue;
    chosen.push(d);
    used += c;
  }

  const steps: SessionStep[] = interleave(chosen).map((d) => ({ type: 'review' as const, id: d.id, kind: d.kind }));

  let includesLesson = false;
  if (lessonFits && input.nextLesson && minutes - used >= lessonMin * 0.8 - 1e-9) {
    steps.push({ type: 'lesson', id: input.nextLesson.id });
    used += lessonMin;
    includesLesson = true;
  }

  let newCount = 0;
  for (const q of interleave(input.newQuestions)) {
    if (used + COST_MINUTES.question > minutes + 1e-9) break;
    steps.push({ type: 'new', id: q.id });
    used += COST_MINUTES.question;
    newCount++;
  }

  return {
    steps,
    estimatedMinutes: Math.round(used * 10) / 10,
    reviewCount: chosen.length,
    reviewsLeftOver: due.length - chosen.length,
    includesLesson,
    newCount,
  };
}
