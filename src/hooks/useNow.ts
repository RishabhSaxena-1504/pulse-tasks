import { useEffect, useState } from 'react';

/**
 * Returns Date.now() and re-renders the caller every `intervalMs` (default 60s)
 * so anything depending on "now" — relative times, SLA countdowns — stays fresh.
 */
export function useNow(intervalMs: number = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
