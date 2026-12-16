'use client';
import { useState } from 'react';
import type { Card } from '@/lib/types';
import type { Confidence } from '@/lib/srs';
import { domainInfo } from '@/lib/domains';
import { Diagram } from './diagrams';
import { SourceLine, copyText } from './QuestionView';
import { Rich, Toast, useToast } from './ui';

/** Flashcard: think of the answer, flip, then rate honestly. */
export function CardView({ card, onRated }: { card: Card; onRated: (correct: boolean, confidence: Confidence) => void }) {
  const [flipped, setFlipped] = useState(false);
  const [msg, toast] = useToast();
  const d = domainInfo(card.domain, card.exam);
  return (
    <article aria-label="Flashcard">
      <div className="rounded-3xl bg-[var(--surface)] p-5" style={{ borderTop: `6px solid var(${d.colorVar})` }}>
        <p className="t-caps mb-2">{d.name}</p>
        <p className="t-title">
          <Rich text={card.front} />
        </p>
        {card.frontDiagram && !flipped ? (
          <div className="mt-2 opacity-90">
            <p className="t-foot">Picture this diagram, then recall:</p>
            <Diagram d={card.frontDiagram} />
          </div>
        ) : null}
        {flipped ? (
          <div className="mt-4 border-t border-[var(--hairline)] pt-4" role="status">
            <p className="text-[1.06rem]">
              <Rich text={card.back} />
            </p>
            {card.frontDiagram ? <Diagram d={card.frontDiagram} /> : null}
            <SourceLine sources={card.sources} lastChecked={card.lastChecked} status={card.status} id={card.id} />
          </div>
        ) : null}
      </div>
      <div className="mt-4">
        {!flipped ? (
          <button onClick={() => setFlipped(true)} className="min-h-[52px] w-full rounded-2xl bg-[var(--accent)] font-semibold text-[var(--on-accent)]">
            Show answer
          </button>
        ) : (
          <>
            <p className="t-headline mb-2">How did you do?</p>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => onRated(false, 'sure')} className="min-h-[52px] rounded-2xl bg-[var(--bad-soft)] px-2 font-semibold text-[var(--bad)]">
                Didn’t know
              </button>
              <button onClick={() => onRated(true, 'guess')} className="min-h-[52px] rounded-2xl bg-[var(--warn-soft)] px-2 font-semibold text-[var(--warn)]">
                Half knew
              </button>
              <button onClick={() => onRated(true, 'sure')} className="min-h-[52px] rounded-2xl bg-[var(--ok-soft)] px-2 font-semibold text-[var(--ok)]">
                Knew it
              </button>
            </div>
          </>
        )}
        <button
          onClick={async () => toast((await copyText(`LEED Sprout card ${card.id}\nFront: ${card.front}\nBack: ${card.back}`)) ? 'Copied the card ID and text.' : 'Card ID: ' + card.id)}
          className="mt-3 min-h-11 py-2 font-semibold text-[var(--accent)]"
        >
          Report a problem
        </button>
        <Toast message={msg} />
      </div>
    </article>
  );
}
