'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/AppState';
import { Page, Section, Row, Button, Card, Notice } from '@/components/ui';
import * as db from '@/lib/db';
import { questionsFor } from '@/lib/content';
import { domainsFor } from '@/lib/domains';
import { MOCK_KINDS } from '@/lib/mock';
import { pickMockQuestions } from '@/lib/scoring';


export default function Mocks() {
  const { ready, settings } = useApp();
  const router = useRouter();
  const [mocks, setMocks] = useState<db.MockState[]>([]);
  useEffect(() => {
    db.allMocks().then((m) => setMocks(m.sort((a, b) => b.startedAt.localeCompare(a.startedAt))));
  }, []);
  if (!ready) return <Page title="Mock exams">{null}</Page>;
  const exam = settings.exam;
  const bank = questionsFor(exam);
  const domainsWithQs = new Set(bank.map((q) => q.domain));
  const missing = domainsFor(exam).filter((d) => !domainsWithQs.has(d.id));
  const open = mocks.filter((m) => !m.finishedAt && m.exam === exam);
  const done = mocks.filter((m) => m.finishedAt && m.exam === exam);

  const start = async (kind: 'short' | 'full') => {
    const seed = Math.floor(Math.random() * 1e9);
    const weights = domainsFor(exam).map((d) => ({ id: d.id, weight: d.examQuestions }));
    const pick = pickMockQuestions(bank.map((q) => ({ id: q.id, domain: q.domain })), weights, MOCK_KINDS[kind].n, seed);
    // While some domains have no content, top up from the domains that do, so the test isn't tiny.
    let ids = pick.ids;
    if (ids.length < MOCK_KINDS[kind].n) {
      const extra = bank.map((q) => q.id).filter((id) => !ids.includes(id));
      ids = [...ids, ...extra.slice(0, MOCK_KINDS[kind].n - ids.length)];
    }
    const minutes = Math.round((MOCK_KINDS[kind].minutes * ids.length) / MOCK_KINDS[kind].n);
    const m: db.MockState = {
      id: `mock-${Date.now()}`, exam, kind, seed, questionIds: ids, answers: {}, flags: [], current: 0,
      limitMs: minutes * 60_000, usedMs: 0, startedAt: new Date().toISOString(), finishedAt: null, percent: null,
    };
    await db.putMock(m);
    router.push(`/mock/run/?id=${m.id}`);
  };

  return (
    <Page title="Mock exams" back={{ href: '/practice/', label: 'Practice' }}>
      {missing.length ? (
        <Notice>
          <strong>Only {domainsFor(exam).length - missing.length} of {domainsFor(exam).length} domains are in the app so far.</strong> Mocks use the questions available ({bank.length}), so a mock is shorter than the real thing until every domain is added. Treat scores as practice only.
        </Notice>
      ) : null}
      {open.map((m) => (
        <Card key={m.id} className="mb-4">
          <p className="t-headline">{MOCK_KINDS[m.kind].label} in progress</p>
          <p className="t-foot mb-3">{Object.keys(m.answers).length} of {m.questionIds.length} answered · {Math.max(0, Math.round((m.limitMs - m.usedMs) / 60000))} min left</p>
          <Button href={`/mock/run/?id=${m.id}`}>Resume</Button>
        </Card>
      ))}
      <Section title="Start a mock" footer="Questions are weighted by the domain counts in the official handbook. Results show percent by domain. GBCI's scaled score (125–200, pass at 170) can't be worked out from a percentage, so the app doesn't show one.">
        {(['short', 'full'] as const).map((k) => (
          <Row key={k} onClick={() => start(k)}>
            <span className="font-semibold">{MOCK_KINDS[k].label}</span>
            <span className="t-foot block">{MOCK_KINDS[k].desc}</span>
          </Row>
        ))}
      </Section>
      {done.length ? (
        <Section title="Past results">
          {done.map((m) => (
            <Row key={m.id} href={`/mock/run/?id=${m.id}`} detail={`${m.percent}%`}>
              {MOCK_KINDS[m.kind].label} · {m.questionIds.length} q
              <span className="t-foot block">{new Date(m.finishedAt!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </Row>
          ))}
        </Section>
      ) : null}
    </Page>
  );
}
