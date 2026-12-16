'use client';
import React, { useMemo, useState } from 'react';
import type { Question } from '@/lib/types';
import type { Confidence } from '@/lib/srs';
import { seededShuffle } from '@/lib/scoring';
import { domainInfo } from '@/lib/domains';
import { getSource } from '@/lib/content';
import { Diagram } from './diagrams';
import { Rich, Toast, useToast } from './ui';

const LEVEL_LABEL = { recall: 'Recall', application: 'Application', analysis: 'Analysis' } as const;
const CONF: { v: Confidence; label: string }[] = [
  { v: 'guess', label: 'Guessed' },
  { v: 'fair', label: 'Fairly sure' },
  { v: 'sure', label: 'Certain' },
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function reportText(q: Question) {
  return [`LEED Sprout question ${q.id}`, q.stem, ...q.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o.text}${o.correct ? ' (marked correct)' : ''}`), `Sources: ${q.sources.map((s) => `${s.id}: ${s.where}`).join('; ')}`, `Last checked: ${q.lastChecked}`].join('\n');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older iOS fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

export function ReportButton({ q }: { q: Question }) {
  const [msg, toast] = useToast();
  return (
    <>
      <button
        onClick={async () => toast((await copyText(reportText(q))) ? 'Copied the question ID and text. Paste it in a message.' : 'Couldn’t copy. Question ID: ' + q.id)}
        className="min-h-11 py-2 font-semibold text-[var(--accent)]"
      >
        Report a problem
      </button>
      <Toast message={msg} />
    </>
  );
}

export function SourceLine({ sources, lastChecked, status, id }: { sources: { id: string; where: string }[]; lastChecked: string; status: string; id?: string }) {
  return (
    <p className="t-foot mt-2">
      {id ? <span>ID {id} · </span> : null}
      {status === 'unverified' ? <strong className="text-[var(--warn)]">Unverified · </strong> : null}
      Source: {sources.map((s) => `${getSource(s.id)?.title ?? s.id} (${s.where})`).join('; ')} · checked {lastChecked}
    </p>
  );
}

/**
 * One question. Flow: choose an option → say how sure you are → see why each option is right or wrong.
 * `attempt` changes the option order between attempts so position can't be memorised.
 */
export function QuestionView({
  q, attempt = 0, onAnswered, onNext, nextLabel = 'Next',
}: {
  q: Question;
  attempt?: number;
  onAnswered: (correct: boolean, confidence: Confidence) => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  // Freeze the order for this showing, even if the saved attempt count changes after answering.
  const [seed] = useState(() => hash(q.id) + attempt);
  const order = useMemo(() => seededShuffle(q.options.map((_, i) => i), seed), [q.options, seed]);
  const [picked, setPicked] = useState<number | null>(null);
  const [conf, setConf] = useState<Confidence | null>(null);
  const revealed = conf !== null;
  const d = domainInfo(q.domain, q.exam);

  return (
    <article aria-labelledby={`stem-${q.id}`}>
      <div className="mb-2 flex flex-wrap gap-2">
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-[0.88rem] font-semibold text-[var(--accent)]">{LEVEL_LABEL[q.level]}</span>
        <span className="rounded-full px-3 py-0.5 text-[0.88rem] font-semibold" style={{ background: `color-mix(in srgb, var(${d.colorVar}) 15%, transparent)`, color: `var(${d.colorVar})` }}>
          {d.name}
        </span>
      </div>
      <h2 id={`stem-${q.id}`} className="t-headline mb-3 text-[1.06rem] leading-snug">
        <Rich text={q.stem} />
      </h2>
      {q.diagram ? <Diagram d={q.diagram} /> : null}

      <div role="radiogroup" aria-label="Answer options" className="space-y-2">
        {order.map((i) => {
          const o = q.options[i];
          const isPicked = picked === i;
          let style = 'border-transparent bg-[var(--surface-2)]';
          if (revealed && o.correct) style = 'border-[var(--ok)] bg-[var(--ok-soft)]';
          else if (revealed && isPicked) style = 'border-[var(--bad)] bg-[var(--bad-soft)]';
          else if (isPicked) style = 'border-[var(--accent)] bg-[var(--accent-soft)]';
          const status = revealed ? (o.correct ? ', correct answer' : isPicked ? ', your answer, incorrect' : '') : '';
          return (
            <div key={i}>
              <button
                role="radio"
                aria-checked={isPicked}
                aria-label={o.text + status}
                disabled={revealed}
                onClick={() => setPicked(i)}
                className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left ${style}`}
              >
                {revealed ? (
                  <span aria-hidden className={`font-bold ${o.correct ? 'text-[var(--ok)]' : isPicked ? 'text-[var(--bad)]' : 'text-[var(--ink-2)]'}`}>
                    {o.correct ? '✓' : isPicked ? '✗' : '·'}
                  </span>
                ) : null}
                <span>{o.text}</span>
              </button>
              {revealed ? <p className="mx-2 mt-1 mb-2 border-l-4 border-[var(--hairline)] pl-3">{o.why}</p> : null}
            </div>
          );
        })}
      </div>

      {picked !== null && !revealed ? (
        <div className="mt-4">
          <p className="t-headline mb-2">How sure are you?</p>
          <div className="grid grid-cols-3 gap-2">
            {CONF.map((c) => (
              <button
                key={c.v}
                onClick={() => {
                  setConf(c.v);
                  onAnswered(q.options[picked].correct, c.v);
                }}
                className="min-h-[52px] rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] px-2 font-semibold"
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {revealed ? (
        <div className="mt-4 space-y-3">
          <div className={`rounded-2xl p-4 ${q.options[picked!].correct ? (conf === 'guess' ? 'bg-[var(--warn-soft)]' : 'bg-[var(--ok-soft)]') : 'bg-[var(--bad-soft)]'}`} role="status">
            {q.options[picked!].correct
              ? conf === 'guess'
                ? 'Right, but a guess. It will come back tomorrow so it sticks.'
                : 'Right.'
              : 'Not this time. It will come back tomorrow, then after 3, 7 and 14 days.'}
          </div>
          <button onClick={onNext} className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] font-semibold text-[var(--on-accent)]">
            {nextLabel}
          </button>
          <div className="flex items-start justify-between gap-3">
            <SourceLine sources={q.sources} lastChecked={q.lastChecked} status={q.status} id={q.id} />
          </div>
          <ReportButton q={q} />
        </div>
      ) : (
        <div className="mt-6">
          <ReportButton q={q} />
        </div>
      )}
    </article>
  );
}
