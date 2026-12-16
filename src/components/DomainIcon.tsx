import { Icon } from './diagrams/kit';
import type { DomainId } from '@/lib/types';

export const DOMAIN_ICON: Record<DomainId, string> = {
  process: 'leaf',
  ea: 'bolt',
  mr: 'recycle',
  eq: 'sun',
  we: 'drop',
  lt: 'train',
  ss: 'tree',
  ip: 'people',
};

/** A round, softly tinted icon badge in the domain's colour (or the accent colour for a plain icon). */
export function DomainIcon({ domain, icon, size = 40, solid }: { domain?: DomainId; icon?: string; size?: number; solid?: boolean }) {
  const color = domain ? `var(--c-${domain})` : 'var(--accent)';
  const name = icon ?? (domain ? DOMAIN_ICON[domain] : 'leaf');
  const inner = size * 0.55;
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size, background: solid ? color : `color-mix(in srgb, ${color} 16%, transparent)` }}
    >
      <svg width={inner} height={inner} viewBox="0 0 24 24">
        <Icon name={name} x={0} y={0} size={24} color={solid ? 'var(--surface)' : color} />
      </svg>
    </span>
  );
}
