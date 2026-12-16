import type { DomainId, DomainInfo, ExamId } from './types';

/**
 * Green Associate knowledge domains and question counts.
 * Source: LEED Green Associate Candidate Handbook, "Updated September 2026", Exam specifications.
 * Checked 2026-12-16. The counts add to 85, not 100; the handbook does not say why.
 * Order = learning path order (basics first, then heaviest domains).
 */
export const GA_DOMAINS: DomainInfo[] = [
  { id: 'process', code: 'LP', name: 'LEED Process', examQuestions: 15, colorVar: '--c-process' },
  { id: 'ea', code: 'EA', name: 'Energy and Atmosphere', examQuestions: 15, colorVar: '--c-ea' },
  { id: 'mr', code: 'MR', name: 'Materials and Resources', examQuestions: 11, colorVar: '--c-mr' },
  { id: 'eq', code: 'EQ', name: 'Indoor Environmental Quality', examQuestions: 11, colorVar: '--c-eq' },
  { id: 'we', code: 'WE', name: 'Water Efficiency', examQuestions: 10, colorVar: '--c-we' },
  { id: 'lt', code: 'LT', name: 'Location and Transportation', examQuestions: 9, colorVar: '--c-lt' },
  { id: 'ss', code: 'SS', name: 'Sustainable Sites', examQuestions: 8, colorVar: '--c-ss' },
  { id: 'ip', code: 'IP', name: 'Integrative Process, Planning and Assessments', examQuestions: 6, colorVar: '--c-ip' },
];

/**
 * LEED AP BD+C v5 domains, kept for Phase 2. Source: LEED AP with Specialty Candidate Handbook,
 * "Updated October 2026", LEED AP BD+C v5 exam specifications. Checked 2026-12-16.
 * No AP content is written yet.
 */
export const AP_BDC_DOMAINS: DomainInfo[] = [
  { id: 'process', code: 'LP', name: 'LEED Process', examQuestions: 7, colorVar: '--c-process' },
  { id: 'ea', code: 'EA', name: 'Energy and Atmosphere', examQuestions: 18, colorVar: '--c-ea' },
  { id: 'mr', code: 'MR', name: 'Materials and Resources', examQuestions: 13, colorVar: '--c-mr' },
  { id: 'eq', code: 'EQ', name: 'Indoor Environmental Quality', examQuestions: 13, colorVar: '--c-eq' },
  { id: 'ss', code: 'SS', name: 'Sustainable Sites', examQuestions: 9, colorVar: '--c-ss' },
  { id: 'we', code: 'WE', name: 'Water Efficiency', examQuestions: 9, colorVar: '--c-we' },
  { id: 'ip', code: 'IP', name: 'Integrative Process, Planning and Assessments', examQuestions: 8, colorVar: '--c-ip' },
  { id: 'lt', code: 'LT', name: 'Location and Transportation', examQuestions: 8, colorVar: '--c-lt' },
];

export function domainsFor(exam: ExamId): DomainInfo[] {
  return exam === 'ga' ? GA_DOMAINS : AP_BDC_DOMAINS;
}

export function domainInfo(id: DomainId, exam: ExamId = 'ga'): DomainInfo {
  return domainsFor(exam).find((d) => d.id === id)!;
}

export const EXAM_NAMES: Record<ExamId, string> = {
  ga: 'LEED Green Associate',
  'ap-bdc': 'LEED AP BD+C',
};
