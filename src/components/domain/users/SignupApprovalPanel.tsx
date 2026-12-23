"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { formatIsoDateForDisplay } from "@/components/domain/users/UserApprovalDataReview";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { formatPhoneNumber } from "@/domains/people/formatting";
import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

type SharedProps = {
  userId: string | number;
  name?: string;
  username?: string;
  email?: string | null;
  photoUrl?: string | null;
  minor: boolean;
  hasGuardian: boolean;
  signupSource?: "google" | "password" | null;
};

export function SignupApprovalIntro({
  name,
  username,
  email,
  photoUrl,
  phone,
  birthDate,
  signupSource,
  minor,
  hasGuardian,
}: Omit<SharedProps, "userId"> & {
  phone?: string | null;
  birthDate?: string | null;
}) {
  const origin =
    signupSource === "google"
      ? "Google"
      : signupSource === "password"
        ? "Cadastro com senha"
        : null;
  const displayName = name?.trim() || username || "Cadastro";
  const photo = photoUrl?.trim() || "";
  const phoneDisplay = phone?.trim()
    ? formatPhoneNumber(phone.trim())
    : "";
  const birthDisplay = birthDate?.trim()
    ? formatIsoDateForDisplay(birthDate.trim())
    : "";

  return (
    <section
      className="mx-4 mt-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:mx-6 sm:p-5"
      aria-label="Resumo do cadastro"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative mx-auto size-24 shrink-0 overflow-hidden rounded-2xl border-2 border-[var(--border)] bg-[var(--muted)]/20 sm:mx-0">
          {photo ? (
            <Image
              src={photo}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="96px"
            />
          ) : (
            <span
              className="flex size-full items-center justify-center text-3xl font-semibold text-[var(--muted)]"
              aria-hidden
            >
              {displayName.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-xl font-bold leading-tight sm:text-2xl">
            {displayName}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            {origin ? (
              <span className="bcl-status-badge bcl-status-badge--tall bcl-status-badge--muted">
                {origin}
              </span>
            ) : null}
            {username ? (
              <span className="bcl-status-badge bcl-status-badge--tall bcl-status-badge--muted">
                @{username}
              </span>
            ) : null}
            <span className="bcl-status-badge bcl-status-badge--tall bcl-status-badge--amber">
              Aguardando aprovação
            </span>
          </div>
          <dl className="mt-4 grid gap-2 text-left sm:grid-cols-2">
            {phoneDisplay ? (
              <div>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--muted)]">
                  Telefone
                </dt>
                <dd className="text-lg font-semibold">{phoneDisplay}</dd>
              </div>
            ) : null}
            {email ? (
              <div className="min-w-0 sm:col-span-2">
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--muted)]">
                  E-mail
                </dt>
                <dd className="truncate text-lg font-semibold">{email}</dd>
              </div>
            ) : null}
            {birthDisplay ? (
              <div>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--muted)]">
                  Nascimento
                </dt>
                <dd className="text-lg font-semibold">{birthDisplay}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
        Detalhes completos nos blocos abaixo. Na aprovação entram{" "}
        <strong className="font-semibold text-[var(--foreground)]">
          Amigos
        </strong>
        {minor && !hasGuardian
          ? " (somente até o vínculo com responsável)."
          : (
            <>
              {" "}
              e{" "}
              <strong className="font-semibold text-[var(--foreground)]">
                Sócio
              </strong>{" "}
              automaticamente.
            </>
          )}
      </p>
      {minor ? (
        <p
          className="mt-3 rounded-xl border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-3 py-2 text-sm leading-6"
          role="status"
        >
          {hasGuardian
            ? "Menor de idade com responsável vinculado — pode aprovar se os dados estiverem corretos."
            : "Menor sem responsável: a conta fica só com papel amigos até vincular em Associados → Vínculo menor/responsável."}
        </p>
      ) : null}
    </section>
  );
}

type ActionsProps = SharedProps & {
  onDone: () => void;
};

export function SignupApprovalActions({
  userId,
  minor,
  hasGuardian,
  onDone,
}: ActionsProps) {
  const [pendency, setPendency] = useState("");
  const [registrationCorrect, setRegistrationCorrect] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    setRegistrationCorrect(false);
  }, [userId]);

  const canApprove = registrationCorrect;

  const onApprove = async () => {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      await apiFetch(`/users/${userId}/approve`, {
        method: "POST",
        body: JSON.stringify({ roles: [] }),
      });
      setStatus("Cadastro aprovado. A pessoa foi notificada.");
      onDone();
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setBusy(false);
    }
  };

  const onPendency = async () => {
    const message = pendency.trim();
    if (message.length < 8) {
      setError("Descreva a pendência com pelo menos 8 caracteres.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      await apiFetch(`/users/${userId}/signup-pendency`, {
        method: "POST",
        body: JSON.stringify({ message }),
      });
      setPendency("");
      setStatus(
        "Pendência enviada por notificação e WhatsApp (se o canal estiver ativo).",
      );
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full space-y-4 border-t border-[var(--border)] bg-[var(--card)] px-4 py-4 sm:px-6 sm:py-5">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
        <label
          className="block text-sm font-semibold"
          htmlFor="signup-pendency"
        >
          Pendência para a pessoa
        </label>
        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
          Descreva o que precisa ser corrigido. A mensagem vai ao portal e ao
          WhatsApp (tipo Aviso), sem cancelar o cadastro.
        </p>
        <textarea
          id="signup-pendency"
          rows={3}
          className="mt-3 min-h-24 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
          placeholder="Ex.: complete o endereço com CEP e número; confira o telefone com DDD."
          value={pendency}
          disabled={busy}
          onChange={(event) => setPendency(event.target.value)}
        />
      </div>
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      {status ? (
        <p className="text-sm text-[var(--muted)]" role="status">
          {status}
        </p>
      ) : null}
      <IconCheckbox
        id="signup-approval-correct"
        icon="verified_user"
        label="Cadastro correto"
        checked={registrationCorrect}
        disabled={busy}
        onChange={setRegistrationCorrect}
      />
      {minor && !hasGuardian ? (
        <p className="text-xs text-[var(--muted)]">
          Sem responsável, a conta aprovada permanece só com papel amigos até o
          vínculo em Associados.
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          className="min-h-11 rounded-xl border border-[var(--border)] px-5 text-sm font-semibold disabled:opacity-60"
          disabled={busy}
          onClick={() => void onPendency()}
        >
          Informar pendência
        </button>
        <button
          type="button"
          className="btn-primary min-h-11 rounded-xl px-5 text-sm font-semibold disabled:opacity-60"
          disabled={busy || !canApprove}
          onClick={() => void onApprove()}
        >
          {busy ? "Processando…" : "Aprovar cadastro"}
        </button>
      </div>
    </div>
  );
}