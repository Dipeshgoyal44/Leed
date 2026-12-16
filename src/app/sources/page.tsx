'use client';
import { Page, Section } from '@/components/ui';
import { SOURCES, ALL, GLOSSARY } from '@/lib/content';

export default function Sources() {
  const unverified = [...ALL.lessons, ...ALL.questions, ...ALL.cards].filter((x) => x.status === 'unverified').map((x) => x.id);
  const unvGloss = GLOSSARY.filter((g) => g.status === 'unverified').map((g) => g.term);
  return (
    <Page title="Sources" back={{ href: '/settings/', label: 'Settings' }} subtitle="How LEED Sprout keeps its facts straight">
      <Section title="Accuracy rules">
        <ul className="list-disc space-y-2 py-3 pr-4 pl-9">
          <li>LEED v5 only. No v4 or v4.1 credits, points or thresholds.</li>
          <li>Every lesson, question and card shows its source and the date it was last checked.</li>
          <li>Anything not checked against an official source is labelled “Unverified”.</li>
          <li>All questions are written for this app. None are copied from real exams or from the guides.</li>
          <li>Spotted a problem? Use “Report a problem” on any question to copy its ID and text.</li>
        </ul>
      </Section>
      <Section title="Sources used">
        {SOURCES.map((s) => (
          <div key={s.id} className="border-b border-[var(--hairline)]/60 px-4 py-3 last:border-b-0">
            <p className="font-semibold">{s.title}</p>
            <p className="t-foot">
              {s.publisher}
              {s.edition ? ` · ${s.edition}` : ''}
            </p>
            {s.url ? (
              <a href={s.url} className="block min-h-11 py-2 break-all text-[var(--accent)] underline" target="_blank" rel="noreferrer">
                {s.url.replace(/^https:\/\//, '')}
              </a>
            ) : null}
            {s.note ? <p className="t-foot">{s.note}</p> : null}
          </div>
        ))}
      </Section>
      <Section title="Still unverified">
        <p className="px-4 py-3">{unverified.length + unvGloss.length ? [...unverified, ...unvGloss.map((t) => `Glossary: ${t}`)].join(', ') : 'Nothing.'}</p>
      </Section>
      <p className="t-foot px-4">LEED® is a registered trademark of the U.S. Green Building Council. LEED Sprout is an independent study aid, not affiliated with or endorsed by USGBC or GBCI.</p>
    </Page>
  );
}
