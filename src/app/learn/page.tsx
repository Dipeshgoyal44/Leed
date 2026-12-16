'use client';
import Link from 'next/link';
import { useApp } from '@/components/AppState';
import { Page, SettingsLink, Ring, Notice } from '@/components/ui';
import { domainsFor, EXAM_NAMES } from '@/lib/domains';
import { lessonsFor, summaryFor } from '@/lib/content';
import { DomainIcon } from '@/components/DomainIcon';

export default function Learn() {
  const { ready, settings, lessons } = useApp();
  if (!ready) return <Page title="Learn">{null}</Page>;
  const exam = settings.exam;
  const all = lessonsFor(exam);
  const firstOpen = all.find((l) => !lessons.get(l.id)?.completedAt);
  return (
    <Page title="Learn" action={<SettingsLink />} subtitle={`${EXAM_NAMES[exam]} · your path from the basics`}>
      {domainsFor(exam).map((d, di) => {
        const ls = all.filter((l) => l.domain === d.id);
        const done = ls.filter((l) => lessons.get(l.id)?.completedAt).length;
        const summary = summaryFor(exam, d.id);
        const color = `var(${d.colorVar})`;
        const pct = ls.length ? Math.round((done / ls.length) * 100) : 0;
        if (!ls.length)
          return (
            <section key={d.id} className="mb-3 flex items-center gap-3 rounded-[20px] border border-dashed border-[var(--hairline)] px-4 py-3 opacity-80">
              <DomainIcon domain={d.id} size={36} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{d.name}</p>
                <p className="t-foot">Domain {di + 1} · {d.examQuestions} exam questions · coming soon</p>
              </div>
            </section>
          );
        return (
          <section key={d.id} className="lift mb-6 overflow-hidden rounded-[24px] bg-[var(--surface)]">
            {/* Cover */}
            <div className="relative px-4 pt-4 pb-4" style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${color} 22%, var(--surface)), color-mix(in srgb, ${color} 6%, var(--surface)))` }}>
              <div className="flex items-start gap-3">
                <DomainIcon domain={d.id} size={52} solid />
                <div className="min-w-0 flex-1">
                  <p className="t-caps" style={{ color }}>Domain {di + 1} · {d.examQuestions} exam questions</p>
                  <h2 className="t-title leading-tight">{d.name}</h2>
                </div>
                <Ring value={pct} size={48} color={color} label={`${done} of ${ls.length} lessons done`} />
              </div>
              <p className="t-foot mt-3">{done} of {ls.length} lessons done</p>
            </div>
            {/* Lessons */}
            <ol>
              {ls.map((l, li) => {
                const p = lessons.get(l.id);
                const isDone = !!p?.completedAt;
                const lp = isDone ? 100 : p ? Math.round((p.screen / l.screens.length) * 100) : 0;
                const isNext = firstOpen?.id === l.id;
                return (
                  <li key={l.id} className="border-t border-[var(--hairline)]/50">
                    <Link href={`/lesson/?id=${l.id}`} className={`flex min-h-16 items-center gap-3 px-4 py-3 active:bg-[var(--surface-2)] ${isNext ? 'bg-[color-mix(in_srgb,var(--accent)_7%,transparent)]' : ''}`}>
                      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                        <Ring value={lp} size={36} color={color} label={isDone ? 'Done' : `${lp}% done`} />
                        {!isDone ? <span className="absolute text-sm font-bold" style={{ color }}>{li + 1}</span> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug">{l.title}</span>
                        <span className="t-foot block">
                          {isNext ? <strong style={{ color }}>Up next · </strong> : null}
                          {l.minutes} min · {l.subtitle}
                        </span>
                      </span>
                      <span aria-hidden className="text-xl text-[var(--ink-2)]">›</span>
                    </Link>
                  </li>
                );
              })}
              {summary ? (
                <li className="border-t border-[var(--hairline)]/50">
                  <Link href={`/summary/?d=${d.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-[var(--surface-2)]">
                    <DomainIcon icon="pin" size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">Visual summary</span>
                      <span className="t-foot block">The whole domain on one page</span>
                    </span>
                    <span aria-hidden className="text-xl text-[var(--ink-2)]">›</span>
                  </Link>
                </li>
              ) : null}
            </ol>
          </section>
        );
      })}
      <Notice tone="info">
        Tap any underlined term in a lesson for its meaning, or open the <Link href="/glossary/" className="font-semibold text-[var(--accent)] underline">glossary</Link>.
      </Notice>
    </Page>
  );
}
