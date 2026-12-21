// Data-driven diagrams. Lessons describe these in JSON ({ "id": "steps", "props": {...} }),
// and the layout, text wrapping and colours are handled here so every diagram looks alike
// and nothing overflows on a small iPhone. Portrait-first: one idea per row, large text.
import React from 'react';
import { Svg, Arrow, T, Icon, Tick, C, RADIUS } from './kit';

const W = 340;
const DOMAIN_CODES = ['process', 'ip', 'lt', 'ss', 'we', 'ea', 'mr', 'eq', 'pr'];

/** Colour from a short key: a domain code, an impact area, or ok/bad/warn/muted/accent. */
export function col(key?: string): string {
  if (!key) return C.accent;
  if (DOMAIN_CODES.includes(key)) return `var(--c-${key})`;
  if (key === 'decarb' || key === 'qol' || key === 'eco') return `var(--i-${key})`;
  if (key === 'ok') return C.ok;
  if (key === 'bad') return C.bad;
  if (key === 'warn') return 'var(--warn)';
  if (key === 'muted') return C.muted;
  if (key === 'gold' || key === 'silver' || key === 'plat' || key === 'cert') return `var(--lvl-${key})`;
  return C.accent;
}
const soft = (c: string, pct = 14) => `color-mix(in srgb, ${c} ${pct}%, var(--surface))`;

/** Greedy word wrap using an average glyph width; deliberately conservative. */
export function wrap(text: string, width: number, size: number, bold = false): string[] {
  const max = Math.max(4, Math.floor(width / (size * (bold ? 0.59 : 0.54))));
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      if (!line) line = w;
      else if ((line + ' ' + w).length <= max) line += ' ' + w;
      else {
        out.push(line);
        line = w;
      }
    }
    out.push(line);
  }
  return out;
}

function Text({ x, y, lines, size, gap, weight = 400, anchor = 'start', color = C.ink }: { x: number; y: number; lines: string[]; size: number; gap: number; weight?: number; anchor?: 'start' | 'middle' | 'end'; color?: string }) {
  return (
    <>
      {lines.map((l, i) => (
        <T key={i} x={x} y={y + i * gap} size={size} weight={weight} anchor={anchor} color={color}>
          {l}
        </T>
      ))}
    </>
  );
}

const Rect = ({ x, y, w, h, stroke, fill, dashed, width = 2.5, r = RADIUS }: { x: number; y: number; w: number; h: number; stroke?: string; fill?: string; dashed?: boolean; width?: number; r?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} style={{ fill: fill ?? 'none' }} stroke={stroke ?? 'none'} strokeWidth={stroke ? width : 0} strokeDasharray={dashed ? '6 5' : undefined} />
);

const describe = (parts: (string | undefined)[]) => parts.filter(Boolean).join('. ') + '.';

// ---------------------------------------------------------------- steps
type Step = { t: string; s?: string; icon?: string; dashed?: boolean };
export function Steps({ items, color, end, note, numbered = true, title }: { items: Step[]; color?: string; end?: string; note?: string; numbered?: boolean; title?: string }) {
  const c = col(color);
  const textX = numbered ? 54 : 16;
  const tw = W - textX - 14;
  let y = 4;
  const boxes = items.map((it) => {
    const tl = wrap(it.t, tw, 16.5, true);
    const sl = it.s ? wrap(it.s, tw, 14) : [];
    const h = 22 + tl.length * 20 + sl.length * 18 + (sl.length ? 2 : 0);
    const b = { ...it, tl, sl, y, h };
    y += h + 26;
    return b;
  });
  const endLines = end ? wrap(end, W - 40, 16, true) : [];
  const endH = end ? 20 + endLines.length * 20 : 0;
  const endY = y;
  if (end) y += endH + 8;
  else y -= 22;
  const noteLines = note ? wrap(note, W - 16, 14.5, true) : [];
  const H = y + (note ? noteLines.length * 19 + 14 : 4);
  return (
    <Svg w={W} h={H} title={title ?? 'Steps'} desc={describe([...items.map((i, n) => `${n + 1}: ${i.t}${i.s ? ', ' + i.s : ''}`), end, note])}>
      {boxes.map((b, i) => (
        <g key={i}>
          <Rect x={4} y={b.y} w={W - 8} h={b.h} stroke={c} fill={i % 2 ? soft(c, 10) : 'var(--surface)'} dashed={b.dashed} />
          {numbered ? (
            <g>
              <circle cx={28} cy={b.y + b.h / 2} r={13} style={{ fill: c }} />
              <T x={28} y={b.y + b.h / 2 + 5} size={14} weight={700} anchor="middle" color="var(--surface)">
                {String(i + 1)}
              </T>
            </g>
          ) : null}
          <Text x={textX} y={b.y + 26} lines={b.tl} size={16.5} gap={20} weight={700} />
          <Text x={textX} y={b.y + 26 + b.tl.length * 20} lines={b.sl} size={14} gap={18} color={C.muted} />
          {i < boxes.length - 1 || end ? <Arrow x1={W / 2} y1={b.y + b.h + 3} x2={W / 2} y2={b.y + b.h + 22} /> : null}
        </g>
      ))}
      {end ? (
        <g>
          <Rect x={4} y={endY} w={W - 8} h={endH} fill={c} />
          <Text x={W / 2} y={endY + 25} lines={endLines} size={16} gap={20} weight={700} anchor="middle" color={C.onAccent} />
        </g>
      ) : null}
      {note ? <Text x={W / 2} y={H - noteLines.length * 19 + 8} lines={noteLines} size={14.5} gap={19} weight={700} anchor="middle" color={C.bad} /> : null}
    </Svg>
  );
}

