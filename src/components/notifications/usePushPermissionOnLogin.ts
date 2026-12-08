"use client";

import { useCallback, useEffect, useState } from "react";

import { AUTH_LOGGED_IN_EVENT } from "@/core/auth/authEvents";
import { enableWebPush, isPushSetupComplete } from "@/core/push/client";
import { isPushSupported } from "@/core/push/environment";
import {
  dismissPushPromptForSession,
  isPushPromptDismissedForSession,
} from "@/core/push/session";

export function usePushPermissionOnLogin(enabled: boolean) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const evaluate = useCallback(async () => {
    if (!enabled || !isPushSupported() || isPushPromptDismissedForSession()) {
      setOpen(false);
      return;
    }
    const complete = await isPushSetupComplete();
    setOpen(!complete);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setOpen(false);
      return;
    }
    void evaluate();
    const onLoggedIn = () => {
      void evaluate();
    };
    window.addEventListener(AUTH_LOGGED_IN_EVENT, onLoggedIn);
    return () => window.removeEventListener(AUTH_LOGGED_IN_EVENT, onLoggedIn);
  }, [enabled, evaluate]);

  const onAllow = async () => {
    setBusy(true);
    setError(null);
    try {
      await enableWebPush();
      setOpen(false);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Não foi possível ativar as notificações.",
      );
    } finally {
      setBusy(false);
    }
  };

  const onDismiss = () => {
    dismissPushPromptForSession();
    setOpen(false);
    setError(null);
  };

  return { open, busy, error, onAllow, onDismiss };
}