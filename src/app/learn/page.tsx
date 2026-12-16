'use client';
import Link from 'next/link';
import { useApp } from '@/components/AppState';
import { Page, SettingsLink, Ring, Section, Row, Notice } from '@/components/ui';
import { domainsFor, EXAM_NAMES } from '@/lib/domains';
import { lessonsFor, summaryFor } from '@/lib/content';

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
        return (
          <Section
            key={d.id}
            title={`${di + 1}. ${d.name} · ${d.examQuestions} exam questions`}
            footer={ls.length ? `${done} of ${ls.length} lessons done` : undefined}
          >
            {ls.length === 0 ? (
              <Row chevron={false}>
                <span className="text-[var(--ink-2)]">Coming in a later update</span>
              </Row>
            ) : (
              <>
                {ls.map((l) => {
                  const p = lessons.get(l.id);
                  const pct = p?.completedAt ? 100 : p ? Math.round((p.screen / l.screens.length) * 100) : 0;
                  const isNext = firstOpen?.id === l.id;
                  return (
                    <Row
                      key={l.id}
                      href={`/lesson/?id=${l.id}`}
                      icon={<Ring value={pct} size={36} color={`var(${d.colorVar})`} label={p?.completedAt ? 'Done' : `${pct}% done`} />}
                      detail={`${l.minutes} min`}
                    >
                      <span className="block font-semibold">{l.title}</span>
                      <span className="t-foot block">{isNext ? 'Up next · ' : ''}{l.subtitle}</span>
                    </Row>
                  );
                })}
                {summary ? (
                  <Row href={`/summary/?d=${d.id}`} icon={<span aria-hidden className="text-2xl">🗺️</span>}>
                    <span className="font-semibold">Visual summary</span>
                    <span className="t-foot block">The whole domain on one page</span>
                  </Row>
                ) : null}
              </>
            )}
          </Section>
        );
      })}
      <Notice tone="info">
        Tap any underlined term in a lesson for its meaning, or open the <Link href="/glossary/" className="font-semibold text-[var(--accent)] underline">glossary</Link>.
      </Notice>
    </Page>
  );
}
