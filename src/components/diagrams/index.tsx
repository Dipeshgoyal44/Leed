import React from 'react';
import type { DiagramRef } from '@/lib/types';
import * as P from './process';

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
};

export function Diagram({ d }: { d: DiagramRef }) {
  const Comp = DIAGRAMS[d.id];
  if (!Comp) return <p className="text-[var(--bad)]">Missing diagram: {d.id}</p>;
  return (
    <figure className="my-3">
      <Comp {...(d.props ?? {})} />
    </figure>
  );
}
