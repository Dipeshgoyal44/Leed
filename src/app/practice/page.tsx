'use client';
import { useApp } from '@/components/AppState';
import { Page, SettingsLink, Section, Row } from '@/components/ui';
import { domainsFor } from '@/lib/domains';
import { questionsFor } from '@/lib/content';
import { luckyGuesses, mistakes, weakSpots } from '@/lib/selectors';

export default function Practice() {
  const { ready, settings, items } = useApp();
  if (!ready) return <Page title="Practice">{null}</Page>;
  const exam = settings.exam;
  const qs = questionsFor(exam);
  const weak = weakSpots(exam, items).length;
  const miss = mistakes(exam, items).length;
  const lucky = luckyGuesses(exam, items).length;
  return (
    <Page title="Practice" action={<SettingsLink />}>
      <Section title="Mock exams">
        <Row href="/mock/" icon={<span aria-hidden className="text-2xl">⏱️</span>}>
          <span className="font-semibold">Mock exams</span>
          <span className="t-foot block">30-question short test or full 100-question, 2-hour exam</span>
        </Row>
      </Section>
      <Section title="Focus on what needs work" footer="Practice questions also update your review schedule.">
        <Row href="/quiz/?mode=weak" detail={weak}>Weak spots</Row>
        <Row href="/quiz/?mode=mistakes" detail={miss}>My mistakes</Row>
        <Row href="/quiz/?mode=lucky" detail={lucky}>Lucky guesses</Row>
        <Row href="/quiz/?mode=mixed" detail="10">Mixed review (all domains)</Row>
      </Section>
      <Section title="By domain">
        {domainsFor(exam).map((d) => {
          const n = qs.filter((q) => q.domain === d.id).length;
          return n ? (
            <Row key={d.id} href={`/quiz/?mode=domain&d=${d.id}`} detail={`${n} q`} icon={<span aria-hidden className="h-3.5 w-3.5 rounded" style={{ background: `var(${d.colorVar})` }} />}>
              {d.name}
            </Row>
          ) : (
            <Row key={d.id} chevron={false} icon={<span aria-hidden className="h-3.5 w-3.5 rounded opacity-40" style={{ background: `var(${d.colorVar})` }} />}>
              <span className="text-[var(--ink-2)]">{d.name}: coming later</span>
            </Row>
          );
        })}
      </Section>
    </Page>
  );
}
