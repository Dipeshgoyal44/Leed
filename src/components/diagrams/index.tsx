'use client';
import React, { useEffect, useState } from 'react';
import type { DiagramRef } from '@/lib/types';
import * as P from './process';
import * as G from './generic';

type DiagramComponent = (props: Record<string, unknown>) => React.ReactElement;

/** Diagram registry: content JSON refers to diagrams by these ids. */
export const DIAGRAMS: Record<string, DiagramComponent> = {
  'three-wheres': P.ThreeWheres,
  'leed-traits': P.LeedTraits,
  'certifies-not': P.CertifiesNot,
  'version-line': P.VersionLine,
  'usgbc-gbci': P.UsgbcGbci,
  'gbci-programs': P.GbciPrograms,
  'dev-flow': P.DevFlow,
  'impact-three': P.ImpactThree,
  'impact-venn': P.ImpactVenn,
  'prereq-credit-flow': P.PrereqCreditFlow,
  'points-bar': P.PointsBar,
  'category-bars': P.CategoryBars,
  'platinum-tiles': P.PlatinumTiles,
  'rs-family': P.RsFamily,
  'nc-vs-cs': P.NcVsCs,
  'forty-sixty': P.FortySixty,
  'project-type-split': P.ProjectTypeSplit,
  'mpr-three': P.MprThree,
  'mpr-land': P.MprLand,
  'site-boundary': P.SiteBoundary,
  'size-compare': P.SizeCompare,
  'category-grid': P.CategoryGrid,
  synergy: P.Synergy,
  'cert-steps': P.CertSteps,
  'review-rounds': P.ReviewRounds,
  'team-roles': P.TeamRoles,
  'addenda-flow': P.AddendaFlow,
  'benefits-grid': P.BenefitsGrid,
  occupants: P.Occupants,
  'average-peak': P.AveragePeak,
  // Data-driven diagrams used by the other domains (props come from the content JSON).
  steps: G.Steps as unknown as DiagramComponent,
  compare: G.Compare as unknown as DiagramComponent,
  bars: G.Bars as unknown as DiagramComponent,
  tiles: G.Tiles as unknown as DiagramComponent,
  scale: G.Scale as unknown as DiagramComponent,
  hub: G.Hub as unknown as DiagramComponent,
  rows: G.Rows as unknown as DiagramComponent,
  cycle: G.Cycle as unknown as DiagramComponent,
};

/**
 * A diagram. Tap it to open a full-screen view she can pan, pinch or turn sideways.
 * `plain` renders it without the tap target (used for small previews).
 */
export function Diagram({ d, plain }: { d: DiagramRef; plain?: boolean }) {
  const [open, setOpen] = useState(false);
  const Comp = DIAGRAMS[d.id];
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [open]);
  if (!Comp) return <p className="text-[var(--bad)]">Missing diagram: {d.id}</p>;
  if (plain) return <Comp {...(d.props ?? {})} />;
  return (
    <figure className="my-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lift relative block w-full rounded-[20px] bg-[var(--surface)] px-3 pt-3 pb-9 text-left active:opacity-80"
        aria-label="Enlarge diagram"
      >
        <Comp {...(d.props ?? {})} />
        <span aria-hidden className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--ink-2)]">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
        </span>
      </button>
      {open ? (
        <div role="dialog" aria-modal="true" aria-label="Diagram, enlarged" className="fixed inset-0 z-[60] flex flex-col bg-[var(--bg)]">
          <div className="safe-top flex items-center justify-between px-4 py-2">
            <p className="t-foot">Scroll sideways, pinch, or turn your phone</p>
            <button onClick={() => setOpen(false)} className="min-h-11 min-w-11 font-semibold text-[var(--accent)]">
              Done
            </button>
          </div>
          <div className="flex-1 overflow-auto overscroll-contain px-4 pb-[max(env(safe-area-inset-bottom),16px)]">
            <div className="diagram-zoom mx-auto py-4">
              <Comp {...(d.props ?? {})} />
            </div>
          </div>
        </div>
      ) : null}
    </figure>
  );
}
