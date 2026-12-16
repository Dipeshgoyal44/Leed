'use client';
import { useRouter } from 'next/navigation';
import { useQuery } from '@/lib/useQuery';
import { getLesson } from '@/lib/content';
import { LessonPlayer } from '@/components/LessonPlayer';
import { useApp } from '@/components/AppState';
import { Page } from '@/components/ui';

export default function LessonPage() {
  const q = useQuery();
  const router = useRouter();
  const { ready } = useApp();
  if (!q || !ready) return null;
  const lesson = getLesson(q.get('id') ?? '');
  if (!lesson) return <Page title="Lesson not found" back={{ href: '/learn/', label: 'Learn' }}>This lesson doesn’t exist.</Page>;
  return <LessonPlayer lesson={lesson} onFinish={() => router.push('/learn/')} onExit={() => router.push('/learn/')} />;
}
