'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import info from '@content/exam-day.json';
import { useApp } from '@/components/AppState';
import { Page, Section, Card, Button } from '@/components/ui';
import { SourceLine } from '@/components/QuestionView';
import { DomainIcon } from '@/components/DomainIcon';
import { useCountdown } from '@/components/CountdownPlan';
import { domainsFor } from '@/lib/domains';
import type { SourceRef } from '@/lib/types';

const KEY = 'leed-sprout-exam-day-ticks';

/** Ticks are a convenience only, so they live in localStorage rather than the progress database. */
function useTicks(): [Set<string>, (id: string) => void] {
  const [ticks, setTicks] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      setTicks(new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]')));
    } catch {
      /* ignore */
    }
  }, []);
  const toggle = (id: string) => {
    const next = new Set(ticks);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setTicks(next);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      /* ignore */
    }
  };
  return [ticks, toggle];
}

export default function ExamDay() {
  const { ready, settings } = useApp();
  const c = useCountdown();
  const [ticks, toggle] = useTicks();
  if (!ready) return <Page title="Exam day">{null}</Page>;
  const sub = !c ? 'A calm checklist and a short warm-up for the big day.' : c.phase === 'exam-day' ? 'Today’s the day. You’ve prepared for this.' : c.phase === 'after' ? 'A calm checklist and a short warm-up for the big day.' : `${c.daysLeft} day${c.daysLeft === 1 ? '' : 's'} to go.`;
  return (
    <Page title="Exam day" back={{ href: '/', label: 'Today' }} subtitle={sub}>
      <Card className="mb-6">
        <p className="t-caps">Today in LEED Sprout</p>
        <p className="mt-2">Skip new lessons today. A short warm-up and a look over the key numbers is plenty.</p>
        <div className="mt-4 space-y-2">
          <Button href="/quiz/?mode=warmup">10-question warm-up</Button>
          <Button href="/numbers/" kind="secondary">
            Numbers to know
          </Button>
        </div>
        <p className="t-foot mt-4 mb-2">One-page summaries</p>
        <div className="grid grid-cols-4 gap-2">
          {domainsFor(settings.exam).map((d) => (
            <Link key={d.id} href={`/summary/?d=${d.id}`} className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--surface-2)] p-2 active:opacity-80" aria-label={`${d.name} summary`}>
              <DomainIcon domain={d.id} size={30} />
              <span className="text-[0.78rem] font-semibold">{d.code}</span>
            </Link>
          ))}
        </div>
      </Card>

      {info.groups.map((g) => (
        <Section key={g.id} title={g.title}>
          {g.items.map((text, i) => {
            const id = `${g.id}-${i}`;
            const on = ticks.has(id);
            return (
              <button
                key={id}
                role="checkbox"
                aria-checked={on}
                onClick={() => toggle(id)}
                className="flex w-full items-start gap-3 border-b border-[var(--hairline)]/60 px-4 py-3 text-left last:border-b-0"
              >
                <span
                  aria-hidden
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-[0.85rem] font-bold"
                  style={{ borderColor: on ? 'var(--ok)' : 'var(--hairline)', background: on ? 'var(--ok)' : 'transparent', color: 'var(--surface)' }}
                >
                  {on ? '✓' : ''}
                </span>
                <span className={on ? 'text-[var(--ink-2)]' : ''}>{text}</span>
              </button>
            );
          })}
        </Section>
      ))}

      <p className="t-foot mb-2 px-1">{info.note}</p>
      <SourceLine sources={[info.source as SourceRef]} lastChecked={info.lastChecked} status="verified" />
      <div className="mt-4">
        <Button href="/exam-info/" kind="secondary">
          About the exam
        </Button>
      </div>
    </Page>
  );
}
