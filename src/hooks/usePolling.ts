"use client";

import { useEffect, useRef } from "react";

const DEFAULT_INTERVAL_MS = 5_000;

type UsePollingOptions = {
  enabled?: boolean;
  intervalMs?: number;
};

/**
 * Refetches on an interval while `enabled` and the document is visible.
 */
export function usePolling(
  tick: () => void | Promise<void>,
  { enabled = true, intervalMs = DEFAULT_INTERVAL_MS }: UsePollingOptions = {},
) {
  const tickRef = useRef(tick);
  tickRef.current = tick;

  useEffect(() => {
    if (!enabled || typeof document === "undefined") {
      return;
    }

    let cancelled = false;

    const run = () => {
      if (cancelled || document.visibilityState !== "visible") {
        return;
      }
      void tickRef.current();
    };

    run();
    const id = window.setInterval(run, intervalMs);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        run();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, intervalMs]);
}