import { useEffect, useRef } from "react";

export function usePolling(
  callback: () => Promise<void>,
  intervalMs: number,
  enabled: boolean
) {
  const savedCallback = useRef(callback);
  savedCallback.current = callback;

  useEffect(() => {
    if (!enabled) return;
    let running = true;

    const tick = async () => {
      if (!running) return;
      try {
        await savedCallback.current();
      } catch {
        // silent
      }
      if (running) setTimeout(tick, intervalMs);
    };

    tick();
    return () => { running = false; };
  }, [intervalMs, enabled]);
}

export function useInterval(callback: () => void, ms: number | null) {
  const saved = useRef(callback);
  saved.current = callback;

  useEffect(() => {
    if (ms === null) return;
    const id = setInterval(() => saved.current(), ms);
    return () => clearInterval(id);
  }, [ms]);
}
