"use client";

import { useCallback, useEffect, useState } from "react";

import { listMyPendencies } from "@/domains/pendencies/api";
import { PENDENCIES_CHANGED_EVENT } from "@/domains/pendencies/types";

export function useMyPendenciesCount(enabled: boolean) {
  const [count, setCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setCount(0);
      setError(null);
      return;
    }
    try {
      const response = await listMyPendencies();
      setCount(response.count);
      setError(null);
    } catch {
      setError("pendencies");
      setCount(0);
    }
  }, [enabled]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!enabled) return;
    const onChange = () => {
      void refresh();
    };
    window.addEventListener(PENDENCIES_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(PENDENCIES_CHANGED_EVENT, onChange);
  }, [enabled, refresh]);

  return { count, countError: error, refresh, refreshCount: refresh };
}