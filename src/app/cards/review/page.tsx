'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/AppState';
import { useQuery } from '@/lib/useQuery';
import { cardsFor } from '@/lib/content';
import { isDue } from '@/lib/srs';
import { interleave } from '@/lib/session';
import type { Card } from '@/lib/types';
import { CardView } from '@/components/CardView';
import { Button, ProgressBar } from '@/components/ui';

export default function CardReview() {
  const app = useApp();
  const q = useQuery();
  const router = useRouter();
  const [list, setList] = useState<Card[] | null>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!q || !app.ready || list) return;
    const all = cardsFor(app.settings.exam);
    const mode = q.get('mode');
    let pool = all;
    if (mode === 'due') pool = all.filter((c) => { const s = app.items.get(c.id); return s && isDue(s, app.today); });
    else if (mode === 'new') pool = all.filter((c) => !app.items.has(c.id)).slice(0, 10);
    else if (mode === 'domain') pool = all.filter((c) => c.domain === q.get('d'));
    else if (mode === 'numbers') pool = all.filter((c) => c.deck === 'numbers' && (!q.get('d') || c.domain === q.get('d')));
    setList(interleave(pool));
  }, [q, app.ready, app.settings.exam, app.items, app.today, list]);

  if (!list) return null;
  const exit = () => router.push('/cards/');
  if (i >= list.length)
    return (
      <main className="safe-top mx-auto max-w-xl px-4 py-10 text-center">
        <h1 className="t-large-title">{list.length ? 'All done' : 'Nothing to review'}</h1>
        <p className="mt-3 text-[var(--ink-2)]">Cards you didn’t know come back tomorrow.</p>
        <div className="mt-8"><Button onClick={exit}>Done</Button></div>
      </main>
    );
  const c = list[i];
  return (
    <main className="safe-top mx-auto max-w-xl px-4 pb-10">
      <div className="flex items-center gap-3 py-2">
        <button onClick={exit} className="min-h-11 pr-2 font-semibold text-[var(--accent)]">Close</button>
        <div className="flex-1"><ProgressBar value={(i / list.length) * 100} label="Cards progress" /></div>
        <span className="t-foot">{i + 1}/{list.length}</span>
      </div>
      <div className="mt-3">
        <CardView key={c.id + i} card={c} onRated={async (correct, conf) => { await app.recordAnswer(c.id, 'card', correct, conf); setI(i + 1); window.scrollTo(0, 0); }} />
      </div>
    </main>
  );
}
