"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";

import {
  getNotificationPermission,
  needsIosHomeScreenInstall,
} from "@/core/push/environment";

type Props = {
  open: boolean;
  busy: boolean;
  error: string | null;
  firstName?: string | null;
  onAllow: () => void;
  onDismiss: () => void;
};

export function pushPermissionGreeting(firstName?: string | null): string {
  const trimmed = firstName?.trim();
  if (trimmed) {
    return `Olá, ${trimmed}!`;
  }
  return "Olá!";
}

export function PushPermissionPromptDialog({
  open,
  busy,
  error,
  firstName,
  onAllow,
  onDismiss,
}: Props) {
  const titleId = useId();
  const descriptionId = useId();
  const settingsNoteId = useId();
  const allowRef = useRef<HTMLButtonElement>(null);
  const permission = getNotificationPermission();
  const denied = permission === "denied";
  const greeting = pushPermissionGreeting(firstName);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    allowRef.current?.focus();
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="presentation"
      onClick={onDismiss}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={`${descriptionId} ${settingsNoteId}`}
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="text-lg font-semibold">
          {greeting}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Para aproveitar melhor o portal, ative as notificações no seu aparelho.
          Assim você recebe avisos da banda na hora — inclusive na barra do sistema
          no celular, mesmo com o navegador fechado no Android.
        </p>

        <p
          id={settingsNoteId}
          className="mt-3 text-sm leading-6 text-[var(--muted)]"
        >
          Se preferir decidir depois, toque em &quot;Agora não&quot;. Você pode
          ativar ou desativar quando quiser em{" "}
          <Link href="/configuracoes" className="font-medium text-[var(--primary)]">
            Configurações
          </Link>
          .
        </p>

        {needsIosHomeScreenInstall() ? (
          <IosHomeScreenInstallNote />
        ) : null}

        {denied ? (
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Você bloqueou as notificações deste site. Para ativar, abra as
            configurações do navegador (ícone do cadeado ou menu do site) e
            permita notificações. Depois, use{" "}
            <Link href="/configuracoes" className="font-medium text-[var(--primary)]">
              Configurações
            </Link>{" "}
            para atualizar a inscrição.
          </p>
        ) : null}

        {error ? (
          <p className="mt-3 text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2">
          {!denied ? (
            <button
              ref={allowRef}
              type="button"
              className="btn-primary min-h-11 flex-1 rounded-lg px-4 text-sm font-semibold disabled:opacity-60 sm:flex-none"
              disabled={busy}
              onClick={onAllow}
            >
              {busy ? "Ativando…" : "Ativar notificações"}
            </button>
          ) : null}
          <button
            type="button"
            className="min-h-11 flex-1 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold sm:flex-none"
            disabled={busy}
            onClick={onDismiss}
          >
            Agora não
          </button>
        </div>
      </div>
    </div>
  );
}

function IosHomeScreenInstallNote() {
  return (
    <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--accent)]/40 p-3 text-sm leading-6">
      <p className="font-medium">No iPhone</p>
      <p className="mt-1">
        Adicione o portal à Tela de Início pelo Safari e abra pelo ícone antes de
        ativar o push.
      </p>
    </div>
  );
}