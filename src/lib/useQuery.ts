'use client';
import { useEffect, useState } from 'react';

/** Read URL query parameters on the client (works with static export). Returns null until mounted. */
export function useQuery(): URLSearchParams | null {
  const [p, setP] = useState<URLSearchParams | null>(null);
  useEffect(() => setP(new URLSearchParams(window.location.search)), []);
  return p;
}
