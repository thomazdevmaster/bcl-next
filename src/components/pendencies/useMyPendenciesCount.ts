"use client";

import { useCallback, useEffect, useState } from "react";

import { listMyPendencies } from "@/domains/pendencies/api";
import { PENDENCIES_CHANGED_EVENT } from "@/domains/pendencies/types";

const POLL_INTERVAL_MS = 30_000;

export function useMyPendenciesCount(
  enabled: boolean,
  userId?: string | number,
) {
  const [count, setCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fetchCount = useCallback(async () => {
    if (!enabled) return;
    try {
      const response = await listMyPendencies();
      setCount(response.count);
      setError(null);
    } catch {
      setError("pendencies");
      setCount(0);
    }
  }, [enabled]);

  const refreshCount = useCallback(async () => {
    if (!enabled) {
      setCount(0);
      setError(null);
      return;
    }
    await fetchCount();
  }, [enabled, fetchCount]);

  useEffect(() => {
    if (!enabled) {
      setCount(0);
      setError(null);
      return;
    }

    let cancelled = false;
    void (async () => {
      await fetchCount();
      if (cancelled) return;
    })();

    const intervalId = window.setInterval(() => {
      void fetchCount();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [enabled, fetchCount, userId]);

  useEffect(() => {
    if (!enabled) return;
    const onChange = () => {
      void fetchCount();
    };
    window.addEventListener(PENDENCIES_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(PENDENCIES_CHANGED_EVENT, onChange);
  }, [enabled, fetchCount]);

  return { count, countError: error, refreshCount, refresh: refreshCount };
}