'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from './AppState';
import { Card } from './ui';
import { countdown, type Countdown } from '@/lib/countdown';
import { lessonsFor } from '@/lib/content';
import * as db from '@/lib/db';

const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** Finished full-length mocks for the current exam (0 until loaded). */
export function useFullMocksDone(): number {
  const { settings } = useApp();
  const [n, setN] = useState(0);
  useEffect(() => {
    db.allMocks()
      .then((ms) => setN(ms.filter((m) => m.exam === settings.exam && m.kind === 'full' && m.finishedAt && m.questionIds.length >= 100).length))
      .catch(() => setN(0));
  }, [settings.exam]);
  return n;
}

export function useCountdown(): Countdown | null {
  const { ready, settings, lessons, today } = useApp();
  const fullMocksDone = useFullMocksDone();
  if (!ready || !settings.examDate) return null;
  const ls = lessonsFor(settings.exam);
  return countdown({ today, examDate: settings.examDate, lessonsTotal: ls.length, lessonsDone: ls.filter((l) => lessons.get(l.id)?.completedAt).length, fullMocksDone });
}

function Milestones({ c, today }: { c: Countdown; today: string }) {
  return (
    <ol className="mt-3 space-y-0">
      {c.milestones.map((m) => {
        const past = m.date < today && m.done === false;
        return (
          <li key={m.key} className="flex items-center gap-3 border-t border-[var(--hairline)]/60 py-2.5">
            <span
              aria-hidden
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.8rem] font-bold"
              style={{ background: m.done ? 'var(--ok-soft)' : 'var(--surface-2)', color: m.done ? 'var(--ok)' : 'var(--ink-2)' }}
            >
              {m.done ? '✓' : m.key === 'exam' ? '★' : '•'}
            </span>
            <span className={`flex-1 ${m.done ? 'text-[var(--ink-2)] line-through' : ''}`}>
              {m.label}
              {m.done ? <span className="sr-only"> (done)</span> : null}
            </span>
            <span className="t-foot shrink-0" style={past ? { color: 'var(--bad)' } : undefined}>
              {m.date === today ? 'Today' : fmt(m.date)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Today: a compact card. Progress: the full plan with milestones. */
export function CountdownPlan({ full = false }: { full?: boolean }) {
  const { today } = useApp();
  const c = useCountdown();
  if (!c) return null;
  const headline =
    c.phase === 'after' ? 'Exam date passed' : c.phase === 'exam-day' ? 'Exam day' : `${c.daysLeft} day${c.daysLeft === 1 ? '' : 's'} to your exam`;
  const phaseName = { learn: 'Learning phase', review: 'Review phase', 'final-days': 'Final days', 'exam-day': 'Exam day', after: '' }[c.phase];
  return (
    <Card className="mb-5">
      <div id="plan" className="flex items-baseline justify-between">
        <p className="t-caps">Your plan</p>
        {phaseName ? <p className="t-foot">{phaseName}</p> : null}
      </div>
      <p className="t-title mt-1" data-testid="countdown-days">{headline}</p>
      <p className="mt-1">{c.focus}</p>
      {c.tight ? (
        <p className="mt-2 rounded-xl bg-[var(--warn-soft)] px-3 py-2 text-[0.94rem]">
          This is a tight schedule. Longer sessions help, or you could move the exam date in Settings.
        </p>
      ) : null}
      {full ? (
        <Milestones c={c} today={today} />
      ) : (
        <div className="mt-3 flex gap-2">
          {c.phase === 'exam-day' || c.phase === 'final-days' ? (
            <Link href="/exam-day/" className="min-h-11 flex-1 rounded-2xl bg-[var(--accent)] py-2.5 text-center font-semibold text-[var(--on-accent)]">
              Exam day mode
            </Link>
          ) : null}
          <Link href="/progress/#plan" className="min-h-11 flex-1 rounded-2xl bg-[var(--surface-2)] py-2.5 text-center font-semibold text-[var(--accent)]">
            See the full plan
          </Link>
        </div>
      )}
    </Card>
  );
}
