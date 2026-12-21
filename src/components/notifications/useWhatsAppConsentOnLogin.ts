"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { AUTH_LOGGED_IN_EVENT } from "@/core/auth/authEvents";
import { invalidateNotificationPreferences } from "@/core/notifications/preferenceEvents";
import {
  dismissWhatsAppConsentForSession,
  isWhatsAppConsentDismissedForSession,
} from "@/core/whatsapp/session";
import {
  getWhatsAppOptInStatus,
  updateWhatsAppOptIn,
} from "@/domains/whatsapp/consentApi";
import { formatPhoneNumber, phoneDigits } from "@/lib/formatPhone";

const PLACEHOLDER_PHONE = "00000000000";

export function useWhatsAppConsentOnLogin(enabled: boolean) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");

  const blockedRoute =
    pathname === "/alterar-senha" || pathname === "/completar-cadastro";
  const hookEnabled = enabled && !blockedRoute;

  const evaluate = useCallback(async () => {
    if (!hookEnabled || isWhatsAppConsentDismissedForSession()) {
      setOpen(false);
      return;
    }
    try {
      const status = await getWhatsAppOptInStatus();
      if (status.optedIn) {
        setOpen(false);
        return;
      }
      const initial = status.phone ? formatPhoneNumber(status.phone) : "";
      setPhone(initial);
      setOpen(true);
    } catch {
      setOpen(false);
    }
  }, [hookEnabled]);

  useEffect(() => {
    if (!hookEnabled) {
      setOpen(false);
      return;
    }
    void evaluate();
    const onLoggedIn = () => {
      void evaluate();
    };
    window.addEventListener(AUTH_LOGGED_IN_EVENT, onLoggedIn);
    return () => window.removeEventListener(AUTH_LOGGED_IN_EVENT, onLoggedIn);
  }, [hookEnabled, evaluate]);

  const onAllow = async () => {
    const digits = phoneDigits(phone);
    if (!digits || digits.length < 10 || digits === PLACEHOLDER_PHONE) {
      setError("Informe um telefone de celular com DDD.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await updateWhatsAppOptIn({ enabled: true, phone });
      invalidateNotificationPreferences();
      setOpen(false);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Não foi possível ativar o WhatsApp institucional.",
      );
    } finally {
      setBusy(false);
    }
  };

  const onDismiss = () => {
    dismissWhatsAppConsentForSession();
    setOpen(false);
    setError(null);
  };

  return { open, busy, error, phone, setPhone, onAllow, onDismiss };
}