'use client';
import Link from 'next/link';
import { useApp } from '@/components/AppState';
import { Page, SettingsLink, Button, Card, Notice } from '@/components/ui';
import { todaysPlan, nextLesson, examProgress } from '@/lib/selectors';
import { daysStudiedInLastWeek } from '@/lib/stats';
import { EXAM_NAMES, domainInfo } from '@/lib/domains';
import { lessonsFor } from '@/lib/content';
import { addDays } from '@/lib/srs';
import { Sprout, WeekDots, stageFor, SPROUT_STAGES } from '@/components/Sprout';
import { DomainIcon } from '@/components/DomainIcon';
import { Diagram } from '@/components/diagrams';
import { useStorageStatus } from '@/lib/storageStatus';
import { CountdownPlan } from '@/components/CountdownPlan';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Today() {
  const { ready, storageError, settings, items, lessons, days, today } = useApp();
  const storage = useStorageStatus();
  if (!ready) return <Page title="Today">{null}</Page>;

  const exam = settings.exam;
  const hasContent = lessonsFor(exam).length > 0;
  const { plan, lesson } = todaysPlan(exam, settings.dailyMinutes, items, lessons, today);
  const upNext = lesson ?? nextLesson(exam, lessons);
  const week = daysStudiedInLastWeek(days, today);
  const daysToExam = settings.examDate ? Math.round((Date.parse(settings.examDate) - Date.parse(today)) / 86_400_000) : null;
  const hasProgress = items.size > 0 || lessons.size > 0;
  const backupDue = hasProgress && (!settings.lastBackupAt || settings.lastBackupAt.slice(0, 10) < addDays(today, -14)) && (!settings.backupReminderDismissedAt || settings.backupReminderDismissedAt.slice(0, 10) < addDays(today, -14));
  const studiedToday = days.includes(today);
  const prog = examProgress(exam, items, lessons);
  const stage = stageFor(prog.percent, prog.started);
  const preview = upNext?.screens.find((s) => s.diagram)?.diagram;
  const upDomain = upNext ? domainInfo(upNext.domain, exam) : null;

  return (
    <Page title="Today" action={<SettingsLink />}>
      {storageError ? (
        <Notice>
          <strong>Progress can’t be saved in this browser mode.</strong> If you’re in Private Browsing, switch to a normal Safari tab or open the app from your Home Screen.
        </Notice>
      ) : null}
      {!storageError && storage && !storage.standalone && hasProgress ? (
        <Notice>
          <strong>You’re in a browser tab.</strong> Open LEED Sprout from your Home Screen so your progress stays in one safe place.{' '}
          <Link href="/settings/#backup" className="font-semibold underline">
            Why?
          </Link>
        </Notice>
      ) : null}

      {/* Hero: the sprout grows with progress through the whole exam */}
      <div className="hero lift mb-5 flex items-center gap-3 rounded-[24px] p-4">
        <Sprout stage={stage} size={108} />
        <div className="min-w-0 flex-1">
          <p className="t-headline">{greeting()}</p>
          <p className="t-foot mt-0.5">{EXAM_NAMES[exam]}</p>
          <p className="mt-2 text-[0.94rem] leading-snug">
            <strong>{SPROUT_STAGES[stage]}</strong> · {prog.percent}% of the exam learned
          </p>
          {daysToExam !== null ? (
            <p className="t-foot mt-1">{daysToExam > 0 ? `${daysToExam} days to your exam` : daysToExam === 0 ? 'Exam day. You’ve got this.' : 'Exam date passed'}</p>
          ) : null}
        </div>
      </div>

      {!hasContent ? (
        <Notice tone="info">
          <strong>{EXAM_NAMES[exam]} lessons aren’t written yet.</strong> They’ll arrive in a later update. Your Green Associate progress is kept, and its reviews still appear here.
        </Notice>
      ) : null}

      {daysToExam !== null && daysToExam <= 3 ? <CountdownPlan /> : null}

      <Card className="mb-5">
        <div className="flex items-baseline justify-between">
          <p className="t-caps">Today’s session</p>
          <Link href="/settings/#minutes" className="t-foot font-semibold text-[var(--accent)]">
            about {settings.dailyMinutes} min ›
          </Link>
        </div>
        {plan.steps.length ? (
          <div className="my-3 grid grid-cols-3 gap-2 text-center">
            {[
              { n: plan.reviewCount, l: plan.reviewCount === 1 ? 'review' : 'reviews' },
              { n: plan.includesLesson ? 1 : 0, l: 'lesson' },
              { n: plan.newCount, l: 'new questions' },
            ].map((x) => (
              <div key={x.l} className="rounded-2xl bg-[var(--surface-2)] px-1 py-2.5">
                <p className="text-2xl font-bold leading-none">{x.n}</p>
                <p className="t-foot mt-1">{x.l}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="my-3">{hasContent ? 'Nothing due right now. Well done. Practise or browse the cards if you’d like.' : 'Nothing due right now.'}</p>
        )}
        {plan.reviewsLeftOver > 0 ? <p className="t-foot mb-3">{plan.reviewsLeftOver} more reviews are waiting. They’ll fit into the next few days; no need to rush.</p> : null}
        {plan.steps.length ? <Button href="/session/">{studiedToday ? 'Start another session' : 'Start today’s session'}</Button> : <Button href="/practice/" kind="secondary">Go to Practice</Button>}
      </Card>

      {upNext && upDomain ? (
        <Link href={`/lesson/?id=${upNext.id}`} className="lift mb-5 block overflow-hidden rounded-[20px] bg-[var(--surface)] active:opacity-80">
          {preview ? (
            <div className="pointer-events-none max-h-44 overflow-hidden border-b border-[var(--hairline)]/50 bg-[var(--surface-2)] px-6 pt-2" aria-hidden>
              <Diagram d={preview} plain />
            </div>
          ) : null}
          <div className="flex items-center gap-3 p-4">
            <DomainIcon domain={upNext.domain} size={40} />
            <div className="min-w-0 flex-1">
              <p className="t-caps" style={{ color: `var(${upDomain.colorVar})` }}>Up next · {upDomain.name}</p>
              <p className="t-headline leading-snug">{upNext.title}</p>
              <p className="t-foot">{upNext.minutes} min · {upNext.subtitle}</p>
            </div>
            <span aria-hidden className="text-xl text-[var(--ink-2)]">›</span>
          </div>
        </Link>
      ) : null}

      {daysToExam !== null && daysToExam > 3 ? <CountdownPlan /> : null}

      <Card className="mb-5">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="t-caps">This week</p>
          <p className="t-foot">{week ? `${week} of 7 days` : 'A few minutes is enough'}</p>
        </div>
        <WeekDots days={days} today={today} />
        {daysToExam === null ? (
          <Link href="/settings/#exam-date" className="mt-3 block min-h-11 py-2 text-center font-semibold text-[var(--accent)]">
            Add an exam date (optional)
          </Link>
        ) : null}
      </Card>

      {backupDue ? (
        <Notice>
          <p>
            <strong>Back up your progress.</strong> iPhone can clear website data. A backup takes a few seconds.
          </p>
          <div className="mt-3">
            <Button href="/settings/#backup" kind="secondary">
              Back up now
            </Button>
          </div>
        </Notice>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        {[
          { href: '/mock/', label: 'Mock exams', icon: 'clock' },
          { href: '/numbers/', label: 'Numbers to know', icon: 'percent' },
          { href: '/exam-day/', label: 'Exam day', icon: 'calendar' },
          { href: '/glossary/', label: 'Glossary', icon: 'doc' },
        ].map((t) => (
          <Link key={t.href} href={t.href} className="lift flex min-h-24 flex-col items-center justify-center gap-2 rounded-[20px] bg-[var(--surface)] p-3 text-center active:opacity-80">
            <DomainIcon icon={t.icon} size={34} />
            <span className="text-[0.88rem] font-semibold leading-tight">{t.label}</span>
          </Link>
        ))}
      </div>
    </Page>
  );
}
