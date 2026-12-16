// Shared drawing primitives so every diagram uses the same colours, line weights and icons.
import React from 'react';

export const LINE = 2.5;
export const RADIUS = 10;

export const C = {
  ink: 'var(--ink)',
  muted: 'var(--ink-2)',
  line: 'var(--hairline)',
  surface: 'var(--surface-2)',
  accent: 'var(--accent)',
  accentSoft: 'var(--accent-soft)',
  ok: 'var(--ok)',
  bad: 'var(--bad)',
  onAccent: 'var(--on-accent)',
  decarb: 'var(--i-decarb)',
  qol: 'var(--i-qol)',
  eco: 'var(--i-eco)',
  cat: (code: string) => `var(--c-${code.toLowerCase()})`,
  lvl: (l: 'none' | 'cert' | 'silver' | 'gold' | 'plat') => `var(--lvl-${l})`,
};

export function Svg({ w, h, title, desc, children }: { w: number; h: number; title: string; desc: string; children: React.ReactNode }) {
  const id = React.useId();
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby={`${id}t ${id}d`} className="diagram" style={{ maxWidth: '100%' }}>
      <title id={`${id}t`}>{title}</title>
      <desc id={`${id}d`}>{desc}</desc>
      <defs>
        <marker id={`${id}a`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10z" fill={C.muted} />
        </marker>
      </defs>
      <ArrowCtx.Provider value={`url(#${id}a)`}>{children}</ArrowCtx.Provider>
    </svg>
  );
}

const ArrowCtx = React.createContext('');

export function Arrow({ d, x1, y1, x2, y2, color = C.muted, dashed }: { d?: string; x1?: number; y1?: number; x2?: number; y2?: number; color?: string; dashed?: boolean }) {
  const marker = React.useContext(ArrowCtx);
  const path = d ?? `M${x1} ${y1} L${x2} ${y2}`;
  return <path d={path} fill="none" stroke={color} strokeWidth={LINE} markerEnd={marker} strokeDasharray={dashed ? '5 5' : undefined} strokeLinecap="round" />;
}

type Anchor = 'start' | 'middle' | 'end';
export function T({
  x, y, children, size = 13, weight = 400, anchor = 'start', color = C.ink, italic,
}: { x: number; y: number; children: React.ReactNode; size?: number; weight?: number; anchor?: Anchor; color?: string; italic?: boolean }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} fill={color} fontStyle={italic ? 'italic' : undefined}>
      {children}
    </text>
  );
}

/** Multi-line centred text. */
export function Lines({ x, y, lines, size = 13, gap = 17, weight = 400, anchor = 'middle', color = C.ink }: { x: number; y: number; lines: string[]; size?: number; gap?: number; weight?: number; anchor?: Anchor; color?: string }) {
  return (
    <>
      {lines.map((l, i) => (
        <T key={i} x={x} y={y + i * gap} size={size} weight={i === 0 ? weight : 400} anchor={anchor} color={color}>
          {l}
        </T>
      ))}
    </>
  );
}

export function Box({
  x, y, w, h, stroke = C.accent, fill = 'none', r = RADIUS, dashed, width = LINE,
}: { x: number; y: number; w: number; h: number; stroke?: string; fill?: string; r?: number; dashed?: boolean; width?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={width} strokeDasharray={dashed ? '6 5' : undefined} />;
}

/** Round letter badge used for "which part of this diagram…" questions. */
export function Badge({ x, y, label, color = C.ink }: { x: number; y: number; label: string; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={color} />
      <T x={x} y={y + 4.5} size={13} weight={700} anchor="middle" color="var(--surface)">
        {label}
      </T>
    </g>
  );
}

export function Tick({ x, y, ok, size = 16 }: { x: number; y: number; ok: boolean; size?: number }) {
  const s = size / 16;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="8" cy="8" r="8" fill={ok ? C.ok : C.bad} />
      {ok ? (
        <path d="M4.5 8.2 L7 10.6 L11.5 5.6" stroke="var(--surface)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M5 5 L11 11 M11 5 L5 11" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" />
      )}
    </g>
  );
}

// ---- Icon set (24×24 grid, stroke icons) ----
const ICONS: Record<string, React.ReactNode> = {
  building: <path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 7h3M8 11h3M8 15h3M16.5 12h0M16.5 15h0" />,
  pin: <path d="M12 21s-6-6.2-6-11a6 6 0 1 1 12 0c0 4.8-6 11-6 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  crane: <path d="M6 21V4M6 4h14M6 4l-3 4M16 4v6M14 10h4v3h-4zM3 21h8" />,
  gear: <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />,
  hand: <path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V11M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v6M16 11V8a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.6L7 14" />,
  coins: <path d="M9 7c0 1.1 2.2 2 5 2s5-.9 5-2-2.2-2-5-2-5 .9-5 2zM9 7v4c0 1.1 2.2 2 5 2s5-.9 5-2V7M5 13c0 1.1 2.2 2 5 2s5-.9 5-2M5 13v4c0 1.1 2.2 2 5 2s5-.9 5-2v-4M5 13c0-1.1 2.2-2 5-2" />,
  people: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />,
  person: <path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />,
  doc: <path d="M6 2h8l4 4v16H6zM14 2v4h4M9 12h6M9 16h6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  magnifier: <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21" />,
  leaf: <path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l8-8" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  heart: <path d="M12 20s-8-4.7-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.3 12 20 12 20z" />,
  recycle: <path d="M7 19H4l3-5M17 19h3l-3-5M12 4l-1.8 3M12 4l1.8 3M8.5 10.5L12 4l3.5 6.5M7 14l-2.5 5M17 14l2.5 5M9 19h6" />,
  cloud: <path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4.5 4.5 0 0 1 17.5 18z" />,
  percent: <path d="M19 5L5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
  train: <path d="M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 11h14M9 15h0M15 15h0M8 18l-2 3M16 18l2 3" />,
  car: <path d="M5 16V12l2-5h10l2 5v4M3 16h18v3H3zM7 19v2M17 19v2M5 12h14" />,
  tree: <path d="M12 21v-5M7 16h10l-3-4h2l-4-5-4 5h2z" />,
  sun: <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />,
  vote: <path d="M4 11h16v10H4zM8 11l1-7h6l1 7M9.5 7.5l2 2 3-4" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />,
  boat: <path d="M3 15h18l-3 5H6zM6 15V9h9l3 6M9 9V5h4v4" />,
  ruler: <path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" />,
};

export function Icon({ name, x, y, size = 24, color = C.ink }: { name: keyof typeof ICONS | string; x: number; y: number; size?: number; color?: string }) {
  const s = size / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name]}
    </g>
  );
}

export const ICON_NAMES = Object.keys(ICONS);
