'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/', label: 'Today', icon: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
  { href: '/learn/', label: 'Learn', icon: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5' },
  { href: '/practice/', label: 'Practice', icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' },
  { href: '/cards/', label: 'Cards', icon: 'M3 7h13v13H3zM7 3h14v14' },
  { href: '/progress/', label: 'Progress', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
];

// Screens that hide the tab bar (focused, full-screen tasks)
const FOCUS = ['/lesson', '/quiz', '/session', '/mock/run', '/cards/review'];

export function TabBar() {
  const path = usePathname() || '/';
  if (FOCUS.some((f) => path.startsWith(f))) return null;
  return (
    <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-[var(--hairline)]/70 bg-[var(--surface)]/90 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-xl">
        {TABS.map((t) => {
          const active = t.href === '/' ? path === '/' : path.startsWith(t.href) || (t.href === '/practice/' && path.startsWith('/mock'));
          return (
            <li key={t.href} className="flex-1">
              <Link
                href={t.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 pt-1.5 text-[0.7rem] font-medium ${active ? 'text-[var(--accent)]' : 'text-[var(--ink-2)]'}`}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.4 : 1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={t.icon} />
                </svg>
                <span style={{ fontSize: '11px' }}>{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
