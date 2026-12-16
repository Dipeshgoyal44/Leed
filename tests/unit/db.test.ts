import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getSettings, saveSettings, putItem, allItems, putLesson, allLessons, putMock, getMock, markDay, allDays,
  exportBackup, importBackup, validateBackup, resetDbConnection, DB_NAME, DEFAULT_SETTINGS, type MockState,
} from '@/lib/db';
import { newItemState, review } from '@/lib/srs';

beforeEach(async () => {
  resetDbConnection();
  await new Promise<void>((res) => { const r = indexedDB.deleteDatabase(DB_NAME); r.onsuccess = () => res(); r.onerror = () => res(); });
});

const mock: MockState = {
  id: 'm1', exam: 'ga', kind: 'full', seed: 3, questionIds: ['a', 'b'], answers: { a: 1 }, flags: ['b'], current: 1,
  limitMs: 7_200_000, usedMs: 61_000, startedAt: '2026-12-16T10:00:00Z', finishedAt: null, percent: null,
};

describe('settings', () => {
  it('starts with defaults and saves changes', async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
    await saveSettings({ dailyMinutes: 30, theme: 'dark' });
    resetDbConnection();
    const s = await getSettings();
    expect(s.dailyMinutes).toBe(30);
    expect(s.theme).toBe('dark');
    expect(s.exam).toBe('ga');
  });
  it('fills in settings that older saves did not have', async () => {
    await saveSettings({ dailyMinutes: 10 });
    // simulate an older save missing a field
    const { openDb } = await import('@/lib/db');
    const db = await openDb();
    await new Promise<void>((res) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put({ dailyMinutes: 10 }, 'settings'); t.oncomplete = () => res(); });
    const s = await getSettings();
    expect(s.dailyMinutes).toBe(10);
    expect(s.textSize).toBe('standard');
  });
});

describe('progress survives a reconnect (as after an app update)', () => {
  it('keeps items, lessons, mocks and days', async () => {
    await putItem(review(newItemState('q1', 'question'), false, 'sure', '2026-12-16'));
    await putLesson({ id: 'L1', screen: 3, completedAt: null });
    await putMock(mock);
    await markDay('2026-12-16');
    resetDbConnection();
    expect((await allItems())[0].id).toBe('q1');
    expect((await allLessons())[0].screen).toBe(3);
    expect((await getMock('m1'))!.usedMs).toBe(61_000);
    expect(await allDays()).toEqual(['2026-12-16']);
  });
});

describe('backup', () => {
  it('round-trips everything through export and import', async () => {
    await saveSettings({ dailyMinutes: 45 });
    await putItem(review(newItemState('q1', 'question'), true, 'guess', '2026-12-16'));
    await putLesson({ id: 'L2', screen: 5, completedAt: '2026-12-16T09:00:00Z' });
    await putMock(mock);
    await markDay('2026-12-15');
    const b = JSON.parse(JSON.stringify(await exportBackup()));

    // wipe
    resetDbConnection();
    await new Promise<void>((res) => { const r = indexedDB.deleteDatabase(DB_NAME); r.onsuccess = () => res(); });
    expect(await allItems()).toEqual([]);

    await importBackup(b);
    expect((await getSettings()).dailyMinutes).toBe(45);
    expect((await allItems())[0].luckyGuess).toBe(true);
    expect((await allLessons())[0].completedAt).toBe('2026-12-16T09:00:00Z');
    expect((await getMock('m1'))!.flags).toEqual(['b']);
    expect(await allDays()).toEqual(['2026-12-15']);
  });

  it('rejects files that are not backups, without touching data', async () => {
    await putItem(newItemState('keep', 'card'));
    await expect(importBackup({ hello: 1 })).rejects.toThrow(/not a LEED Sprout backup/);
    await expect(importBackup({ app: 'leed-sprout', format: 99 })).rejects.toThrow(/newer version/);
    expect((await allItems()).map((i) => i.id)).toEqual(['keep']);
  });

  it('validates the lists', () => {
    expect(() => validateBackup({ app: 'leed-sprout', format: 1, settings: {}, items: [], lessons: [], mocks: [] })).toThrow(/days/);
  });
});
