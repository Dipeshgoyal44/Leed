'use client';
import React from 'react';

/**
 * The sprout grows with real progress through the whole exam (not just one domain):
 * 0 seed · 1 shoot · 2 two leaves · 3 young plant · 4 sapling · 5 tree.
 */
export const SPROUT_STAGES = ['Seed', 'First shoot', 'Two leaves', 'Young plant', 'Sapling', 'Tree'] as const;

export function stageFor(percent: number, started: boolean): number {
  if (!started) return 0;
  if (percent < 10) return 1;
  if (percent < 30) return 2;
  if (percent < 55) return 3;
  if (percent < 80) return 4;
  return 5;
}

const leaf = (x: number, y: number, len: number, angle: number, fill: string, key?: string | number) => (
  <path
    key={key}
    d={`M0 0 C ${len * 0.3} ${-len * 0.42} ${len * 0.75} ${-len * 0.42} ${len} 0 C ${len * 0.75} ${len * 0.42} ${len * 0.3} ${len * 0.42} 0 0 Z`}
    transform={`translate(${x} ${y}) rotate(${angle})`}
    fill={fill}
  />
);

export function Sprout({ stage, size = 120, animate = true, label }: { stage: number; size?: number; animate?: boolean; label?: string }) {
  const s = Math.max(0, Math.min(5, stage));
  const leafA = 'var(--sprout-leaf)';
  const leafB = 'var(--sprout-leaf-2)';
  const stem = 'var(--sprout-stem)';
  const stemTop = [92, 74, 62, 48, 34, 30][s];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label ?? `Your sprout: ${SPROUT_STAGES[s].toLowerCase()}`} className={animate ? 'sprout-grow' : undefined}>
      {/* soft sun */}
      <circle cx="92" cy="26" r="13" fill="var(--sprout-sun)" opacity="0.9" />
      {/* ground */}
      <ellipse cx="60" cy="100" rx="44" ry="9" fill="var(--sprout-soil)" />
      {s === 0 ? <ellipse cx="60" cy="95" rx="7" ry="5" fill="var(--sprout-seed)" /> : null}
      {s >= 1 ? <path d={`M60 97 C 60 ${stemTop + 20} 59 ${stemTop + 8} 60 ${stemTop}`} stroke={stem} strokeWidth={s >= 4 ? 6 : 4} strokeLinecap="round" fill="none" /> : null}
      {s === 1 ? leaf(60, stemTop, 16, -40, leafA) : null}
      {s >= 2 && s <= 3 ? (
        <g>
          {leaf(60, stemTop + 2, s === 2 ? 22 : 26, -30, leafA)}
          {leaf(60, stemTop + 2, s === 2 ? 22 : 26, -150, leafB)}
          {s === 3 ? (
            <>
              {leaf(60, stemTop + 22, 22, -15, leafB)}
              {leaf(60, stemTop + 26, 20, -165, leafA)}
              {leaf(60, stemTop, 14, -90, leafA)}
            </>
          ) : null}
        </g>
      ) : null}
      {s >= 4 ? (
        <g>
          {s === 5 ? (
            <>
              <circle cx="60" cy="38" r="30" fill={leafB} />
              <circle cx="40" cy="48" r="20" fill={leafA} />
              <circle cx="80" cy="48" r="20" fill={leafA} />
              <circle cx="60" cy="26" r="20" fill={leafA} />
              <circle cx="50" cy="40" r="4" fill="var(--sprout-sun)" opacity="0.8" />
              <circle cx="72" cy="30" r="3.5" fill="var(--sprout-sun)" opacity="0.8" />
            </>
          ) : (
            <>
              {[0, 1, 2, 3].map((i) => leaf(60, stemTop + 10 + i * 13, 24 - i * 2, i % 2 ? -160 : -20, i % 2 ? leafB : leafA, i))}
              {leaf(60, stemTop, 18, -90, leafA)}
              {leaf(60, stemTop + 4, 20, -55, leafB)}
              {leaf(60, stemTop + 4, 20, -125, leafA)}
            </>
          )}
        </g>
      ) : null}
    </svg>
  );
}

/** A row of the last 7 days, filled where she studied. Gentle: no red, no "streak broken". */
export function WeekDots({ days, today }: { days: string[]; today: string }) {
  const set = new Set(days);
  const list = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.parse(today + 'T12:00:00'));
    d.setDate(d.getDate() - (6 - i));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { iso, letter: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), done: set.has(iso), isToday: i === 6 };
  });
  const n = list.filter((x) => x.done).length;
  return (
    <div>
      <div className="flex justify-between" role="img" aria-label={`Studied on ${n} of the last 7 days`}>
        {list.map((d) => (
          <div key={d.iso} className="flex flex-col items-center gap-1">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${d.done ? 'bg-[var(--accent)] text-[var(--on-accent)]' : d.isToday ? 'border-2 border-dashed border-[var(--accent)] text-[var(--accent)]' : 'bg-[var(--surface-2)] text-[var(--ink-2)]'}`}>
              {d.done ? '✓' : ''}
            </span>
            <span className={`text-xs ${d.isToday ? 'font-bold text-[var(--ink)]' : 'text-[var(--ink-2)]'}`}>{d.letter}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
