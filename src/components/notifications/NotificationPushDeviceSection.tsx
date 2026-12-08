"use client";

import { useCallback, useEffect, useState } from "react";

import {
  disableWebPush,
  enableWebPush,
  isPushSetupComplete,
} from "@/core/push/client";
import {
  getNotificationPermission,
  isPushSupported,
  needsIosHomeScreenInstall,
} from "@/core/push/environment";

export function NotificationPushDeviceSection() {
  const supported = isPushSupported();
  const permission = supported ? getNotificationPermission() : "unsupported";
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supported) {
      setReady(false);
      return;
    }
    setReady(await isPushSetupComplete());
  }, [supported]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void refresh();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [refresh]);

  const onEnable = async () => {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      await enableWebPush();
      setReady(true);
      setStatus("Notificações no celular ativadas.");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Não foi possível ativar as notificações no celular.",
      );
    } finally {
      setBusy(false);
    }
  };

  const onDisable = async () => {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      await disableWebPush();
      setReady(false);
      setStatus("Notificações no celular desativadas neste aparelho.");
    } catch {
      setError("Não foi possível desativar as notificações no celular.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:p-6"
      aria-labelledby="push-device-title"
    >
      <h2 id="push-device-title" className="text-xl font-semibold">
        Notificações no celular
      </h2>
      <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
        Receba avisos na barra do sistema, mesmo com o navegador fechado
        (Android). No iPhone, use o atalho na Tela de Início.
      </p>

      {!supported ? (
        <p className="mt-4 text-sm text-[var(--muted)]" role="status">
          Este navegador não suporta notificações push.
        </p>
      ) : null}

      {supported && needsIosHomeScreenInstall() ? (
        <div
          className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--accent)]/40 p-3 text-sm leading-6"
          role="note"
        >
          <p className="font-medium">Como ativar no iPhone</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Toque em Compartilhar no Safari.</li>
            <li>Escolha Adicionar à Tela de Início.</li>
            <li>Abra o portal pelo ícone e ative as notificações.</li>
          </ol>
        </div>
      ) : null}

      {supported ? (
        <p className="mt-4 text-sm" role="status">
          Permissão do navegador:{" "}
          <strong>
            {permission === "granted"
              ? "permitida"
              : permission === "denied"
                ? "bloqueada"
                : "não definida"}
          </strong>
          {ready ? " · inscrição ativa neste aparelho" : ""}
        </p>
      ) : null}

      {error ? (
        <p
          className="mt-4 rounded-lg bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <p className="sr-only" role="status" aria-live="polite">
        {status ?? (busy ? "Atualizando notificações no celular…" : "")}
      </p>

      {supported ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {permission !== "denied" ? (
            <button
              type="button"
              className="btn-primary min-h-11 rounded-lg px-4 text-sm font-semibold disabled:opacity-60"
              disabled={busy}
              onClick={() => {
                void onEnable();
              }}
            >
              {ready ? "Atualizar inscrição push" : "Ativar no celular"}
            </button>
          ) : null}
          {ready ? (
            <button
              type="button"
              className="min-h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold disabled:opacity-60"
              disabled={busy}
              onClick={() => {
                void onDisable();
              }}
            >
              Desativar neste aparelho
            </button>
          ) : null}
          {permission === "denied" ? (
            <p className="w-full text-xs leading-5 text-[var(--muted)]">
              Você bloqueou as notificações. Abra as configurações do site no
              navegador e permita notificações para reativar.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}