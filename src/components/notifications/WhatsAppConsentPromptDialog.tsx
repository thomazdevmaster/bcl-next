"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";

type Props = {
  open: boolean;
  busy: boolean;
  error: string | null;
  phone: string;
  firstName?: string | null;
  onPhoneChange: (value: string) => void;
  onAllow: () => void;
  onDismiss: () => void;
};

export function whatsAppConsentGreeting(firstName?: string | null): string {
  const trimmed = firstName?.trim();
  if (trimmed) {
    return `Olá, ${trimmed}!`;
  }
  return "Olá!";
}

export function WhatsAppConsentPromptDialog({
  open,
  busy,
  error,
  phone,
  firstName,
  onPhoneChange,
  onAllow,
  onDismiss,
}: Props) {
  const titleId = useId();
  const descriptionId = useId();
  const allowRef = useRef<HTMLButtonElement>(null);
  const greeting = whatsAppConsentGreeting(firstName);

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
      className="fixed inset-0 z-[201] flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="presentation"
      onClick={onDismiss}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="text-lg font-semibold">
          {greeting}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Quer receber avisos da banda também pelo WhatsApp institucional da
          secretaria? Confirme ou atualize o número do celular. O mesmo telefone
          vale para usuário, aluno e sócio vinculados à sua pessoa.
        </p>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Ao aceitar, os avisos por tipo no WhatsApp ficam ligados por padrão;
          você desliga o que não quiser em{" "}
          <Link href="/configuracoes" className="font-medium text-[var(--primary)]">
            Configurações
          </Link>
          .
        </p>
        <label className="mt-4 block text-sm font-medium" htmlFor="whatsapp-consent-phone">
          Telefone (WhatsApp)
        </label>
        <input
          id="whatsapp-consent-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 text-base"
          value={phone}
          onChange={(event) => onPhoneChange(event.target.value)}
        />
        {error ? (
          <p className="mt-3 text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            ref={allowRef}
            type="button"
            className="btn-primary min-h-11 flex-1 rounded-lg px-4 text-sm font-semibold disabled:opacity-60 sm:flex-none"
            disabled={busy}
            onClick={onAllow}
          >
            {busy ? "Salvando…" : "Aceitar comunicação por WhatsApp"}
          </button>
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