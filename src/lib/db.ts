// Progress storage in IndexedDB.
//
// Safety rules (updates must never wipe progress):
// - DB_VERSION only ever goes up. Each upgrade step only ADDS stores or fields; nothing is deleted.
// - Content ids never change, so saved progress always lines up with new content.
// - Export/import gives a JSON backup, because Safari can clear site storage.

import type { ItemState } from './srs';
import type { ExamId } from './types';

export const DB_NAME = 'leed-sprout';
export const DB_VERSION = 1;
export const BACKUP_FORMAT = 1;

export type ThemeSetting = 'system' | 'light' | 'dark';
export type TextSize = 'standard' | 'large' | 'larger';

export interface Settings {
  dailyMinutes: number;
  textSize: TextSize;
  theme: ThemeSetting;
  exam: ExamId;
  examDate: string | null;
  installGuideSeen: boolean;
  lastBackupAt: string | null;
  backupReminderDismissedAt: string | null;
}

export const DEFAULT_SETTINGS: Settings = {
  dailyMinutes: 15,
  textSize: 'standard',
  theme: 'system',
  exam: 'ga',
  examDate: null,
  installGuideSeen: false,
  lastBackupAt: null,
  backupReminderDismissedAt: null,
};

export const MINUTE_CHOICES = [5, 10, 15, 20, 30, 45] as const;

export interface LessonProgress {
  id: string;
  /** furthest screen reached (0-based) */
  screen: number;
  completedAt: string | null;
}

export interface MockState {
  id: string;
  exam: ExamId;
  kind: 'short' | 'full';
  seed: number;
  questionIds: string[];
  answers: Record<string, number>;
  flags: string[];
  current: number;
  /** Total allowed time in ms */
  limitMs: number;
  /** Time already used in ms, saved continuously so a locked phone doesn't lose it */
  usedMs: number;
  startedAt: string;
  finishedAt: string | null;
  percent: number | null;
}

export interface Backup {
  app: 'leed-sprout';
  format: number;
  exportedAt: string;
  settings: Settings;
  items: ItemState[];
  lessons: LessonProgress[];
  mocks: MockState[];
  days: string[];
}

type StoreName = 'kv' | 'items' | 'lessons' | 'mocks' | 'days';

let dbPromise: Promise<IDBDatabase> | null = null;

/** Upgrade steps. Add a new `if (old < N)` block for each new version; never remove stores. */
function upgrade(db: IDBDatabase, oldVersion: number) {
  if (oldVersion < 1) {
    db.createObjectStore('kv');
    db.createObjectStore('items', { keyPath: 'id' });
    db.createObjectStore('lessons', { keyPath: 'id' });
    db.createObjectStore('mocks', { keyPath: 'id' });
    db.createObjectStore('days');
  }
}

export function openDb(factory: IDBFactory = indexedDB): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = factory.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => upgrade(req.result, (e as IDBVersionChangeEvent).oldVersion);
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

/** For tests: forget the cached connection. */
export function resetDbConnection() {
  dbPromise = null;
}

function tx<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        const r = fn(s);
        let result: T;
        if (r) r.onsuccess = () => (result = r.result);
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }),
  );
}

export async function getSettings(): Promise<Settings> {
  const s = await tx<Partial<Settings> | undefined>('kv', 'readonly', (st) => st.get('settings'));
  // Merge with defaults so settings added in later versions get sensible values.
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await tx('kv', 'readwrite', (st) => st.put(next, 'settings'));
  return next;
}

export const getItem = (id: string) => tx<ItemState | undefined>('items', 'readonly', (s) => s.get(id));
export const putItem = (item: ItemState) => tx('items', 'readwrite', (s) => s.put(item));
export const allItems = () => tx<ItemState[]>('items', 'readonly', (s) => s.getAll());

export const getLesson = (id: string) => tx<LessonProgress | undefined>('lessons', 'readonly', (s) => s.get(id));
export const putLesson = (l: LessonProgress) => tx('lessons', 'readwrite', (s) => s.put(l));
export const allLessons = () => tx<LessonProgress[]>('lessons', 'readonly', (s) => s.getAll());

export const getMock = (id: string) => tx<MockState | undefined>('mocks', 'readonly', (s) => s.get(id));
export const putMock = (m: MockState) => tx('mocks', 'readwrite', (s) => s.put(m));
export const deleteMock = (id: string) => tx('mocks', 'readwrite', (s) => s.delete(id));
export const allMocks = () => tx<MockState[]>('mocks', 'readonly', (s) => s.getAll());

export const markDay = (date: string) => tx('days', 'readwrite', (s) => s.put(true, date));
export const allDays = () => tx<IDBValidKey[]>('days', 'readonly', (s) => s.getAllKeys()).then((k) => k.map(String));

export async function exportBackup(now = new Date()): Promise<Backup> {
  const [settings, items, lessons, mocks, days] = await Promise.all([getSettings(), allItems(), allLessons(), allMocks(), allDays()]);
  return { app: 'leed-sprout', format: BACKUP_FORMAT, exportedAt: now.toISOString(), settings, items, lessons, mocks, days };
}

export class BackupError extends Error {}

/** Check a parsed backup before touching any stored data. */
export function validateBackup(data: unknown): Backup {
  const b = data as Partial<Backup> | null;
  if (!b || typeof b !== 'object' || b.app !== 'leed-sprout') throw new BackupError('This file is not a LEED Sprout backup.');
  if (typeof b.format !== 'number' || b.format > BACKUP_FORMAT)
    throw new BackupError('This backup comes from a newer version of the app. Update the app, then try again.');
  for (const k of ['items', 'lessons', 'mocks', 'days'] as const) {
    if (!Array.isArray(b[k])) throw new BackupError(`The backup is missing its ${k} list.`);
  }
  if (!b.settings || typeof b.settings !== 'object') throw new BackupError('The backup is missing its settings.');
  if (b.items!.some((i) => !i || typeof i.id !== 'string' || !Array.isArray(i.attempts)))
    throw new BackupError('Some saved answers in the backup are damaged.');
  return b as Backup;
}

/** Replace all progress with the backup, in one transaction: either all of it lands or none of it does. */
export async function importBackup(data: unknown): Promise<void> {
  const b = validateBackup(data);
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const t = db.transaction(['kv', 'items', 'lessons', 'mocks', 'days'], 'readwrite');
    const stores = ['items', 'lessons', 'mocks', 'days'] as const;
    for (const s of stores) t.objectStore(s).clear();
    t.objectStore('kv').put({ ...DEFAULT_SETTINGS, ...b.settings }, 'settings');
    for (const i of b.items) t.objectStore('items').put(i);
    for (const l of b.lessons) t.objectStore('lessons').put(l);
    for (const m of b.mocks) t.objectStore('mocks').put(m);
    for (const d of b.days) t.objectStore('days').put(true, d);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error ?? new BackupError('Import was cancelled.'));
  });
}

/** Ask the browser to keep our storage (helps on iOS when installed to the home screen). */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    /* not supported */
  }
  return false;
}
