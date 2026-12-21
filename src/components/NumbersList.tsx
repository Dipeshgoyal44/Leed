'use client';
import { useState } from 'react';
import { numbersFor } from '@/lib/content';
import { domainsFor } from '@/lib/domains';
import type { DomainId, ExamId } from '@/lib/types';
import { Section } from './ui';

/** Key numbers grouped by domain. With `covered`, each number hides until tapped (self-test). */
export function NumbersList({ exam, covered, only }: { exam: ExamId; covered: boolean; only?: DomainId }) {
  const [shown, setShown] = useState<Set<string>>(new Set());
  const all = numbersFor(exam);
  return (
    <>
      {domainsFor(exam)
        .filter((d) => !only || d.id === only)
        .map((d) => {
          const rows = all.filter((n) => n.domain === d.id);
          if (!rows.length) return null;
          return (
            <Section key={`${d.id}-${covered}`} title={d.name}>
              {rows.map((n) => {
                const hidden = covered && !shown.has(n.id);
                return (
                  <div key={n.id} className="border-b border-[var(--hairline)]/60 px-4 py-3 last:border-b-0" style={{ borderLeft: `4px solid var(${d.colorVar})` }}>
                    {hidden ? (
                      <button
                        onClick={() => setShown(new Set(shown).add(n.id))}
                        className="min-h-9 rounded-lg bg-[var(--surface-2)] px-3 text-[0.94rem] font-semibold text-[var(--accent)]"
                        aria-label={`Show the number for: ${n.meaning}`}
                      >
                        Tap to show
                      </button>
                    ) : (
                      <p className="text-[1.12rem] font-bold leading-snug" data-testid="number-value">{n.value}</p>
                    )}
                    <p className="t-foot mt-0.5 text-[0.95rem] text-[var(--ink)]">{n.meaning}</p>
                  </div>
                );
              })}
            </Section>
          );
        })}
    </>
  );
}
