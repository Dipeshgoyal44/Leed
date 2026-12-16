'use client';
import info from '@content/exam-info.json';
import { Page, Section } from '@/components/ui';
import { GA_DOMAINS, AP_BDC_DOMAINS } from '@/lib/domains';
import { SourceLine } from '@/components/QuestionView';

function Facts({ facts }: { facts: string[][] }) {
  return (
    <>
      {facts.map(([k, v]) => (
        <div key={k} className="border-b border-[var(--hairline)]/60 px-4 py-3 last:border-b-0">
          <p className="t-foot font-semibold">{k}</p>
          <p>{v}</p>
        </div>
      ))}
    </>
  );
}

function DomainTable({ domains }: { domains: typeof GA_DOMAINS }) {
  return (
    <table className="w-full">
      <tbody>
        {domains.map((d) => (
          <tr key={d.id} className="border-b border-[var(--hairline)]/60 last:border-b-0">
            <td className="px-4 py-2.5">
              <span aria-hidden className="mr-2 inline-block h-3 w-3 rounded" style={{ background: `var(${d.colorVar})` }} />
              {d.name}
            </td>
            <td className="px-4 py-2.5 text-right font-semibold">{d.examQuestions}</td>
          </tr>
        ))}
        <tr>
          <td className="px-4 py-2.5 font-semibold">Total listed</td>
          <td className="px-4 py-2.5 text-right font-semibold">{domains.reduce((a, d) => a + d.examQuestions, 0)}</td>
        </tr>
      </tbody>
    </table>
  );
}

export default function ExamInfo() {
  return (
    <Page title="About the exam" back={{ href: '/settings/', label: 'Settings' }}>
      <Section title={info.ga.title}>
        <Facts facts={info.ga.facts} />
      </Section>
      <Section title="Green Associate questions per domain" footer={info.ga.domains_note}>
        <DomainTable domains={GA_DOMAINS} />
      </Section>
      <SourceLine sources={[info.ga.source]} lastChecked={info.lastChecked} status="verified" />
      <div className="h-6" />
      <Section title={info.ap.title}>
        <Facts facts={info.ap.facts} />
      </Section>
      <Section title="AP BD+C v5 questions per domain" footer="These also add up to 85.">
        <DomainTable domains={[...AP_BDC_DOMAINS].sort((a, b) => GA_DOMAINS.findIndex((g) => g.id === a.id) - GA_DOMAINS.findIndex((g) => g.id === b.id))} />
      </Section>
      <SourceLine sources={[info.ap.source]} lastChecked={info.lastChecked} status="verified" />
      <p className="t-foot mt-4">Exam rules change. Check the official handbook before you book.</p>
    </Page>
  );
}