// ---------------------------------------------------------------- compare
type Side = { title: string; items: string[]; tone?: string; icon?: string };
export function Compare({ left, right, caption, title }: { left: Side; right: Side; caption?: string; title?: string }) {
  const cw = (W - 16) / 2;
  const sides = [left, right].map((s, i) => {
    const tone = s.tone ?? (i === 0 ? 'ok' : 'bad');
    const c = col(tone);
    const hl = wrap(s.title, cw - (s.icon ? 52 : 24), 15.5, true);
    const items = s.items.map((t) => wrap(t, cw - (tone === 'ok' || tone === 'bad' ? 40 : 30), 13.5));
    const headH = 18 + hl.length * 19;
    const bodyH = items.reduce((a, l) => a + l.length * 17 + 9, 0) + 10;
    return { ...s, c, tone, hl, items, headH, h: headH + bodyH, x: 4 + i * (cw + 8) };
  });
  const h = Math.max(...sides.map((s) => s.h));
  const capLines = caption ? wrap(caption, W - 16, 13.5) : [];
  const H = h + 8 + (caption ? capLines.length * 18 + 10 : 0);
  return (
    <Svg w={W} h={H} title={title ?? `${left.title} compared with ${right.title}`} desc={describe([`${left.title}: ${left.items.join(', ')}`, `${right.title}: ${right.items.join(', ')}`, caption])}>
      {sides.map((s, i) => {
        let y = 4 + s.headH + 16;
        return (
          <g key={i}>
            <Rect x={s.x} y={4} w={cw} h={h} stroke={s.c} />
            <path d={`M${s.x} ${4 + s.headH} V${4 + RADIUS} a${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} -${RADIUS} H${s.x + cw - RADIUS} a${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} ${RADIUS} V${4 + s.headH} Z`} style={{ fill: soft(s.c, 18) }} />
            {s.icon ? <Icon name={s.icon} x={s.x + 10} y={4 + s.headH / 2 - 12} size={24} color={s.c} /> : null}
            <Text x={s.x + (s.icon ? 42 : 12)} y={4 + 22} lines={s.hl} size={15.5} gap={19} weight={700} />
            {s.items.map((lines, j) => {
              const yy = y;
              y += lines.length * 17 + 9;
              return (
                <g key={j}>
                  {s.tone === 'ok' || s.tone === 'bad' ? <Tick x={s.x + 9} y={yy - 12} ok={s.tone === 'ok'} size={15} /> : <circle cx={s.x + 15} cy={yy - 5} r={3.5} style={{ fill: s.c }} />}
                  <Text x={s.x + (s.tone === 'ok' || s.tone === 'bad' ? 30 : 24)} y={yy} lines={lines} size={13.5} gap={17} />
                </g>
              );
            })}
          </g>
        );
      })}
      {caption ? <Text x={W / 2} y={h + 26} lines={capLines} size={13.5} gap={18} anchor="middle" color={C.muted} /> : null}
    </Svg>
  );
}

