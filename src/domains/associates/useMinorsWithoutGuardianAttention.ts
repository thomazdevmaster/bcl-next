"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchMinorsWithoutGuardianCount } from "@/domains/associates/guardianLinksApi";
import { GUARDIAN_PENDING_CHANGED_EVENT } from "@/domains/associates/guardianPending";

/** Atualização periódica; vínculo/desvínculo dispara refresh imediato via evento. */
const POLL_INTERVAL_MS = 60 * 60 * 1000;

export function useMinorsWithoutGuardianAttention(enabled: boolean) {
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setCount(0);
      return;
    }
    try {
      const next = await fetchMinorsWithoutGuardianCount();
      setCount(next);
    } catch {
      setCount(0);
    }
  }, [enabled]);

  useEffect(() => {
    void refresh();
    if (!enabled) return undefined;
    const intervalId = window.setInterval(() => {
      void refresh();
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled) return;
    const onChange = () => {
      void refresh();
    };
    window.addEventListener(GUARDIAN_PENDING_CHANGED_EVENT, onChange);
    return () =>
      window.removeEventListener(GUARDIAN_PENDING_CHANGED_EVENT, onChange);
  }, [enabled, refresh]);

  return { count, hasAttention: count > 0, refresh };
}