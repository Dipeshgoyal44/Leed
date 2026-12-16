'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as db from '@/lib/db';
import { newItemState, review, localDate, type Confidence, type ItemState } from '@/lib/srs';

interface AppState {
  ready: boolean;
  /** Set if IndexedDB couldn't be opened (e.g. private browsing) */
  storageError: string | null;
  settings: db.Settings;
  items: Map<string, ItemState>;
  lessons: Map<string, db.LessonProgress>;
  days: string[];
  today: string;
  updateSettings: (patch: Partial<db.Settings>) => Promise<void>;
  recordAnswer: (id: string, kind: 'question' | 'card', correct: boolean, confidence: Confidence) => Promise<ItemState>;
  saveLessonProgress: (id: string, screen: number, completed?: boolean) => Promise<void>;
  reload: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

/**
 * Every read-then-write on saved progress goes through this queue, one at a time,
 * so two quick saves (say "on screen 5" then "lesson complete") can't overwrite each other.
 */
let writeQueue: Promise<unknown> = Promise.resolve();
function serial<T>(job: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(job, job);
  writeQueue = run.catch(() => undefined);
  return run;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}

/** Applied before React renders (see layout) and whenever settings change. */
export function applyDisplaySettings(s: Pick<db.Settings, 'theme' | 'textSize'>) {
  const el = document.documentElement;
  if (s.theme === 'system') el.removeAttribute('data-theme');
  else el.setAttribute('data-theme', s.theme);
  el.setAttribute('data-text', s.textSize);
  try {
    localStorage.setItem('ls-display', JSON.stringify({ theme: s.theme, textSize: s.textSize }));
  } catch {
    /* ignore */
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [settings, setSettings] = useState<db.Settings>(db.DEFAULT_SETTINGS);
  const [items, setItems] = useState<Map<string, ItemState>>(new Map());
  const [lessons, setLessons] = useState<Map<string, db.LessonProgress>>(new Map());
  const [days, setDays] = useState<string[]>([]);
  const [today, setToday] = useState(localDate());

  const reload = useCallback(async () => {
    try {
      const [s, it, ls, ds] = await Promise.all([db.getSettings(), db.allItems(), db.allLessons(), db.allDays()]);
      setSettings(s);
      applyDisplaySettings(s);
      setItems(new Map(it.map((i) => [i.id, i])));
      setLessons(new Map(ls.map((l) => [l.id, l])));
      setDays(ds);
      setStorageError(null);
    } catch (e) {
      setStorageError(e instanceof Error ? e.message : String(e));
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    reload();
    db.requestPersistence();
    // Keep "today" right if the app stays open past midnight.
    const t = setInterval(() => setToday(localDate()), 60_000);
    return () => clearInterval(t);
  }, [reload]);

  const updateSettings = useCallback(async (patch: Partial<db.Settings>) => {
    const next = await serial(() => db.saveSettings(patch));
    setSettings(next);
    applyDisplaySettings(next);
  }, []);

  const recordAnswer = useCallback(
    async (id: string, kind: 'question' | 'card', correct: boolean, confidence: Confidence) => {
      const d = localDate();
      const next = await serial(async () => {
        const prev = (await db.getItem(id)) ?? newItemState(id, kind);
        const n = review(prev, correct, confidence, d);
        await db.putItem(n);
        await db.markDay(d);
        return n;
      });
      setItems((m) => new Map(m).set(id, next));
      setDays((ds) => (ds.includes(d) ? ds : [...ds, d]));
      return next;
    },
    [],
  );

  const saveLessonProgress = useCallback(async (id: string, screen: number, completed = false) => {
    const next = await serial(async () => {
      const prev = await db.getLesson(id);
      const n: db.LessonProgress = {
        id,
        screen: Math.max(prev?.screen ?? 0, screen),
        completedAt: prev?.completedAt ?? (completed ? new Date().toISOString() : null),
      };
      await db.putLesson(n);
      if (completed) await db.markDay(localDate());
      return n;
    });
    setLessons((m) => new Map(m).set(id, next));
    if (completed) setDays((ds) => (ds.includes(localDate()) ? ds : [...ds, localDate()]));
  }, []);

  const value = useMemo(
    () => ({ ready, storageError, settings, items, lessons, days, today, updateSettings, recordAnswer, saveLessonProgress, reload }),
    [ready, storageError, settings, items, lessons, days, today, updateSettings, recordAnswer, saveLessonProgress, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
