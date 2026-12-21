'use client';
import { useApp } from '@/components/AppState';
import { Page, SettingsLink, Section, Row, Button, Card } from '@/components/ui';
import { cardsFor } from '@/lib/content';
import { domainsFor } from '@/lib/domains';
import { isDue } from '@/lib/srs';

export default function Cards() {
  const { ready, settings, items, today } = useApp();
  if (!ready) return <Page title="Cards">{null}</Page>;
  const all = cardsFor(settings.exam);
  const due = all.filter((c) => { const s = items.get(c.id); return s && isDue(s, today); }).length;
  const unseen = all.filter((c) => !items.has(c.id)).length;
  return (
    <Page title="Cards" action={<SettingsLink />} subtitle="Quick recall. Think of the answer before you flip.">
      <Card className="mb-6">
        <p className="t-title">{due ? `${due} card${due === 1 ? '' : 's'} due` : 'No cards due'}</p>
        <p className="t-foot mb-4">{unseen} not seen yet · {all.length} in total</p>
        {due ? <Button href="/cards/review/?mode=due">Review due cards</Button> : <Button href="/cards/review/?mode=new" kind="secondary" disabled={!unseen}>Learn new cards</Button>}
      </Card>
      <Section title="Numbers to know" footer="Thresholds, limits and point bands, all on one page. Hide them to test yourself.">
        <Row href="/numbers/" detail={all.filter((c) => c.deck === 'numbers').length}>See the list</Row>
        <Row href="/cards/review/?mode=numbers">Practise them as cards</Row>
      </Section>
      <Section title="Browse by domain">
        {domainsFor(settings.exam).map((d) => {
          const n = all.filter((c) => c.domain === d.id).length;
          return n ? (
            <Row key={d.id} href={`/cards/review/?mode=domain&d=${d.id}`} detail={n} icon={<span aria-hidden className="h-3.5 w-3.5 rounded" style={{ background: `var(${d.colorVar})` }} />}>{d.name}</Row>
          ) : (
            <Row key={d.id} chevron={false} icon={<span aria-hidden className="h-3.5 w-3.5 rounded opacity-40" style={{ background: `var(${d.colorVar})` }} />}><span className="text-[var(--ink-2)]">{d.name}: coming later</span></Row>
          );
        })}
      </Section>
    </Page>
  );
}