// ---------------------------------------------------------------- bars
type BarRow = { label: string; value: number; color?: string; note?: string; highlight?: boolean };
export function Bars({ rows, max, unit = '', caption, title, color }: { rows: BarRow[]; max?: number; unit?: string; caption?: string; title?: string; color?: string }) {
  const m = max ?? Math.max(...rows.map((r) => r.value));
  const lx = 4;
  const lw = 112;
  const bx = 122;
  const bw = W - bx - 50;
  let y = 4;
  const laid = rows.map((r) => {
    const ll = wrap(r.label, lw, 13.5, true);
    const h = Math.max(32, ll.length * 17 + 14);
    const o = { ...r, ll, y, h };
    y += h + 6;
    return o;
  });
  const capLines = caption ? wrap(caption, W - 16, 13.5) : [];
  const H = y + (caption ? capLines.length * 18 + 8 : 0);
  return (
    <Svg w={W} h={H} title={title ?? 'Bar chart'} desc={describe([...rows.map((r) => `${r.label}: ${r.value}${unit}`), caption])}>
      {laid.map((r, i) => {
        const c = col(r.color ?? color);
        const len = Math.max(3, (r.value / m) * bw);
        const mid = r.y + r.h / 2;
        return (
          <g key={i}>
            {r.highlight ? <Rect x={0} y={r.y - 2} w={W} h={r.h + 4} fill={soft(c, 12)} r={8} /> : null}
            <Text x={lx + 4} y={mid + 5 - ((r.ll.length - 1) * 17) / 2} lines={r.ll} size={13.5} gap={17} weight={700} />
            <rect x={bx} y={mid - 10} width={len} height={20} rx={5} style={{ fill: c }} />
            <T x={bx + len + 6} y={mid + 5} size={14} weight={700}>
              {`${r.value}${unit}`}
            </T>
          </g>
        );
      })}
      {caption ? <Text x={W / 2} y={y + 12} lines={capLines} size={13.5} gap={18} anchor="middle" color={C.muted} /> : null}
    </Svg>
  );
}

// ---------------------------------------------------------------- tiles
type Tile = { icon?: string; t: string; s?: string; color?: string; badge?: string };
export function Tiles({ items, cols = 2, color, title }: { items: Tile[]; cols?: number; color?: string; title?: string }) {
  const gap = 8;
  const tw = (W - 8 - gap * (cols - 1)) / cols;
  const rows: { y: number; h: number; tiles: (Tile & { tl: string[]; sl: string[]; c: string })[] }[] = [];
  let y = 4;
  for (let i = 0; i < items.length; i += cols) {
    const tiles = items.slice(i, i + cols).map((t) => ({ ...t, c: col(t.color ?? color), tl: wrap(t.t, tw - 20, 15, true), sl: t.s ? wrap(t.s, tw - 20, 13) : [] }));
    const h = Math.max(...tiles.map((t) => (t.icon ? 44 : 14) + t.tl.length * 18 + t.sl.length * 16 + 12));
    rows.push({ y, h, tiles });
    y += h + gap;
  }
  return (
    <Svg w={W} h={y} title={title ?? 'Overview'} desc={describe(items.map((t) => `${t.t}${t.s ? ': ' + t.s : ''}`))}>
      {rows.map((r, ri) =>
        r.tiles.map((t, ti) => {
          const x = 4 + ti * (tw + gap);
          let ty = r.y + (t.icon ? 44 : 14) + 10;
          return (
            <g key={`${ri}-${ti}`}>
              <Rect x={x} y={r.y} w={tw} h={r.h} stroke={t.c} fill={soft(t.c, 8)} />
              {t.icon ? <Icon name={t.icon} x={x + 10} y={r.y + 10} size={26} color={t.c} /> : null}
              {t.badge ? (
                <T x={x + tw - 10} y={r.y + 28} size={15} weight={700} anchor="end" color={t.c}>
                  {t.badge}
                </T>
              ) : null}
              <Text x={x + 10} y={ty} lines={t.tl} size={15} gap={18} weight={700} />
              {(() => {
                ty += t.tl.length * 18;
                return <Text x={x + 10} y={ty} lines={t.sl} size={13} gap={16} color={C.muted} />;
              })()}
            </g>
          );
        }),
      )}
    </Svg>
  );
}

