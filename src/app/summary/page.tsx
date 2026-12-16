'use client';
import { useQuery } from '@/lib/useQuery';
import { summaryFor } from '@/lib/content';
import { domainInfo } from '@/lib/domains';
import type { DomainId } from '@/lib/types';
import { useApp } from '@/components/AppState';
import { Page, Card } from '@/components/ui';
import { Diagram } from '@/components/diagrams';
import { SourceLine } from '@/components/QuestionView';

export default function SummaryPage() {
  const q = useQuery();
  const { settings } = useApp();
  if (!q) return null;
  const d = (q.get('d') ?? 'process') as DomainId;
  const s = summaryFor(settings.exam, d);
  if (!s) return <Page title="Summary" back={{ href: '/learn/', label: 'Learn' }}>No summary for this domain yet.</Page>;
  const info = domainInfo(d, settings.exam);
  return (
    <Page title={s.title} back={{ href: '/learn/', label: 'Learn' }} subtitle="Come back to this page before your exam.">
      {s.blocks.map((b, i) => (
        <Card key={i} className="mb-4">
          <h2 className="t-title mb-2" style={{ color: `var(${info.colorVar})` }}>
            {b.heading}
          </h2>
          {b.diagram ? <Diagram d={b.diagram} /> : null}
          <ul className="list-disc space-y-1 pl-5">
            {b.points.map((p, j) => (
              <li key={j}>{p}</li>
            ))}
          </ul>
        </Card>
      ))}
      <SourceLine sources={s.sources} lastChecked={s.lastChecked} status="verified" />
    </Page>
  );
}
