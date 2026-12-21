"use client";

import { useCallback, useEffect, useState } from "react";

import { invalidateNotificationPreferences } from "@/core/notifications/preferenceEvents";
import {
  getWhatsAppOptInStatus,
  updateWhatsAppOptIn,
  type WhatsAppOptInStatus,
} from "@/domains/whatsapp/consentApi";
import { formatPhoneNumber, phoneDigits } from "@/lib/formatPhone";

const PLACEHOLDER_PHONE = "00000000000";

export function WhatsAppDeviceSection() {
  const [status, setStatus] = useState<WhatsAppOptInStatus | null>(null);
  const [phone, setPhone] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const next = await getWhatsAppOptInStatus();
      setStatus(next);
      setPhone(next.phone ? formatPhoneNumber(next.phone) : "");
    } catch {
      setError("Não foi possível carregar o status do WhatsApp.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onEnable = async () => {
    const digits = phoneDigits(phone);
    if (!digits || digits.length < 10 || digits === PLACEHOLDER_PHONE) {
      setError("Informe um telefone de celular com DDD.");
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const next = await updateWhatsAppOptIn({ enabled: true, phone });
      setStatus(next);
      setEditing(false);
      setMessage("Comunicação por WhatsApp ativada.");
      invalidateNotificationPreferences();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Não foi possível ativar o WhatsApp.",
      );
    } finally {
      setBusy(false);
    }
  };

  const onDisable = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const next = await updateWhatsAppOptIn({ enabled: false });
      setStatus(next);
      setEditing(false);
      setMessage("Comunicação por WhatsApp desativada.");
      invalidateNotificationPreferences();
    } catch {
      setError("Não foi possível desativar o WhatsApp.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:p-6"
      aria-labelledby="whatsapp-device-title"
    >
      <h2 id="whatsapp-device-title" className="text-xl font-semibold">
        WhatsApp da secretaria
      </h2>
      <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
        Receba avisos importantes no número oficial da banda. O telefone é o
        mesmo do cadastro da pessoa. Ao ativar, todos os tipos de aviso no
        WhatsApp ficam ligados; ajuste em Avisos no WhatsApp abaixo.
      </p>

      {error ? (
        <p
          className="mt-4 rounded-lg bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <p className="sr-only" role="status" aria-live="polite">
        {message ?? (busy ? "Atualizando WhatsApp…" : "")}
      </p>

      <p className="mt-4 text-sm" role="status">
        Situação:{" "}
        <strong>{status?.optedIn ? "aceite ativo" : "não ativado"}</strong>
        {status?.phone ? ` · ${formatPhoneNumber(status.phone)}` : ""}
      </p>

      {editing ? (
        <div className="mt-4 space-y-3">
          <label className="block text-sm font-medium" htmlFor="whatsapp-settings-phone">
            Telefone (WhatsApp)
          </label>
          <input
            id="whatsapp-settings-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="min-h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 text-base"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {!status?.optedIn || editing ? (
          <button
            type="button"
            className="btn-primary min-h-11 rounded-lg px-4 text-sm font-semibold disabled:opacity-60"
            disabled={busy}
            onClick={() => {
              if (!editing) {
                setEditing(true);
                return;
              }
              void onEnable();
            }}
          >
            {busy ? "Salvando…" : status?.optedIn ? "Atualizar número" : "Ativar no WhatsApp"}
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary min-h-11 rounded-lg px-4 text-sm font-semibold disabled:opacity-60"
            disabled={busy}
            onClick={() => setEditing(true)}
          >
            Atualizar número
          </button>
        )}
        {status?.optedIn && !editing ? (
          <button
            type="button"
            className="min-h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold disabled:opacity-60"
            disabled={busy}
            onClick={() => void onDisable()}
          >
            Desativar WhatsApp
          </button>
        ) : null}
        {editing ? (
          <button
            type="button"
            className="min-h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold"
            disabled={busy}
            onClick={() => {
              setEditing(false);
              setPhone(status?.phone ? formatPhoneNumber(status.phone) : "");
            }}
          >
            Cancelar
          </button>
        ) : null}
      </div>
    </section>
  );
}