'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { lookupGlossary } from '@/lib/content';

export function Page({ title, children, action, back, subtitle }: { title: string; children: React.ReactNode; action?: React.ReactNode; back?: { href: string; label: string }; subtitle?: string }) {
  return (
    <main className="safe-top mx-auto max-w-xl px-4 pb-32">
      <div className="flex min-h-11 items-center justify-between">
        {back ? (
          <Link href={back.href} className="-ml-1 flex min-h-11 items-center gap-1 pr-3 text-[var(--accent)]">
            <span aria-hidden className="text-2xl leading-none">‹</span>
            {back.label}
          </Link>
        ) : (
          <span />
        )}
        {action}
      </div>
      <h1 className="t-large-title mt-1">{title}</h1>
      {subtitle ? <p className="mt-1 text-[var(--ink-2)]">{subtitle}</p> : null}
      <div className="mt-4">{children}</div>
    </main>
  );
}

export function SettingsLink() {
  return (
    <Link href="/settings/" aria-label="Settings" className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--accent)]">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </svg>
    </Link>
  );
}

export function Section({ title, children, footer }: { title?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="mb-6">
      {title ? <h2 className="t-caps mb-2 px-4">{title}</h2> : null}
      <div className="lift overflow-hidden rounded-[20px] bg-[var(--surface)]">{children}</div>
      {footer ? <div className="t-foot mt-2 px-4">{footer}</div> : null}
    </section>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`lift rounded-[20px] bg-[var(--surface)] p-4 ${className}`}>{children}</div>;
}

export function Row({
  href, onClick, children, detail, chevron = true, icon,
}: { href?: string; onClick?: () => void; children: React.ReactNode; detail?: React.ReactNode; chevron?: boolean; icon?: React.ReactNode }) {
  const inner = (
    <div className="flex min-h-14 items-center gap-3 border-b border-[var(--hairline)]/60 px-4 py-3 last:border-b-0">
      {icon}
      <div className="min-w-0 flex-1">{children}</div>
      {detail ? <div className="shrink-0 text-[var(--ink-2)]">{detail}</div> : null}
      {chevron && (href || onClick) ? (
        <span aria-hidden className="text-xl text-[var(--ink-2)]">
          ›
        </span>
      ) : null}
    </div>
  );
  if (href)
    return (
      <Link href={href} className="block active:bg-[var(--surface-2)]">
        {inner}
      </Link>
    );
  if (onClick)
    return (
      <button onClick={onClick} className="block w-full text-left active:bg-[var(--surface-2)]">
        {inner}
      </button>
    );
  return inner;
}

export function Button({
  children, onClick, href, kind = 'primary', disabled, className = '', ariaLabel,
}: { children: React.ReactNode; onClick?: () => void; href?: string; kind?: 'primary' | 'secondary' | 'plain' | 'danger'; disabled?: boolean; className?: string; ariaLabel?: string }) {
  const styles = {
    primary: 'bg-[var(--accent)] text-[var(--on-accent)] active:bg-[var(--accent-press)]',
    secondary: 'bg-[var(--accent-soft)] text-[var(--accent)]',
    plain: 'text-[var(--accent)]',
    danger: 'bg-[var(--bad-soft)] text-[var(--bad)]',
  }[kind];
  const cls = `flex min-h-[52px] w-full items-center justify-center rounded-2xl px-5 text-center font-semibold disabled:opacity-40 ${styles} ${className}`;
  if (href)
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  return (
    <button onClick={onClick} disabled={disabled} className={cls} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

export function ProgressBar({ value, color = 'var(--accent)', label }: { value: number; color?: string; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
      <div className="h-full rounded-full" style={{ width: `${v}%`, background: color }} />
    </div>
  );
}

export function Ring({ value, size = 40, color = 'var(--accent)', label }: { value: number; size?: number; color?: string; label: string }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--surface-2)" strokeWidth="5" fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="5" fill="none" strokeDasharray={`${(value / 100) * c} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      {value >= 100 ? <path d={`M${size * 0.32} ${size * 0.52} l${size * 0.12} ${size * 0.12} l${size * 0.24} -${size * 0.26}`} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" /> : null}
    </svg>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="safe-bottom max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="t-title">{title}</h2>
          <button onClick={onClose} className="min-h-11 min-w-11 rounded-full font-semibold text-[var(--accent)]">
            Done
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Renders **bold**, *italic* and [[TERM]] glossary taps. */
export function Rich({ text }: { text: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[\[[^\]]+\]\][^\s[*]*)/g).filter(Boolean);
  const entry = open ? lookupGlossary(open) : undefined;
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith('[[')) {
          // Keep trailing letters/punctuation ("EPDs", "MAS;") on the same line as the term.
          const end = p.indexOf(']]');
          const key = p.slice(2, end);
          return (
            <span key={i} className="whitespace-nowrap">
              <button onClick={() => setOpen(key)} className="inline font-semibold text-[var(--accent)] underline decoration-dotted underline-offset-4" aria-label={`${key}, show definition`}>
                {key}
              </button>
              {p.slice(end + 2)}
            </span>
          );
        }
        if (p.startsWith('*') && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={entry?.abbr ? `${entry.abbr}` : entry?.term ?? ''}>
        {entry ? (
          <>
            {entry.abbr ? <p className="t-headline mb-2">{entry.term}</p> : null}
            <p>{entry.definition}</p>
            <p className="t-foot mt-4">
              {entry.status === 'unverified' ? 'Unverified. ' : ''}Checked {entry.lastChecked}
            </p>
            <Link href={`/glossary/?q=${encodeURIComponent(open ?? '')}`} className="mt-4 inline-block min-h-11 py-2 font-semibold text-[var(--accent)]">
              Open glossary ›
            </Link>
          </>
        ) : null}
      </Sheet>
    </>
  );
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="status" className="fixed inset-x-4 bottom-28 z-50 mx-auto max-w-md rounded-2xl bg-[var(--ink)] px-4 py-3 text-center text-[var(--surface)] shadow-lg">
      {message}
    </div>
  );
}

export function useToast(): [string | null, (m: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2500);
    return () => clearTimeout(t);
  }, [msg]);
  return [msg, setMsg];
}

export function Notice({ children, tone = 'warn' }: { children: React.ReactNode; tone?: 'warn' | 'info' }) {
  return <div className={`mb-4 rounded-2xl p-4 ${tone === 'warn' ? 'bg-[var(--warn-soft)]' : 'bg-[var(--accent-soft)]'}`}>{children}</div>;
}
