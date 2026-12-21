'use client';
import type { DomainId } from '@/lib/types';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/AppState';
import { Page, SettingsLink, Card, ProgressBar, Section, Row } from '@/components/ui';
import { domainsFor, EXAM_NAMES } from '@/lib/domains';
import { masteryByDomain } from '@/lib/selectors';
import { domainsWithContent, lessonsFor } from '@/lib/content';
import { readiness, READY_MASTERY_PERCENT, READY_MOCK_PERCENT } from '@/lib/scoring';
import * as db from '@/lib/db';
import { CountdownPlan } from '@/components/CountdownPlan';

const LEVEL = {
  'not-yet': { t: 'Not yet', c: 'var(--bad)', bg: 'var(--bad-soft)' },
  'getting-close': { t: 'Getting close', c: 'var(--warn)', bg: 'var(--warn-soft)' },
  'looks-ready': { t: 'Looks ready', c: 'var(--ok)', bg: 'var(--ok-soft)' },
};

export default function Progress() {
  const { ready, settings, items, lessons } = useApp();
  const [mocks, setMocks] = useState<db.MockState[]>([]);
  useEffect(() => {
    db.allMocks().then(setMocks);
  }, []);
  if (!ready) return <Page title="Progress">{null}</Page>;
  const exam = settings.exam;
  const mastery = masteryByDomain(exam, items);
  const withContent = domainsWithContent(exam);
  const fullMocks = mocks.filter((m) => m.exam === exam && m.kind === 'full' && m.finishedAt && m.questionIds.length >= 100).sort((a, b) => a.finishedAt!.localeCompare(b.finishedAt!));
  const r = readiness({
    fullMockPercents: fullMocks.map((m) => m.percent ?? 0),
    masteryByDomain: Object.fromEntries(mastery.filter((d) => withContent.has(d.domain as DomainId)).map((d) => [d.domain, d.mastery])),
    allDomainsAvailable: withContent.size === domainsFor(exam).length,
  });
  const lv = LEVEL[r.level];
  const ls = lessonsFor(exam);
  const lessonsDone = ls.filter((l) => lessons.get(l.id)?.completedAt).length;

  return (
    <Page title="Progress" action={<SettingsLink />} subtitle={EXAM_NAMES[exam]}>
      <Card className="mb-6">
        <p className="t-caps">Ready to book? · estimate</p>
        <p className="mt-2 inline-block rounded-full px-3 py-1 text-[1.06rem] font-bold" style={{ color: lv.c, background: lv.bg }}>
          {lv.t}
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {r.reasons.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="t-foot mt-3">
          A rough guide, not a prediction of your result. It looks for {READY_MOCK_PERCENT}%+ on your last two full mocks and {READY_MASTERY_PERCENT}%+ mastery in every domain.
        </p>
      </Card>

      {settings.examDate ? <CountdownPlan full /> : null}

      <h2 className="t-caps mb-2 px-4">Mastery by domain</h2>
      <Card className="mb-2 space-y-4">
        {domainsFor(exam).map((d) => {
          const m = mastery.find((x) => x.domain === d.id)!;
          return (
            <div key={d.id}>
              <div className="mb-1 flex justify-between gap-2">
                <span>{d.name}</span>
                <span className="font-semibold">{m.total ? `${m.mastery}%` : '–'}</span>
              </div>
              <ProgressBar value={m.mastery} color={`var(${d.colorVar})`} label={`${d.name} mastery ${m.mastery}%`} />
              <p className="t-foot mt-1">{m.total ? `${m.solid} of ${m.total} questions and cards answered confidently and correctly last time` : 'Not in the app yet'}</p>
            </div>
          );
        })}
      </Card>
      <p className="t-foot mb-6 px-4">Mastery counts a question or card when your last answer was right and not a guess.</p>

      <Section title="Activity">
        <Row chevron={false} detail={`${lessonsDone} of ${ls.length}`}>Lessons done</Row>
        <Row chevron={false} detail={[...items.values()].reduce((a, s) => a + s.attempts.length, 0)}>Answers given</Row>
        <Row href="/mock/" detail={mocks.filter((m) => m.finishedAt && m.exam === exam).length}>Mocks taken</Row>
      </Section>
    </Page>
  );
}
