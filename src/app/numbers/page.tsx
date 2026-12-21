'use client';
import { useState } from 'react';
import { useApp } from '@/components/AppState';
import { Page, Button } from '@/components/ui';
import { NumbersList } from '@/components/NumbersList';
import { SourceLine } from '@/components/QuestionView';
import { numbersFor } from '@/lib/content';

export default function NumbersPage() {
  const { ready, settings } = useApp();
  const [covered, setCovered] = useState(false);
  if (!ready) return <Page title="Numbers to know">{null}</Page>;
  const all = numbersFor(settings.exam);
  const srcs = [...new Map(all.flatMap((n) => n.sources).map((s) => [`${s.id}|${s.where}`, s])).values()];
  return (
    <Page title="Numbers to know" back={{ href: '/cards/', label: 'Cards' }} subtitle={`${all.length} thresholds and limits worth knowing by heart. Each one is checked against the official material.`}>
      <div className="mb-5 grid grid-cols-2 gap-2">
        <Button href="/cards/review/?mode=numbers">Practise as cards</Button>
        <Button kind="secondary" onClick={() => setCovered(!covered)}>
          {covered ? 'Show numbers' : 'Hide numbers'}
        </Button>
      </div>
      <NumbersList exam={settings.exam} covered={covered} />
      <SourceLine sources={srcs} lastChecked={all.reduce((a, n) => (n.lastChecked > a ? n.lastChecked : a), '')} status="verified" />
    </Page>
  );
}
