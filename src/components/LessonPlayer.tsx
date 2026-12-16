'use client';
import React, { useEffect, useState } from 'react';
import type { Lesson } from '@/lib/types';
import { getQuestion } from '@/lib/content';
import { useApp } from './AppState';
import { Diagram } from './diagrams';
import { QuestionView, SourceLine } from './QuestionView';
import { Button, ProgressBar, Rich } from './ui';

export function LessonScreenView({ lesson, index }: { lesson: Lesson; index: number }) {
  const s = lesson.screens[index];
  return (
    <section aria-label={`Screen ${index + 1} of ${lesson.screens.length}`}>
      <p className="t-caps mb-1">{s.kind === 'example' ? 'On a real project' : s.kind === 'traps' ? 'Exam traps' : `Idea ${index + 1}`}</p>
      <h2 className="t-title mb-3">{s.title}</h2>
      {s.diagram ? <Diagram d={s.diagram} /> : null}
      {s.body.map((b, i) => (
        <p key={i} className="mb-3">
          <Rich text={b} />
        </p>
      ))}
      {s.table ? (
        <table className="mb-3 w-full border-collapse" aria-label={s.table.caption}>
          {s.table.head ? (
            <thead>
              <tr>
                {s.table.head.map((h) => (
                  <th key={h} className="border-b border-[var(--hairline)] py-2 pr-2 text-left text-[0.88rem] font-semibold text-[var(--ink-2)]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {s.table.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className={`border-b border-[var(--hairline)]/60 py-2 pr-2 align-top ${j === 0 ? 'font-semibold' : ''}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {s.traps ? (
        <ul className="space-y-3">
          {s.traps.map((t, i) => (
            <li key={i} className="rounded-2xl bg-[var(--warn-soft)] p-4">
              <p className="font-semibold text-[var(--warn)]">
                <span aria-hidden>⚠ </span>
                {t.trap}
              </p>
              <p className="mt-1">{t.fix}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/** Lesson: one idea per screen, then a 3-question check. Calls onFinish when done. */
export function LessonPlayer({ lesson, onFinish, onExit }: { lesson: Lesson; onFinish: () => void; onExit: () => void }) {
  const { saveLessonProgress, recordAnswer, lessons } = useApp();
  const saved = lessons.get(lesson.id);
  const total = lesson.screens.length;
  const [step, setStep] = useState(() => (saved && !saved.completedAt ? Math.min(saved.screen, total - 1) : 0));
  const checkQs = lesson.check.map((id) => getQuestion(id)!).filter(Boolean);
  const all = total + checkQs.length + 1; // + done screen
  const inCheck = step >= total && step < total + checkQs.length;
  const done = step === total + checkQs.length;

  useEffect(() => {
    if (step < total) saveLessonProgress(lesson.id, step);
    window.scrollTo(0, 0);
  }, [step, total, lesson.id, saveLessonProgress]);

  useEffect(() => {
    if (done) saveLessonProgress(lesson.id, total, true);
  }, [done, lesson.id, total, saveLessonProgress]);

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-xl flex-col px-4 pb-8">
      <div className="flex items-center gap-3 py-2">
        <button onClick={onExit} className="min-h-11 pr-2 font-semibold text-[var(--accent)]">
          Close
        </button>
        <div className="flex-1">
          <ProgressBar value={((step + 1) / all) * 100} label="Lesson progress" />
        </div>
      </div>
      <p className="t-foot mt-1">{lesson.title}</p>

      <div className="mt-3 flex-1">
        {step < total ? <LessonScreenView lesson={lesson} index={step} /> : null}
        {inCheck ? (
          <>
            <p className="t-caps mb-2">
              Quick check {step - total + 1} of {checkQs.length}
            </p>
            <QuestionView
              key={checkQs[step - total].id}
              q={checkQs[step - total]}
              onAnswered={(c, conf) => {
                recordAnswer(checkQs[step - total].id, 'question', c, conf);
                // Save completion as soon as the last answer is in, not a screen later.
                if (step === total + checkQs.length - 1) saveLessonProgress(lesson.id, total, true);
              }}
              onNext={() => {
                setStep(step + 1);
              }}
            />
          </>
        ) : null}
        {done ? (
          <div className="py-8 text-center">
            <div aria-hidden className="mb-3 text-5xl">🌱</div>
            <h2 className="t-title">Lesson done</h2>
            <p className="mt-2 text-[var(--ink-2)]">Anything you missed will come back in your reviews.</p>
            <div className="mt-6">
              <Button onClick={onFinish}>Continue</Button>
            </div>
            <SourceLine sources={lesson.sources} lastChecked={lesson.lastChecked} status={lesson.status} />
          </div>
        ) : null}
      </div>

      {step < total ? (
        <div className="sticky bottom-0 mt-4 flex gap-3 bg-[var(--bg)] pt-2 pb-[max(env(safe-area-inset-bottom),12px)]">
          {step > 0 ? (
            <div className="w-1/3">
              <Button kind="secondary" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            </div>
          ) : null}
          <Button onClick={() => setStep(step + 1)}>{step === total - 1 ? 'Start quick check' : 'Next'}</Button>
        </div>
      ) : null}
    </main>
  );
}
