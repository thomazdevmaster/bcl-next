"use client";

import {
  MARITAL_STATUS_LABEL,
  associateFullName,
  type Associate,
  type MaritalStatus,
} from "@/domains/associates/types";
import { formatPhoneNumber } from "@/domains/people/formatting";
import { formatPersonAddress } from "@/domains/people/structuredAddress";
import { formatCpf } from "@/domains/people/types";

function displayValue(value: string | null | undefined): string {
  const trimmed = String(value ?? "").trim();
  return trimmed.length > 0 ? trimmed : "—";
}

function formatBirthDate(value: string | null | undefined): string {
  const raw = String(value ?? "").trim();
  if (!raw) return "—";
  const parsed = new Date(`${raw}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatMarital(value: string | null | undefined): string {
  const raw = String(value ?? "").trim();
  if (!raw) return "—";
  const label = MARITAL_STATUS_LABEL[raw as MaritalStatus];
  return label ?? raw;
}

export interface AssociateRegistrationReviewPanelProps {
  associate: Associate;
  confirming?: boolean;
  confirmError?: string | null;
  onConfirm: () => void;
  onEdit: () => void;
}

export function AssociateRegistrationReviewPanel({
  associate,
  confirming = false,
  confirmError = null,
  onConfirm,
  onEdit,
}: AssociateRegistrationReviewPanelProps) {
  const rows: { label: string; value: string }[] = [
    { label: "Nome", value: associateFullName(associate) },
    { label: "Data de nascimento", value: formatBirthDate(associate.birthDate) },
    { label: "CPF", value: associate.cpf ? formatCpf(associate.cpf) : "—" },
    { label: "RG", value: displayValue(associate.rg) },
    { label: "Telefone", value: formatPhoneNumber(associate.phone) },
    { label: "E-mail", value: displayValue(associate.email) },
    {
      label: "Endereço",
      value: displayValue(
        formatPersonAddress(associate as Record<string, unknown>),
      ),
    },
    { label: "Estado civil", value: formatMarital(associate.maritalStatus) },
    { label: "Profissão", value: displayValue(associate.profession) },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 px-4 pb-4 sm:px-6 sm:pb-6">
      <p className="text-sm text-[var(--muted)]">
        Confira se as informações abaixo estão corretas. Se precisar alterar
        algo, escolha editar; se estiver tudo certo, confirme para renovar o
        cadastro.
      </p>

      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5"
          >
            <dt className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              {row.label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-[var(--foreground)] break-words">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {confirmError ? (
        <p
          className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
          role="alert"
        >
          {confirmError}
        </p>
      ) : null}

      <div className="mt-auto flex flex-col-reverse gap-2 border-t border-[var(--border)] pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          className="btn-ghost min-h-12 w-full px-5 sm:w-auto"
          disabled={confirming}
          onClick={onEdit}
        >
          Editar
        </button>
        <button
          type="button"
          className="btn-primary min-h-12 w-full px-5 sm:w-auto"
          disabled={confirming}
          onClick={onConfirm}
        >
          {confirming ? "Confirmando…" : "Meus dados estão corretos"}
        </button>
      </div>
    </div>
  );
}