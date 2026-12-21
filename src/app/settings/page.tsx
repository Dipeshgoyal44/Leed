'use client';
import { useRef, useState } from 'react';
import { useApp } from '@/components/AppState';
import { Page, Section, Row, Button, Sheet, Toast, useToast } from '@/components/ui';
import { InstallSteps } from '@/components/InstallSteps';
import * as db from '@/lib/db';
import { EXAM_NAMES } from '@/lib/domains';
import type { ExamId } from '@/lib/types';
import { useStorageStatus } from '@/lib/storageStatus';

function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2 px-4 py-3">
      {options.map((o) => (
        <button
          key={String(o.v)}
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={`min-h-11 min-w-14 rounded-xl px-3 font-semibold ${value === o.v ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--surface-2)]'}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export default function Settings() {
  const { ready, settings, updateSettings, reload } = useApp();
  const [msg, toast] = useToast();
  const [install, setInstall] = useState(false);
  const [pendingImport, setPendingImport] = useState<db.Backup | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const storage = useStorageStatus();
  if (!ready) return <Page title="Settings">{null}</Page>;

  const exportNow = async () => {
    const b = await db.exportBackup();
    const blob = new Blob([JSON.stringify(b, null, 1)], { type: 'application/json' });
    const name = `leed-sprout-backup-${b.exportedAt.slice(0, 10)}.json`;
    const file = new File([blob], name, { type: 'application/json' });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    try {
      if (nav.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'LEED Sprout backup' });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
      await updateSettings({ lastBackupAt: new Date().toISOString() });
      toast('Backup saved. Keep it in Files or iCloud Drive.');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast('Backup didn’t complete. Please try again.');
    }
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      setPendingImport(db.validateBackup(JSON.parse(await f.text())));
    } catch (e) {
      toast(e instanceof db.BackupError ? e.message : 'That file couldn’t be read as a backup.');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <Page title="Settings" back={{ href: '/', label: 'Today' }}>
      <div id="minutes" />
      <Section title="Daily study time" footer="Today’s session fits this: due reviews first, then a lesson, then new questions. Change it any time.">
        <Segmented label="Daily minutes" value={settings.dailyMinutes} onChange={(v) => updateSettings({ dailyMinutes: v })} options={db.MINUTE_CHOICES.map((m) => ({ v: m, l: `${m}` }))} />
      </Section>

      <Section title="Exam">
        <Segmented<ExamId>
          label="Exam"
          value={settings.exam}
          onChange={(v) => updateSettings({ exam: v })}
          options={[
            { v: 'ga', l: 'Green Associate' },
            { v: 'ap-bdc', l: 'AP BD+C' },
          ]}
        />
        <div className="px-4 pb-3 t-foot">
          {settings.exam === 'ap-bdc'
            ? 'AP BD+C lessons are planned for after the Green Associate. Your Green Associate progress is kept and its reviews continue.'
            : `Studying for ${EXAM_NAMES.ga}.`}
        </div>
        <div id="exam-date" />
        <label className="flex min-h-14 items-center justify-between gap-3 border-t border-[var(--hairline)]/60 px-4 py-2">
          <span>Exam date (optional)</span>
          <input
            type="date"
            value={settings.examDate ?? ''}
            onChange={(e) => updateSettings({ examDate: e.target.value || null })}
            className="min-h-11 rounded-lg bg-[var(--surface-2)] px-2 text-[var(--ink)]"
          />
        </label>
        <Row href="/exam-info/">About the exam</Row>
      </Section>

      <Section title="Display">
        <p className="px-4 pt-3">Text size</p>
        <Segmented label="Text size" value={settings.textSize} onChange={(v) => updateSettings({ textSize: v })} options={[{ v: 'standard', l: 'Standard' }, { v: 'large', l: 'Large' }, { v: 'larger', l: 'Larger' }]} />
        <p className="border-t border-[var(--hairline)]/60 px-4 pt-3">Appearance</p>
        <Segmented label="Appearance" value={settings.theme} onChange={(v) => updateSettings({ theme: v })} options={[{ v: 'system', l: 'Automatic' }, { v: 'light', l: 'Light' }, { v: 'dark', l: 'Dark' }]} />
      </Section>

      <div id="backup" />
      <Section
        title="Backup"
        footer={settings.lastBackupAt ? `Last backup: ${new Date(settings.lastBackupAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'No backup yet. iPhone can clear website data, so a backup protects your progress.'}
      >
        {storage ? (
          <div data-testid="storage-status" className="border-b border-[var(--hairline)]/60 px-4 py-3">
            {storage.standalone ? (
              <>
                <p className="font-semibold">✓ Saved on this iPhone</p>
                <p className="t-foot mt-1">
                  You’re using the Home Screen app, the safest place for your progress.
                  {storage.persisted ? ' The phone has also agreed to keep it when storage runs low.' : ''} A backup still helps if the phone is lost or reset.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold">⚠ Open from your Home Screen</p>
                <p className="t-foot mt-1">
                  You’re in a browser tab. On iPhone, progress made in a Safari tab is kept apart from the Home Screen app and Safari may clear it if the site isn’t used for a while. Use the Home Screen icon so progress stays in one safe place.
                </p>
              </>
            )}
          </div>
        ) : null}
        <Row onClick={exportNow}>Back up progress</Row>
        <Row onClick={() => fileRef.current?.click()}>Restore from a backup…</Row>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      </Section>

      <Section title="Help">
        <Row onClick={() => setInstall(true)}>Add to Home Screen</Row>
        <Row href="/sources/">About, sources and accuracy</Row>
      </Section>

      <Sheet open={install} onClose={() => setInstall(false)} title="Add to Home Screen">
        <InstallSteps />
      </Sheet>

      <Sheet open={!!pendingImport} onClose={() => setPendingImport(null)} title="Restore this backup?">
        {pendingImport ? (
          <>
            <p>
              From {new Date(pendingImport.exportedAt).toLocaleString('en-GB')}: {pendingImport.items.length} answered items, {pendingImport.lessons.length} lessons, {pendingImport.mocks.length} mocks.
            </p>
            <p className="mt-2 font-semibold">This replaces the progress on this phone.</p>
            <div className="mt-5 space-y-3">
              <Button
                onClick={async () => {
                  try {
                    await db.importBackup(pendingImport);
                    await reload();
                    toast('Backup restored.');
                  } catch (e) {
                    toast((e as Error).message);
                  }
                  setPendingImport(null);
                }}
              >
                Restore
              </Button>
              <Button kind="secondary" onClick={() => setPendingImport(null)}>
                Cancel
              </Button>
            </div>
          </>
        ) : null}
      </Sheet>
      <Toast message={msg} />
    </Page>
  );
}
