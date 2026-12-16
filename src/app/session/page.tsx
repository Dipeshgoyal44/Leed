'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/AppState';
import { todaysPlan } from '@/lib/selectors';
import { getCard, getLesson, getQuestion } from '@/lib/content';
import type { SessionStep } from '@/lib/session';
import { QuestionView } from '@/components/QuestionView';
import { CardView } from '@/components/CardView';
import { LessonPlayer } from '@/components/LessonPlayer';
import { Button, ProgressBar } from '@/components/ui';

export default function Session() {
  const app = useApp();
  const router = useRouter();
  // Freeze the plan when the session starts, so answering doesn't reshuffle it.
  const [steps, setSteps] = useState<SessionStep[] | null>(null);
  const [i, setI] = useState(0);
  const [stats, setStats] = useState({ right: 0, total: 0 });

  useEffect(() => {
    if (app.ready && steps === null) setSteps(todaysPlan(app.settings.exam, app.settings.dailyMinutes, app.items, app.lessons, app.today).plan.steps);
  }, [app.ready, steps, app.settings, app.items, app.lessons, app.today]);

  if (!steps) return null;
  const exit = () => router.push('/');
  const next = () => {
    setI(i + 1);
    window.scrollTo(0, 0);
  };

  if (i >= steps.length) {
    return (
      <main className="safe-top mx-auto max-w-xl px-4 py-10 text-center">
        <div aria-hidden className="mb-3 text-5xl">🌿</div>
        <h1 className="t-large-title">Session complete</h1>
        {stats.total ? (
          <p className="mt-3 text-[1.06rem]">
            {stats.right} of {stats.total} right first time.
          </p>
        ) : null}
        <p className="mt-2 text-[var(--ink-2)]">Missed and guessed items come back tomorrow, then after 3, 7 and 14 days.</p>
        <div className="mt-8">
          <Button onClick={exit}>Done</Button>
        </div>
      </main>
    );
  }

  const step = steps[i];
  if (step.type === 'lesson') {
    const lesson = getLesson(step.id);
    if (!lesson) return <Button onClick={next}>Skip</Button>;
    return <LessonPlayer key={step.id} lesson={lesson} onFinish={next} onExit={exit} />;
  }

  const record = (correct: boolean, conf: Parameters<typeof app.recordAnswer>[3], kind: 'question' | 'card') => {
    setStats((s) => ({ right: s.right + (correct && conf !== 'guess' ? 1 : 0), total: s.total + 1 }));
    return app.recordAnswer(step.id, kind, correct, conf);
  };

  const isCard = step.type === 'review' && step.kind === 'card';
  const label = step.type === 'new' ? 'New question' : isCard ? 'Review card' : 'Review';

  return (
    <main className="safe-top mx-auto max-w-xl px-4 pb-10">
      <div className="flex items-center gap-3 py-2">
        <button onClick={exit} className="min-h-11 pr-2 font-semibold text-[var(--accent)]">
          Close
        </button>
        <div className="flex-1">
          <ProgressBar value={(i / steps.length) * 100} label="Session progress" />
        </div>
        <span className="t-foot">
          {i + 1}/{steps.length}
        </span>
      </div>
      <p className="t-caps mt-2 mb-3">{label}</p>
      {isCard ? (
        (() => {
          const c = getCard(step.id);
          if (!c) return <Button onClick={next}>Skip</Button>;
          return (
            <CardView
              key={step.id}
              card={c}
              onRated={async (correct, conf) => {
                await record(correct, conf, 'card');
                next();
              }}
            />
          );
        })()
      ) : (
        (() => {
          const q = getQuestion(step.id);
          if (!q) return <Button onClick={next}>Skip</Button>;
          const attempt = app.items.get(q.id)?.attempts.length ?? 0;
          return <QuestionView key={step.id} q={q} attempt={attempt} onAnswered={(c, conf) => record(c, conf, 'question')} onNext={next} />;
        })()
      )}
    </main>
  );
}
