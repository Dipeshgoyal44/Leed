export function InstallSteps() {
  const steps = [
    { t: 'Open this page in Safari', d: 'Other browsers on iPhone may not offer this option.' },
    { t: 'Tap the Share button', d: 'The square with an arrow pointing up, at the bottom of the screen (or top right on iPad).' },
    { t: 'Choose “Add to Home Screen”', d: 'Scroll down the list if you don’t see it straight away.' },
    { t: 'Tap “Add”', d: 'LEED Sprout now opens like an app, full screen, and works offline.' },
  ];
  return (
    <ol className="space-y-4">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-bold text-[var(--on-accent)]">
            {i + 1}
          </span>
          <div>
            <p className="t-headline">{s.t}</p>
            <p className="text-[var(--ink-2)]">{s.d}</p>
          </div>
        </li>
      ))}
      <li className="rounded-2xl bg-[var(--accent-soft)] p-3">
        Your progress is saved on this phone. Use <strong>Settings → Back up progress</strong> now and then, because iPhone can clear website data.
      </li>
    </ol>
  );
}