// ---------------------------------------------------------------- scale
type Seg = { from: number; to: number; label: string; tone?: string };
export function Scale({ segments, ticks, unit = '%', min = 0, max = 100, marker, caption, title, top }: { segments: Seg[]; ticks?: number[]; unit?: string; min?: number; max?: number; marker?: { at: number; label: string }; caption?: string; title?: string; top?: string }) {
  const x0 = 14;
  const x1 = W - 14;
  const X = (v: number) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  const topLines = top ? wrap(top, W - 16, 13.5) : [];
  const by = 8 + topLines.length * 18;
  const segL = segments.map((s) => ({ ...s, c: col(s.tone), ll: wrap(s.label, Math.max(30, X(s.to) - X(s.from) - 8), 13, true) }));
  const bh = Math.max(40, Math.max(...segL.map((s) => s.ll.length)) * 16 + 14);
  const ty = by + bh + 20;
  const my = ty + 10;
  const capLines = caption ? wrap(caption, W - 16, 13.5) : [];
  const H = my + (marker ? 44 : 0) + (caption ? capLines.length * 18 + 12 : 4);
  const tk = ticks ?? [...new Set(segments.flatMap((s) => [s.from, s.to]))];
  return (
    <Svg w={W} h={H} title={title ?? 'Scale'} desc={describe([top, ...segments.map((s) => `${s.from} to ${s.to}${unit}: ${s.label}`), marker ? `Marker at ${marker.at}${unit}: ${marker.label}` : undefined, caption])}>
      {top ? <Text x={W / 2} y={20} lines={topLines} size={13.5} gap={18} anchor="middle" color={C.muted} /> : null}
      {segL.map((s, i) => (
        <g key={i}>
          <rect x={X(s.from)} y={by} width={X(s.to) - X(s.from)} height={bh} style={{ fill: soft(s.c, 30), stroke: s.c }} strokeWidth={1.5} />
          <Text x={(X(s.from) + X(s.to)) / 2} y={by + bh / 2 + 5 - ((s.ll.length - 1) * 16) / 2} lines={s.ll} size={13} gap={16} weight={700} anchor="middle" />
        </g>
      ))}
      {tk.map((v) => (
        <T key={v} x={X(v)} y={ty} size={13} anchor={v === min ? 'start' : v === max ? 'end' : 'middle'} color={C.muted}>
          {`${v}${unit}`}
        </T>
      ))}
      {marker ? (
        <g>
          <path d={`M${X(marker.at)} ${my - 2} l-8 13 h16 z`} fill={C.ink} />
          <T x={Math.min(Math.max(X(marker.at), 60), W - 60)} y={my + 30} size={14} weight={700} anchor="middle">
            {marker.label}
          </T>
        </g>
      ) : null}
      {caption ? <Text x={W / 2} y={my + (marker ? 44 : 0) + 12} lines={capLines} size={13.5} gap={18} anchor="middle" color={C.muted} /> : null}
    </Svg>
  );
}

// ---------------------------------------------------------------- hub
type Spoke = { icon?: string; t: string; color?: string };
export function Hub({ centre, items, color, title }: { centre: string; items: Spoke[]; color?: string; title?: string }) {
  const c = col(color);
  const bw = 132;
  const left = items.filter((_, i) => i % 2 === 0);
  const right = items.filter((_, i) => i % 2 === 1);
  const lay = (list: Spoke[], x: number) => {
    let y = 4;
    return list.map((s) => {
      const tl = wrap(s.t, bw - (s.icon ? 44 : 20), 13.5, true);
      const h = Math.max(48, tl.length * 17 + 18);
      const o = { ...s, tl, x, y, h, c: col(s.color ?? color) };
      y += h + 14;
      return o;
    });
  };
  const L = lay(left, 4);
  const R = lay(right, W - 4 - bw);
  const H = Math.max(...[...L, ...R].map((b) => b.y + b.h)) + 4;
  const cl = wrap(centre, 64, 13, true);
  const ch = cl.length * 16 + 18;
  const cy = H / 2;
  return (
    <Svg w={W} h={H} title={title ?? centre} desc={describe([`Centre: ${centre}`, ...items.map((i) => i.t)])}>
      {[...L, ...R].map((b, i) => {
        const fromRight = b.x > W / 2;
        const ex = fromRight ? b.x - 2 : b.x + bw + 2;
        return <Arrow key={`a${i}`} x1={W / 2 + (fromRight ? 34 : -34)} y1={cy + (b.y + b.h / 2 - cy) * 0.25} x2={ex} y2={b.y + b.h / 2} />;
      })}
      {[...L, ...R].map((b, i) => (
        <g key={i}>
          <Rect x={b.x} y={b.y} w={bw} h={b.h} stroke={b.c} fill="var(--surface)" />
          {b.icon ? <Icon name={b.icon} x={b.x + 9} y={b.y + b.h / 2 - 12} size={24} color={b.c} /> : null}
          <Text x={b.x + (b.icon ? 40 : 10)} y={b.y + b.h / 2 + 5 - ((b.tl.length - 1) * 17) / 2} lines={b.tl} size={13.5} gap={17} weight={700} />
        </g>
      ))}
      <Rect x={W / 2 - 38} y={cy - ch / 2} w={76} h={ch} fill={c} />
      <Text x={W / 2} y={cy - ch / 2 + 22} lines={cl} size={13} gap={16} weight={700} anchor="middle" color={C.onAccent} />
    </Svg>
  );
}

