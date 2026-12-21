'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/AppState';
import { useQuery } from '@/lib/useQuery';
import { questionsFor } from '@/lib/content';
import { luckyGuesses, mistakes, weakSpots } from '@/lib/selectors';
import { interleave } from '@/lib/session';
import { seededShuffle } from '@/lib/scoring';
import { QuestionView } from '@/components/QuestionView';
import { Button, Page, ProgressBar } from '@/components/ui';
import { domainInfo } from '@/lib/domains';
import type { DomainId, Question } from '@/lib/types';

const TITLES: Record<string, string> = { weak: 'Weak spots', mistakes: 'My mistakes', lucky: 'Lucky guesses', mixed: 'Mixed review', domain: 'Practice', warmup: 'Warm-up' };
const MAX = 10;

export default function Quiz() {
  const app = useApp();
  const q = useQuery();
  const router = useRouter();
  const [list, setList] = useState<Question[] | null>(null);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const mode = q?.get('mode') ?? 'mixed';

  useEffect(() => {
    if (!q || !app.ready || list) return;
    const exam = app.settings.exam;
    let pool: Question[];
    if (mode === 'weak') pool = weakSpots(exam, app.items);
    else if (mode === 'mistakes') pool = mistakes(exam, app.items);
    else if (mode === 'lucky') pool = luckyGuesses(exam, app.items);
    else if (mode === 'domain') pool = questionsFor(exam).filter((x) => x.domain === q.get('d'));
    else if (mode === 'warmup') {
      // Confidence first: questions she last answered correctly, without guessing.
      const known = questionsFor(exam).filter((x) => { const a = app.items.get(x.id)?.attempts.at(-1); return a?.correct && a.confidence !== 'guess'; });
      pool = known.length >= MAX ? known : [...known, ...seededShuffle(questionsFor(exam).filter((x) => !known.includes(x)), Date.now() % 100000)].slice(0, MAX);
    } else pool = questionsFor(exam);
    // Unseen questions first, then least recently answered; interleave domains.
    const seed = Date.now() % 100000;
    const shuffled = mode === 'warmup' ? seededShuffle(pool, seed) : seededShuffle(pool, seed).sort((a, b) => (app.items.get(a.id)?.attempts.length ?? 0) - (app.items.get(b.id)?.attempts.length ?? 0));
    setList(interleave(shuffled.slice(0, MAX)));
  }, [q, app.ready, app.settings.exam, app.items, list, mode]);

  if (!list) return null;
  const backHref = mode === 'warmup' ? '/exam-day/' : '/practice/';
  const title = mode === 'domain' && q?.get('d') ? domainInfo(q.get('d') as DomainId, app.settings.exam).name : TITLES[mode] ?? 'Practice';
  if (!list.length)
    return (
      <Page title={title} back={{ href: backHref, label: mode === 'warmup' ? 'Exam day' : 'Practice' }}>
        <p>Nothing here yet. {mode === 'domain' ? '' : 'That’s good news.'}</p>
      </Page>
    );
  if (i >= list.length)
    return (
      <main className="safe-top mx-auto max-w-xl px-4 py-10 text-center">
        <h1 className="t-large-title">Done</h1>
        <p className="mt-3 text-[1.06rem]">
          {right} of {list.length} right without guessing.
        </p>
        <div className="mt-8 space-y-3">
          <Button onClick={() => { setList(null); setI(0); setRight(0); }}>Another 10</Button>
          <Button kind="secondary" onClick={() => router.push(backHref)}>{mode === 'warmup' ? 'Back to Exam day' : 'Back to Practice'}</Button>
        </div>
      </main>
    );
  const cur = list[i];
  return (
    <main className="safe-top mx-auto max-w-xl px-4 pb-10">
      <div className="flex items-center gap-3 py-2">
        <button onClick={() => router.push(backHref)} className="min-h-11 pr-2 font-semibold text-[var(--accent)]">Close</button>
        <div className="flex-1"><ProgressBar value={(i / list.length) * 100} label="Practice progress" /></div>
        <span className="t-foot">{i + 1}/{list.length}</span>
      </div>
      <p className="t-caps mt-2 mb-3">{title}</p>
      <QuestionView
        key={cur.id + i}
        q={cur}
        attempt={app.items.get(cur.id)?.attempts.length ?? 0}
        onAnswered={(c, conf) => {
          if (c && conf !== 'guess') setRight((r) => r + 1);
          app.recordAnswer(cur.id, 'question', c, conf);
        }}
        onNext={() => { setI(i + 1); window.scrollTo(0, 0); }}
      />
    </main>
  );
}
