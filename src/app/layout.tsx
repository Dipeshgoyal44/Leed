import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/components/AppState';
import { TabBar } from '@/components/TabBar';
import { Boot } from '@/components/Boot';

export const metadata: Metadata = {
  title: 'LEED Sprout',
  description: 'Study for the LEED v5 Green Associate exam: short visual lessons, spaced review and mock exams.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'LEED Sprout', statusBarStyle: 'default' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f2f7' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

// Apply saved theme and text size before first paint, so there's no flash.
const displayScript = `try{var d=JSON.parse(localStorage.getItem('ls-display')||'{}');var e=document.documentElement;if(d.theme&&d.theme!=='system')e.setAttribute('data-theme',d.theme);if(d.textSize)e.setAttribute('data-text',d.textSize);}catch(_){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayScript }} />
      </head>
      <body>
        <AppProvider>
          {children}
          <TabBar />
          <Boot />
        </AppProvider>
      </body>
    </html>
  );
}
