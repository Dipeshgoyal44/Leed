// Countdown study plan: turns an exam date and current progress into a simple weekly plan.
// Pure functions, so they can be unit tested.
import { addDays } from './srs';

/** Lessons should be done this many days before the exam, leaving time for mocks and review. */
export const REVIEW_WINDOW_DAYS = 14;
/** The last few days are for light review only. */
export const FINAL_DAYS = 3;
/** More lessons a week than this is flagged as a tight schedule. */
export const TIGHT_LESSONS_PER_WEEK = 10;

export type Phase = 'learn' | 'review' | 'final-days' | 'exam-day' | 'after';

export interface CountdownInput {
  today: string;
  examDate: string;
  lessonsTotal: number;
  lessonsDone: number;
  /** Finished full-length (100-question) mocks */
  fullMocksDone: number;
}

export interface Milestone {
  key: 'lessons' | 'mock1' | 'mock2' | 'light' | 'exam';
  date: string;
  label: string;
  /** true/false for things she can complete; null for dates that just mark a phase */
  done: boolean | null;
}

export interface Countdown {
  daysLeft: number;
  phase: Phase;
  lessonsLeft: number;
  /** Lessons a week needed to finish them before the review window; null outside the learn phase */
  lessonsPerWeek: number | null;
  tight: boolean;
  focus: string;
  milestones: Milestone[];
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86_400_000);
}

const later = (a: string, b: string) => (a > b ? a : b);

export function countdown(i: CountdownInput): Countdown {
  const daysLeft = daysBetween(i.today, i.examDate);
  const lessonsLeft = Math.max(0, i.lessonsTotal - i.lessonsDone);
  const phase: Phase =
    daysLeft < 0 ? 'after' : daysLeft === 0 ? 'exam-day' : daysLeft <= FINAL_DAYS ? 'final-days' : daysLeft <= REVIEW_WINDOW_DAYS ? 'review' : 'learn';

  let lessonsPerWeek: number | null = null;
  let tight = false;
  if (phase === 'learn') {
    const weeks = (daysLeft - REVIEW_WINDOW_DAYS) / 7;
    lessonsPerWeek = lessonsLeft === 0 ? 0 : Math.ceil(lessonsLeft / Math.max(weeks, 1 / 7));
    tight = lessonsPerWeek > TIGHT_LESSONS_PER_WEEK;
  } else if (phase === 'review') {
    // roughly two lessons a day is the most that still leaves room for mocks
    tight = lessonsLeft > 2 * (daysLeft - FINAL_DAYS);
  } else if (phase === 'final-days') {
    tight = lessonsLeft > 0;
  }

  const lessonsBy = addDays(i.examDate, -REVIEW_WINDOW_DAYS);
  const lightFrom = addDays(i.examDate, -FINAL_DAYS);
  const milestones: Milestone[] = [{ key: 'lessons', date: later(lessonsBy, i.today), label: 'Finish all lessons', done: lessonsLeft === 0 }];
  // Mocks only make sense if there's room before the light-review days.
  const mock1 = later(lessonsBy, i.today);
  if (mock1 < lightFrom || i.fullMocksDone >= 1) {
    milestones.push({ key: 'mock1', date: mock1, label: 'Full mock exam 1', done: i.fullMocksDone >= 1 });
    const mock2 = later(addDays(i.examDate, -7), addDays(mock1, 2));
    if (mock2 < lightFrom || i.fullMocksDone >= 2) milestones.push({ key: 'mock2', date: mock2, label: 'Full mock exam 2', done: i.fullMocksDone >= 2 });
  }
  milestones.push({ key: 'light', date: later(lightFrom, i.today), label: 'Light review only', done: null });
  milestones.push({ key: 'exam', date: i.examDate, label: 'Exam day', done: null });

  let focus: string;
  if (phase === 'after') focus = 'Your exam date has passed. Update it in Settings if you’ve moved it.';
  else if (phase === 'exam-day') focus = 'Exam day. Open Exam day mode for your checklist and a short warm-up.';
  else if (phase === 'final-days') focus = lessonsLeft ? `Skim the summaries for the ${lessonsLeft} lesson${lessonsLeft === 1 ? '' : 's'} you haven’t done, then keep it light: due cards and numbers to know.` : 'Keep it light: due cards, numbers to know and the domain summaries. Rest well.';
  else if (phase === 'review') {
    if (lessonsLeft) focus = `Finish the last ${lessonsLeft} lesson${lessonsLeft === 1 ? '' : 's'}, then take a full mock and review what you missed.`;
    else if (i.fullMocksDone === 0) focus = 'Lessons done. Take a full mock exam, then work on your weak spots.';
    else focus = 'Work on weak spots and mistakes. Take another full mock about a week before the exam.';
  } else focus = lessonsLeft ? `About ${lessonsPerWeek} lesson${lessonsPerWeek === 1 ? '' : 's'} a week finishes them two weeks before the exam, with time left for mocks.` : 'All lessons done. Keep up the daily reviews and try a full mock.';

  return { daysLeft, phase, lessonsLeft, lessonsPerWeek, tight, focus, milestones };
}
