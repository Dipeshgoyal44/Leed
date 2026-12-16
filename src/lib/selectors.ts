// Pure helpers that combine content with saved progress.
import type { ExamId, Lesson, Question } from './types';
import type { ItemState } from './srs';
import { isDue, isMasteredForStats, overdueDays } from './srs';
import { cardsFor, getCard, getQuestion, lessonsFor, questionsFor } from './content';
import { planSession, type DueItem, type SessionPlan } from './session';
import { domainsFor } from './domains';
import type { LessonProgress } from './db';

export function domainOfItem(id: string): string | undefined {
  return getQuestion(id)?.domain ?? getCard(id)?.domain;
}
export function examOfItem(id: string): ExamId | undefined {
  return getQuestion(id)?.exam ?? getCard(id)?.exam;
}

/** Due items across all exams (so Green Associate gets light review after switching to AP). */
export function dueItems(items: Map<string, ItemState>, today: string): DueItem[] {
  const out: DueItem[] = [];
  for (const s of items.values()) {
    const domain = domainOfItem(s.id);
    if (!domain) continue; // content removed: keep the record, just don't schedule it
    if (isDue(s, today)) out.push({ id: s.id, kind: s.kind, domain, overdueDays: overdueDays(s, today) });
  }
  return out;
}

export function nextLesson(exam: ExamId, lessons: Map<string, LessonProgress>): Lesson | null {
  return lessonsFor(exam).find((l) => !lessons.get(l.id)?.completedAt) ?? null;
}

export function completedLessonIds(exam: ExamId, lessons: Map<string, LessonProgress>): Set<string> {
  return new Set(lessonsFor(exam).filter((l) => lessons.get(l.id)?.completedAt).map((l) => l.id));
}

/** Unseen questions from completed lessons, oldest lesson first. */
export function newQuestionPool(exam: ExamId, items: Map<string, ItemState>, lessons: Map<string, LessonProgress>): Question[] {
  const done = completedLessonIds(exam, lessons);
  const order = new Map(lessonsFor(exam).map((l) => [l.id, l.order]));
  return questionsFor(exam)
    .filter((q) => done.has(q.lessonId) && !items.has(q.id))
    .sort((a, b) => (order.get(a.lessonId)! - order.get(b.lessonId)!) || a.id.localeCompare(b.id));
}

export function todaysPlan(
  exam: ExamId,
  minutes: number,
  items: Map<string, ItemState>,
  lessons: Map<string, LessonProgress>,
  today: string,
): { plan: SessionPlan; lesson: Lesson | null } {
  const lesson = nextLesson(exam, lessons);
  const plan = planSession({
    minutes,
    due: dueItems(items, today),
    nextLesson: lesson ? { id: lesson.id, minutes: lesson.minutes } : null,
    newQuestions: newQuestionPool(exam, items, lessons).map((q) => ({ id: q.id, domain: q.domain })),
  });
  return { plan, lesson };
}

export interface DomainMastery {
  domain: string;
  total: number;
  attempted: number;
  solid: number;
  /** 0–100 share of the domain's questions + cards whose last answer was solid */
  mastery: number;
}

export function masteryByDomain(exam: ExamId, items: Map<string, ItemState>): DomainMastery[] {
  return domainsFor(exam).map((d) => {
    const ids = [...questionsFor(exam), ...cardsFor(exam)].filter((x) => x.domain === d.id).map((x) => x.id);
    const attempted = ids.filter((id) => items.get(id)?.attempts.length).length;
    const solid = ids.filter((id) => isMasteredForStats(items.get(id))).length;
    return { domain: d.id, total: ids.length, attempted, solid, mastery: ids.length ? Math.round((solid / ids.length) * 100) : 0 };
  });
}

export function mistakes(exam: ExamId, items: Map<string, ItemState>) {
  return questionsFor(exam).filter((q) => {
    const s = items.get(q.id);
    if (!s?.attempts.length) return false;
    return !s.attempts[s.attempts.length - 1].correct;
  });
}

export function luckyGuesses(exam: ExamId, items: Map<string, ItemState>) {
  return questionsFor(exam).filter((q) => items.get(q.id)?.luckyGuess);
}

/** Weak spots: questions missed or guessed at least once and not yet back to solid. */
export function weakSpots(exam: ExamId, items: Map<string, ItemState>) {
  return questionsFor(exam).filter((q) => {
    const s = items.get(q.id);
    return !!s && s.attempts.some((a) => !a.correct || a.confidence === 'guess') && !isMasteredForStats(s);
  });
}

/**
 * How far through the whole exam she is, 0–100, weighted by each domain's exam questions.
 * A domain with no content yet counts as 0, so the sprout only becomes a tree once every domain is learned.
 * Per domain: half for lessons finished, half for questions and cards answered solidly.
 */
export function examProgress(exam: ExamId, items: Map<string, ItemState>, lessons: Map<string, LessonProgress>) {
  const doms = domainsFor(exam);
  const totalWeight = doms.reduce((a, d) => a + d.examQuestions, 0);
  const mastery = new Map(masteryByDomain(exam, items).map((m) => [m.domain, m.mastery]));
  let sum = 0;
  for (const d of doms) {
    const ls = lessonsFor(exam).filter((l) => l.domain === d.id);
    if (!ls.length) continue;
    const lessonPct = (ls.filter((l) => lessons.get(l.id)?.completedAt).length / ls.length) * 100;
    sum += ((lessonPct + (mastery.get(d.id) ?? 0)) / 2) * d.examQuestions;
  }
  return { percent: Math.round(sum / totalWeight), started: items.size > 0 || lessons.size > 0 };
}
