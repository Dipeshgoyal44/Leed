'use client';
import Link from 'next/link';
import { useApp } from '@/components/AppState';
import { Page, SettingsLink, Button, Card, Notice, Section, Row } from '@/components/ui';
import { todaysPlan } from '@/lib/selectors';
import { daysStudiedInLastWeek } from '@/lib/stats';
import { EXAM_NAMES } from '@/lib/domains';
import { lessonsFor } from '@/lib/content';
import { addDays } from '@/lib/srs';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Today() {
  const { ready, storageError, settings, items, lessons, days, today } = useApp();
  if (!ready) return <Page title="Today">{null}</Page>;

  const exam = settings.exam;
  const hasContent = lessonsFor(exam).length > 0;
  const { plan, lesson } = todaysPlan(exam, settings.dailyMinutes, items, lessons, today);
  const week = daysStudiedInLastWeek(days, today);
  const daysToExam = settings.examDate ? Math.round((Date.parse(settings.examDate) - Date.parse(today)) / 86_400_000) : null;
  const hasProgress = items.size > 0 || lessons.size > 0;
  const backupDue = hasProgress && (!settings.lastBackupAt || settings.lastBackupAt.slice(0, 10) < addDays(today, -14)) && (!settings.backupReminderDismissedAt || settings.backupReminderDismissedAt.slice(0, 10) < addDays(today, -14));
  const studiedToday = days.includes(today);

  return (
    <Page title="Today" action={<SettingsLink />} subtitle={`${greeting()}. ${EXAM_NAMES[exam]}`}>
      {storageError ? (
        <Notice>
          <strong>Progress can’t be saved in this browser mode.</strong> If you’re in Private Browsing, switch to a normal Safari tab or open the app from your Home Screen.
        </Notice>
      ) : null}

      {!hasContent ? (
        <Notice tone="info">
          <strong>{EXAM_NAMES[exam]} lessons aren’t written yet.</strong> They’ll arrive in a later update. Your Green Associate progress is kept, and its reviews still appear here.
        </Notice>
      ) : null}

      <Card className="mb-6">
        <p className="t-caps">Today’s session · about {settings.dailyMinutes} min</p>
        {plan.steps.length ? (
          <ul className="my-3 space-y-1.5">
            {plan.reviewCount ? (
              <li>
                <span aria-hidden>🔁 </span>
                {plan.reviewCount} review{plan.reviewCount === 1 ? '' : 's'}
              </li>
            ) : null}
            {plan.includesLesson && lesson ? (
              <li>
                <span aria-hidden>📘 </span>Lesson: {lesson.title}
              </li>
            ) : null}
            {plan.newCount ? (
              <li>
                <span aria-hidden>✳️ </span>
                {plan.newCount} new question{plan.newCount === 1 ? '' : 's'}
              </li>
            ) : null}
          </ul>
        ) : (
          <p className="my-3">{hasContent ? 'Nothing due right now. Well done. Practise or browse the cards if you’d like.' : 'Nothing due right now.'}</p>
        )}
        {plan.reviewsLeftOver > 0 ? <p className="t-foot mb-3">{plan.reviewsLeftOver} more reviews are waiting. They’ll fit into the next few days; no need to rush.</p> : null}
        {plan.steps.length ? <Button href="/session/">{studiedToday ? 'Start another session' : 'Start today’s session'}</Button> : <Button href="/practice/" kind="secondary">Go to Practice</Button>}
        <Link href="/settings/#minutes" className="mt-2 block min-h-11 py-2 text-center font-semibold text-[var(--accent)]">
          Change daily minutes
        </Link>
      </Card>

      <Section title="This week">
        <Row chevron={false} detail={`${week} of 7 days`}>
          Days studied
        </Row>
        {daysToExam !== null ? (
          <Row chevron={false} detail={daysToExam >= 0 ? `${daysToExam} days` : 'passed'}>
            Exam date
          </Row>
        ) : (
          <Row href="/settings/#exam-date">Add an exam date (optional)</Row>
        )}
      </Section>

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

      <Section title="Quick links">
        <Row href="/mock/">Mock exams</Row>
        <Row href="/glossary/">Glossary</Row>
        <Row href="/exam-info/">About the exam</Row>
      </Section>
    </Page>
  );
}
