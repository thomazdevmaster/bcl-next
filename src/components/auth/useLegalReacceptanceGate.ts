"use client";

import { useCallback, useEffect, useState } from "react";

import { listPendingLegalAcceptances } from "@/domains/privacy/api";

export function useLegalReacceptanceGate(enabled: boolean) {
  const [open, setOpen] = useState(false);
  const [initialCheckDone, setInitialCheckDone] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setOpen(false);
      setInitialCheckDone(false);
      return;
    }
    let active = true;
    void listPendingLegalAcceptances()
      .then((rows) => {
        if (!active) return;
        setOpen(rows.length > 0);
        setInitialCheckDone(true);
      })
      .catch(() => {
        if (!active) return;
        setOpen(false);
        setInitialCheckDone(true);
      });
    return () => {
      active = false;
    };
  }, [enabled]);

  const onResolved = useCallback(() => {
    setOpen(false);
    void listPendingLegalAcceptances().then((rows) => {
      if (rows.length > 0) {
        setOpen(true);
      }
    });
  }, []);

  return { open, initialCheckDone, onResolved };
}