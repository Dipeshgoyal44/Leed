'use client';
import { useEffect, useState } from 'react';

export interface StorageStatus {
  /** true when opened from the Home Screen (installed web app) */
  standalone: boolean;
  /** true when the browser has promised not to clear our data; null if unknown */
  persisted: boolean | null;
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true;
}

/** Where progress is kept, read once on mount. `null` until known. */
export function useStorageStatus(): StorageStatus | null {
  const [status, setStatus] = useState<StorageStatus | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      let persisted: boolean | null = null;
      try {
        if (navigator.storage?.persisted) persisted = await navigator.storage.persisted();
      } catch {
        /* not supported */
      }
      if (live) setStatus({ standalone: isStandalone(), persisted });
    })();
    return () => {
      live = false;
    };
  }, []);
  return status;
}
