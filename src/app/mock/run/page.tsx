'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@/lib/useQuery';
import * as db from '@/lib/db';
import { getQuestion } from '@/lib/content';
import { scoreMock, seededShuffle } from '@/lib/scoring';
import { domainInfo } from '@/lib/domains';
import { MOCK_KINDS } from '@/lib/mock';
import type { Question } from '@/lib/types';
import { useApp } from '@/components/AppState';
import { Diagram } from '@/components/diagrams';
import { Button, Card, Page, ProgressBar, Rich, Sheet } from '@/components/ui';
import { ReportButton } from '@/components/QuestionView';

function fmt(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}

function optionOrder(q: Question, seed: number) {
  let h = seed;
  for (let i = 0; i < q.id.length; i++) h = Math.imul(h ^ q.id.charCodeAt(i), 16777619);
  return seededShuffle(q.options.map((_, i) => i), h >>> 0);
}

export default function MockRun() {
  const query = useQuery();
  const router = useRouter();
  const { ready } = useApp();
  const [m, setM] = useState<db.MockState | null>(null);
  const [missing, setMissing] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const mRef = useRef<db.MockState | null>(null);
  const tickFrom = useRef<number>(0);

  useEffect(() => {
    if (!query) return;
    db.getMock(query.get('id') ?? '').then((x) => (x ? setM(x) : setMissing(true)));
  }, [query]);
  useEffect(() => {
    mRef.current = m;
  }, [m]);

  const qs = useMemo(() => (m ? m.questionIds.map((id) => getQuestion(id)).filter((q): q is Question => !!q) : []), [m]);

  const finish = useCallback(async () => {
    const cur = mRef.current;
    if (!cur || cur.finishedAt) return;
    const score = scoreMock(
      qs.map((q) => ({ id: q.id, domain: q.domain, correctIndex: q.options.findIndex((o) => o.correct) })),
      cur.answers,
    );
    const done = { ...cur, finishedAt: new Date().toISOString(), percent: score.percent };
    await db.putMock(done);
    setM(done);
    setConfirm(false);
    window.scrollTo(0, 0);
  }, [qs]);

  // Timer: counts only while the page is visible, saved every few seconds so a locked phone loses nothing.
  useEffect(() => {
    if (!m || m.finishedAt) return;
    tickFrom.current = performance.now();
    const save = () => {
      const cur = mRef.current;
      if (!cur || cur.finishedAt) return;
      const now = performance.now();
      const used = cur.usedMs + (document.visibilityState === 'visible' ? now - tickFrom.current : 0);
      tickFrom.current = now;
      const next = { ...cur, usedMs: used };
      mRef.current = next;
      setM(next);
      db.putMock(next);
      if (used >= cur.limitMs) finish();
    };
    const t = setInterval(save, 1000);
    const vis = () => {
      if (document.visibilityState === 'hidden') save();
      else tickFrom.current = performance.now();
    };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', save);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pagehide', save);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m?.id, m?.finishedAt, finish]);

  if (missing) return <Page title="Mock not found" back={{ href: '/mock/', label: 'Mocks' }}>This mock no longer exists.</Page>;
  if (!m || !ready) return null;

  const update = (patch: Partial<db.MockState>) => {
    const next = { ...(mRef.current ?? m), ...patch };
    mRef.current = next;
    setM(next);
    db.putMock(next);
  };

  // ---------- Results ----------
  if (m.finishedAt) {
    const score = scoreMock(qs.map((q) => ({ id: q.id, domain: q.domain, correctIndex: q.options.findIndex((o) => o.correct) })), m.answers);
    return (
      <Page title="Mock results" back={{ href: '/mock/', label: 'Mocks' }} subtitle={`${MOCK_KINDS[m.kind].label} · ${qs.length} questions · ${fmt(m.usedMs)} used`}>
        <Card className="mb-4 text-center">
          <p className="text-5xl font-bold">{score.percent}%</p>
          <p className="mt-1">
            {score.correct} of {score.total} correct · {score.total - score.answered} unanswered
          </p>
          <p className="t-foot mt-2">This is a percentage, not GBCI’s scaled score. The real exam reports 125–200, with 170 to pass.</p>
        </Card>
        <h2 className="t-caps mb-2 px-1">By domain</h2>
        <Card className="mb-6 space-y-3">
          {score.byDomain.map((d) => {
            const info = domainInfo(d.domain as never, m.exam);
            return (
              <div key={d.domain}>
                <div className="mb-1 flex justify-between">
                  <span>{info.name}</span>
                  <span className="font-semibold">
                    {d.percent}% <span className="t-foot">({d.correct}/{d.total})</span>
                  </span>
                </div>
                <ProgressBar value={d.percent ?? 0} color={`var(${info.colorVar})`} label={`${info.name} ${d.percent}%`} />
              </div>
            );
          })}
        </Card>
        <h2 className="t-caps mb-2 px-1">Review your answers</h2>
        {qs.map((q, n) => {
          const a = m.answers[q.id];
          const ok = a !== undefined && q.options[a]?.correct;
          return (
            <details key={q.id} className="mb-2 rounded-2xl bg-[var(--surface)] p-4">
              <summary className="cursor-pointer list-none">
                <span className={`mr-2 font-bold ${ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>{ok ? '✓' : a === undefined ? '–' : '✗'}</span>
                {n + 1}. <Rich text={q.stem} />
              </summary>
              {q.diagram ? <Diagram d={q.diagram} /> : null}
              <ul className="mt-3 space-y-2">
                {q.options.map((o, i) => (
                  <li key={i} className={`rounded-xl p-3 ${o.correct ? 'bg-[var(--ok-soft)]' : a === i ? 'bg-[var(--bad-soft)]' : 'bg-[var(--surface-2)]'}`}>
                    <p className="font-semibold">
                      {o.correct ? '✓ ' : a === i ? '✗ ' : ''}
                      {o.text}
                      {a === i ? ' (your answer)' : ''}
                    </p>
                    <p className="mt-1">{o.why}</p>
                  </li>
                ))}
              </ul>
              <ReportButton q={q} />
            </details>
          );
        })}
      </Page>
    );
  }

  // ---------- Taking the mock ----------
  const q = qs[m.current];
  const left = m.limitMs - m.usedMs;
  const answered = Object.keys(m.answers).length;
  const flagged = m.flags.includes(q.id);
  const order = optionOrder(q, m.seed);

  return (
    <main className="safe-top mx-auto max-w-xl px-4 pb-36">
      <div className="flex items-center justify-between gap-2 py-2">
        <button onClick={() => router.push('/mock/')} className="min-h-11 pr-2 font-semibold text-[var(--accent)]">
          Pause
        </button>
        <span className={`font-mono text-[1.06rem] font-semibold ${left < 5 * 60_000 ? 'text-[var(--bad)]' : ''}`} aria-label={`Time left ${fmt(left)}`}>
          {fmt(left)}
        </span>
        <button onClick={() => setGridOpen(true)} className="min-h-11 pl-2 font-semibold text-[var(--accent)]">
          {m.current + 1}/{qs.length} ▾
        </button>
      </div>
      <ProgressBar value={(answered / qs.length) * 100} label={`${answered} of ${qs.length} answered`} />

      <h2 className="t-headline mt-4 mb-3 text-[1.06rem] leading-snug">
        <Rich text={q.stem} />
      </h2>
      {q.diagram ? <Diagram d={q.diagram} /> : null}
      <div role="radiogroup" aria-label="Answer options" className="space-y-2">
        {order.map((i) => {
          const sel = m.answers[q.id] === i;
          return (
            <button
              key={i}
              role="radio"
              aria-checked={sel}
              onClick={() => update({ answers: { ...m.answers, [q.id]: i } })}
              className={`flex min-h-[52px] w-full items-center rounded-2xl border-2 px-4 py-3 text-left ${sel ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold' : 'border-transparent bg-[var(--surface)]'}`}
            >
              {q.options[i].text}
            </button>
          );
        })}
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 border-t border-[var(--hairline)]/70 bg-[var(--bg)]/95 backdrop-blur">
        <div className="mx-auto grid max-w-xl grid-cols-3 gap-2 px-4 py-3">
          <Button kind="secondary" disabled={m.current === 0} onClick={() => update({ current: m.current - 1 })}>
            Back
          </Button>
          <Button kind={flagged ? 'danger' : 'secondary'} onClick={() => update({ flags: flagged ? m.flags.filter((f) => f !== q.id) : [...m.flags, q.id] })} ariaLabel={flagged ? 'Remove flag' : 'Flag for review'}>
            {flagged ? '⚑ Flagged' : '⚐ Flag'}
          </Button>
          {m.current < qs.length - 1 ? (
            <Button onClick={() => update({ current: m.current + 1 })}>Next</Button>
          ) : (
            <Button onClick={() => setConfirm(true)}>Finish</Button>
          )}
        </div>
      </div>

      <Sheet open={gridOpen} onClose={() => setGridOpen(false)} title="Go to question">
        <p className="t-foot mb-3">
          {answered} answered · {m.flags.length} flagged · {qs.length - answered} left
        </p>
        <div className="grid grid-cols-6 gap-2">
          {qs.map((x, n) => {
            const a = m.answers[x.id] !== undefined;
            const f = m.flags.includes(x.id);
            return (
              <button
                key={x.id}
                onClick={() => {
                  update({ current: n });
                  setGridOpen(false);
                }}
                aria-label={`Question ${n + 1}${a ? ', answered' : ''}${f ? ', flagged' : ''}`}
                className={`relative min-h-11 rounded-xl font-semibold ${n === m.current ? 'ring-2 ring-[var(--accent)]' : ''} ${a ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'bg-[var(--surface-2)]'}`}
              >
                {n + 1}
                {f ? <span className="absolute -top-1 -right-1 text-[var(--bad)]">⚑</span> : null}
              </button>
            );
          })}
        </div>
        <div className="mt-5">
          <Button
            onClick={() => {
              setGridOpen(false);
              setConfirm(true);
            }}
          >
            Review and finish
          </Button>
        </div>
      </Sheet>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Finish the mock?">
        <p className="mb-2">
          {qs.length - answered ? `${qs.length - answered} question${qs.length - answered === 1 ? ' is' : 's are'} unanswered.` : 'All questions answered.'} {m.flags.length ? `${m.flags.length} flagged.` : ''}
        </p>
        <p className="t-foot mb-4">The candidate handbook advises answering every question on the real exam.</p>
        <div className="space-y-3">
          <Button onClick={finish}>Finish and see results</Button>
          <Button kind="secondary" onClick={() => setConfirm(false)}>
            Keep going
          </Button>
        </div>
      </Sheet>
    </main>
  );
}
