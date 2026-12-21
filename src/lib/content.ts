// Content index. Content lives in /content as JSON, separate from code.
// To add a domain: add its JSON files, then run node scripts/gen-content-index.mjs.
import type { Card, DomainId, DomainSummary, ExamId, GlossaryEntry, Lesson, Question, Source } from './types';

import sourcesJson from '@content/sources.json';
import glossaryGa from '@content/ga/glossary.json';
import { LESSONS_RAW, QUESTIONS_RAW, CARDS_RAW, SUMMARY_RAW } from './content-index';
import { GA_DOMAINS } from './domains';

export const SOURCES = sourcesJson as Source[];
export const GLOSSARY = glossaryGa as GlossaryEntry[];

const LESSONS = LESSONS_RAW as Lesson[];
const QUESTIONS = QUESTIONS_RAW as Question[];
const CARDS = CARDS_RAW as Card[];
const SUMMARIES = (SUMMARY_RAW as (DomainSummary | null)[]).filter((s): s is DomainSummary => !!s);
const pathIndex = (d: string) => GA_DOMAINS.findIndex((g) => g.id === d);

export const ALL = { lessons: LESSONS, questions: QUESTIONS, cards: CARDS, summaries: SUMMARIES };

export function lessonsFor(exam: ExamId): Lesson[] {
  return LESSONS.filter((l) => l.exam === exam).sort((a, b) => pathIndex(a.domain) - pathIndex(b.domain) || a.order - b.order);
}
export function questionsFor(exam: ExamId): Question[] {
  return QUESTIONS.filter((q) => q.exam === exam);
}
export function cardsFor(exam: ExamId): Card[] {
  return CARDS.filter((c) => c.exam === exam);
}
export function summaryFor(exam: ExamId, domain: DomainId): DomainSummary | undefined {
  return SUMMARIES.find((s) => s.exam === exam && s.domain === domain);
}

const qIndex = new Map(QUESTIONS.map((q) => [q.id, q]));
const cIndex = new Map(CARDS.map((c) => [c.id, c]));
const lIndex = new Map(LESSONS.map((l) => [l.id, l]));
export const getQuestion = (id: string) => qIndex.get(id);
export const getCard = (id: string) => cIndex.get(id);
export const getLesson = (id: string) => lIndex.get(id);
export const getSource = (id: string) => SOURCES.find((s) => s.id === id);

/** Domains that have at least one lesson for this exam. */
export function domainsWithContent(exam: ExamId): Set<DomainId> {
  return new Set(lessonsFor(exam).map((l) => l.domain));
}

const glossaryIndex = new Map<string, GlossaryEntry>();
for (const g of GLOSSARY) {
  glossaryIndex.set(g.term.toLowerCase(), g);
  if (g.abbr) glossaryIndex.set(g.abbr.toLowerCase(), g);
}
export function lookupGlossary(key: string): GlossaryEntry | undefined {
  return glossaryIndex.get(key.toLowerCase());
}