// ---------------------------------------------------------------- rows (icon list)
type RowItem = { icon?: string; t: string; s?: string; color?: string; tag?: string };
export function Rows({ items, color, title }: { items: RowItem[]; color?: string; title?: string }) {
  let y = 4;
  const laid = items.map((it) => {
    const c = col(it.color ?? color);
    const tx = it.icon ? 62 : 16;
    const tl = wrap(it.t, W - tx - (it.tag ? 70 : 14), 16, true);
    const sl = it.s ? wrap(it.s, W - tx - 14, 14) : [];
    const h = Math.max(60, 22 + tl.length * 20 + sl.length * 18);
    const o = { ...it, c, tx, tl, sl, y, h };
    y += h + 8;
    return o;
  });
  return (
    <Svg w={W} h={y} title={title ?? 'List'} desc={describe(items.map((i) => `${i.t}${i.tag ? ' (' + i.tag + ')' : ''}${i.s ? ': ' + i.s : ''}`))}>
      {laid.map((r, i) => (
        <g key={i}>
          <Rect x={4} y={r.y} w={W - 8} h={r.h} stroke={r.c} fill="var(--surface)" />
          {r.icon ? (
            <g>
              <circle cx={33} cy={r.y + r.h / 2} r={19} style={{ fill: soft(r.c, 22) }} />
              <Icon name={r.icon} x={21} y={r.y + r.h / 2 - 12} size={24} color={r.c} />
            </g>
          ) : null}
          {r.tag ? (
            <g>
              <Rect x={W - 74} y={r.y + 10} w={62} h={24} r={12} fill={r.c} />
              <T x={W - 43} y={r.y + 27} size={12.5} weight={700} anchor="middle" color={C.onAccent}>
                {r.tag}
              </T>
            </g>
          ) : null}
          <Text x={r.tx} y={r.y + 26} lines={r.tl} size={16} gap={20} weight={700} />
          <Text x={r.tx} y={r.y + 26 + r.tl.length * 20} lines={r.sl} size={14} gap={18} color={C.muted} />
        </g>
      ))}
    </Svg>
  );
}

// ---------------------------------------------------------------- cycle
export function Cycle({ items, centre, color, title }: { items: string[]; centre?: string; color?: string; title?: string }) {
  const c = col(color);
  const n = items.length;
  const cx = W / 2;
  const cy = 150;
  const R = 108;
  const pts = items.map((t, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { t, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) * 0.92, a, tl: wrap(t, 96, 13, true) };
  });
  const cl = centre ? wrap(centre, 90, 14, true) : [];
  return (
    <Svg w={W} h={300} title={title ?? 'Cycle'} desc={describe([centre ? `A repeating cycle: ${centre}` : 'A repeating cycle', ...items.map((t, i) => `${i + 1}: ${t}`)])}>
      {pts.map((p, i) => {
        const q = pts[(i + 1) % n];
        const mx = (p.x + q.x) / 2;
        const my = (p.y + q.y) / 2;
        const bx = cx + (mx - cx) * 1.28;
        const by = cy + (my - cy) * 1.28;
        const t = 0.32;
        const sx = p.x + (bx - p.x) * t * 1.2;
        const sy = p.y + (by - p.y) * t * 1.2;
        const ex = q.x + (bx - q.x) * t * 1.2;
        const ey = q.y + (by - q.y) * t * 1.2;
        return <Arrow key={`a${i}`} d={`M${sx} ${sy} Q${bx} ${by} ${ex} ${ey}`} color={c} />;
      })}
      {pts.map((p, i) => {
        const h = p.tl.length * 16 + 16;
        return (
          <g key={i}>
            <Rect x={p.x - 56} y={p.y - h / 2} w={112} h={h} stroke={c} fill="var(--surface)" />
            <Text x={p.x} y={p.y - h / 2 + 21} lines={p.tl} size={13} gap={16} weight={700} anchor="middle" />
          </g>
        );
      })}
      {centre ? <Text x={cx} y={cy + 5 - ((cl.length - 1) * 18) / 2} lines={cl} size={14} gap={18} weight={700} anchor="middle" color={c} /> : null}
    </Svg>
  );
}
