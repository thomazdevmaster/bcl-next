"use client";

import { useState } from "react";

import type { SessionUser } from "@/contexts/AuthContext";
import {
  hasOpenSignupPendency,
  resubmitSignupForReview,
} from "@/domains/users/signupResubmit";
import { notifyPendenciesChanged } from "@/domains/pendencies/types";
import { userFacingError } from "@/lib/userMessages";

type SignupPendencyResubmitCardProps = {
  user: SessionUser;
  /** Habilita reenvio após salvar correções no perfil. */
  resubmitEnabled: boolean;
  onSessionUpdated: (user: SessionUser) => void;
};

export function SignupPendencyResubmitCard({
  user,
  resubmitEnabled,
  onSessionUpdated,
}: SignupPendencyResubmitCardProps) {
  const [applicantNote, setApplicantNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!hasOpenSignupPendency(user)) {
    return null;
  }

  const secretaryMessage = user.signupPendencyMessage?.trim() ?? "";
  const canSubmit = resubmitEnabled && !submitting;

  const handleResubmit = async () => {
    if (!canSubmit) return;
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const updated = await resubmitSignupForReview(applicantNote);
      onSessionUpdated(updated);
      notifyPendenciesChanged();
      setApplicantNote("");
      setSuccess(
        "Cadastro enviado para nova análise. Quem analisou sua pendência foi notificado.",
      );
    } catch (caught) {
      setError(
        userFacingError(
          caught,
          "Não foi possível enviar o cadastro para nova análise.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="mt-6 space-y-3 border-t border-[var(--border)] pt-6"
      aria-labelledby="signup-pendency-resubmit-title"
    >
      <div className="space-y-1">
        <h3
          id="signup-pendency-resubmit-title"
          className="text-base font-semibold text-[var(--foreground)]"
        >
          Pendência no cadastro
        </h3>
        <p className="text-sm text-[var(--muted)]">
          Salve as correções acima e, se quiser, deixe uma mensagem para quem
          analisa. Depois envie para nova análise.
        </p>
      </div>
      <blockquote className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]">
        {secretaryMessage}
      </blockquote>
      <label className="block text-sm font-semibold" htmlFor="signup-applicant-note">
        Mensagem para a secretaria (opcional)
      </label>
      <textarea
        id="signup-applicant-note"
        rows={3}
        className="min-h-24 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base disabled:opacity-60"
        placeholder="Ex.: atualizei o telefone conforme solicitado."
        value={applicantNote}
        disabled={!resubmitEnabled || submitting || Boolean(success)}
        onChange={(event) => setApplicantNote(event.target.value)}
      />
      {!resubmitEnabled && !success ? (
        <p className="text-xs text-[var(--muted)]" role="status">
          Salve as mudanças no perfil para habilitar o envio para nova análise.
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="text-sm text-[var(--foreground)]" role="status">
          {success}
        </p>
      ) : null}
      <button
        type="button"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)] disabled:opacity-60 sm:w-auto"
        disabled={!canSubmit || Boolean(success)}
        onClick={() => void handleResubmit()}
      >
        {submitting ? "Enviando…" : "Enviar para nova análise"}
      </button>
    </section>
  );
}