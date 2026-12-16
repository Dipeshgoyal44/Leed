'use client';
import { useEffect, useState } from 'react';
import { useApp } from './AppState';
import { Sheet, Button } from './ui';
import { InstallSteps } from './InstallSteps';

function isIosSafariNotInstalled() {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  return ios && !standalone;
}

/** Registers the service worker, shows the one-time Add to Home Screen guide, and the update notice. */
export function Boot() {
  const { ready, settings, updateSettings } = useApp();
  const [showInstall, setShowInstall] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
    // Reload only when the user tapped Update (not when the first worker takes control).
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (sessionStorage.getItem('sprout-updating') !== '1') return;
      sessionStorage.removeItem('sprout-updating');
      window.location.reload();
    });
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          // A new version installed while an older one controls the page.
          if (w.state === 'installed' && navigator.serviceWorker.controller) setWaiting(w);
        });
      });
      // Check for updates when the app comes back to the foreground.
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && reg.update().catch(() => {}));
    });
  }, []);

  useEffect(() => {
    let seenHere = false;
    try {
      seenHere = localStorage.getItem('sprout-install-seen') === '1';
    } catch {}
    if (ready && !settings.installGuideSeen && !seenHere && isIosSafariNotInstalled()) setShowInstall(true);
  }, [ready, settings.installGuideSeen]);

  return (
    <>
      <Sheet
        open={showInstall}
        onClose={() => {
          setShowInstall(false);
          try {
            localStorage.setItem('sprout-install-seen', '1');
          } catch {}
          updateSettings({ installGuideSeen: true });
        }}
        title="Add LEED Sprout to your Home Screen"
      >
        <InstallSteps />
      </Sheet>
      {waiting ? (
        <div role="status" className="fixed inset-x-4 top-[max(env(safe-area-inset-top),12px)] z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-[var(--ink)] p-3 pl-4 text-[var(--surface)] shadow-lg">
          <span className="flex-1">A new version is ready. Your progress is kept.</span>
          <div className="w-28">
            <Button
              onClick={() => {
                sessionStorage.setItem('sprout-updating', '1');
                waiting.postMessage({ type: 'SKIP_WAITING' });
              }}
            >
              Update
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
