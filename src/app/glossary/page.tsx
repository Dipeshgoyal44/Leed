'use client';
import { useEffect, useState } from 'react';
import { GLOSSARY } from '@/lib/content';
import { useQuery } from '@/lib/useQuery';
import { Page, Section } from '@/components/ui';

export default function Glossary() {
  const q = useQuery();
  const [term, setTerm] = useState('');
  useEffect(() => {
    if (q?.get('q')) setTerm(q.get('q')!);
  }, [q]);
  const t = term.trim().toLowerCase();
  const list = [...GLOSSARY]
    .filter((g) => !t || g.term.toLowerCase().includes(t) || g.abbr?.toLowerCase().includes(t) || g.definition.toLowerCase().includes(t))
    .sort((a, b) => (a.abbr ?? a.term).localeCompare(b.abbr ?? b.term, 'en', { sensitivity: 'base' }));
  return (
    <Page title="Glossary" back={{ href: '/learn/', label: 'Learn' }}>
      <label className="mb-4 block">
        <span className="sr-only">Search the glossary</span>
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search terms and acronyms"
          className="min-h-12 w-full rounded-xl bg-[var(--surface)] px-4 text-[1rem] outline-none placeholder:text-[var(--ink-2)]"
          autoCorrect="off"
          autoCapitalize="none"
        />
      </label>
      <Section footer={`${list.length} term${list.length === 1 ? '' : 's'}`}>
        {list.map((g) => (
          <div key={g.term} className="border-b border-[var(--hairline)]/60 px-4 py-3 last:border-b-0">
            <p className="font-semibold">
              {g.abbr ? (
                <>
                  {g.abbr} <span className="font-normal text-[var(--ink-2)]">· {g.term}</span>
                </>
              ) : (
                g.term
              )}
            </p>
            <p>{g.definition}</p>
            {g.status === 'unverified' ? <p className="t-foot mt-1 font-semibold text-[var(--warn)]">Unverified: definition not yet checked against an official source</p> : null}
          </div>
        ))}
      </Section>
    </Page>
  );
}
