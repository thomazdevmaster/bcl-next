"use client";

import { useEffect } from "react";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import type { CrudOption } from "@/domains/crudConfig";
import { formatPhoneNumber } from "@/domains/people/formatting";
import { fullNameFormValueFromItem } from "@/domains/people/personName";
import { MARITAL_STATUS_OPTIONS } from "@/domains/associates/types";
import { formatCpf, formatRg } from "@/domains/people/types";
import type { PersonalContactFormHandlers } from "@/components/domain/users/UserPersonalContactStage";

/** Deve coincidir com `NEW_GUARDIAN_VALUE` em `UserGuardianStage`. */
const NEW_GUARDIAN_OPTION = "__new_guardian__";

function stringValue(values: Record<string, unknown>, name: string): string {
  return String(values[name] ?? "").trim();
}

export function formatIsoDateForDisplay(iso: string): string {
  const trimmed = iso.trim();
  if (!trimmed) return "";
  const [year, month, day] = trimmed.slice(0, 10).split("-");
  if (!year || !month || !day) return trimmed;
  return `${day}/${month}/${year}`;
}

function labelForOption(options: CrudOption[], value: string): string {
  if (!value.trim()) return "";
  return options.find((option) => option.value === value)?.label ?? value;
}

function displayValue(raw: string, format?: (value: string) => string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return format ? format(trimmed) : trimmed;
}

function DataField({
  label,
  value,
  className = "",
  wide = false,
}: {
  label: string;
  value: string;
  className?: string;
  wide?: boolean;
}) {
  const empty = !value.trim();
  return (
    <div
      className={`min-w-0 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 sm:px-4 sm:py-3 ${wide ? "sm:col-span-2" : ""} ${className}`}
    >
      <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--muted)]">
        {label}
      </dt>
      <dd
        className={`mt-1 break-words text-base font-semibold leading-snug sm:text-lg ${
          empty
            ? "text-[var(--muted)] font-medium italic"
            : "text-[var(--foreground)]"
        }`}
      >
        {empty ? "Não informado" : value}
      </dd>
    </div>
  );
}

function formatAddressLine(values: Record<string, unknown>): string {
  const street = stringValue(values, "street");
  const number = stringValue(values, "addressNumber");
  const complement = stringValue(values, "complement");
  const unit = stringValue(values, "unit");
  const neighborhood = stringValue(values, "neighborhood");
  const city = stringValue(values, "city");
  const state = stringValue(values, "state");
  const postalCode = stringValue(values, "postalCode");

  const line1 = [street, number].filter(Boolean).join(", ");
  const line2 = [complement, unit].filter(Boolean).join(" · ");
  const line3 = [neighborhood, city, state].filter(Boolean).join(" — ");
  const cep = postalCode
    ? postalCode.length === 8
      ? `${postalCode.slice(0, 5)}-${postalCode.slice(5)}`
      : postalCode
    : "";

  return [line1, line2, line3, cep ? `CEP ${cep}` : ""]
    .filter(Boolean)
    .join(" · ");
}

type PersonReviewProps = {
  values: Record<string, unknown>;
  onRegisterHandlers: (handlers: PersonalContactFormHandlers | null) => void;
};

export function UserApprovalPersonDataReview({
  values,
  onRegisterHandlers,
}: PersonReviewProps) {
  useEffect(() => {
    onRegisterHandlers({
      validate: async () => true,
      submit: (onValid) => {
        onValid();
      },
    });
    return () => onRegisterHandlers(null);
  }, [onRegisterHandlers]);

  const maritalLabel = labelForOption(
    MARITAL_STATUS_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
    })),
    stringValue(values, "maritalStatus"),
  );
  const cpf =
    stringValue(values, "cpf") ||
    (String(values["document.type"] ?? "") === "cpf"
      ? stringValue(values, "document.number")
      : "");
  const rg =
    stringValue(values, "rg") ||
    (String(values["document.type"] ?? "") === "rg"
      ? stringValue(values, "document.number")
      : "");
  const addressLine = formatAddressLine(values);

  return (
    <div className="grid gap-4">
      <FormStageBlock
        title="Dados pessoais"
        description="Conferência visual antes da aprovação."
        surface="card"
        className="!p-4 sm:!p-5"
      >
        <dl className="grid gap-3 sm:grid-cols-2">
          <DataField
            label="Nome completo"
            value={fullNameFormValueFromItem(values)}
            wide
          />
          <DataField
            label="Data de nascimento"
            value={displayValue(
              stringValue(values, "birthDate"),
              formatIsoDateForDisplay,
            )}
          />
          <DataField
            label="CPF"
            value={displayValue(cpf, formatCpf)}
          />
          <DataField label="RG" value={displayValue(rg, formatRg)} />
          <DataField label="Estado civil" value={maritalLabel} />
          <DataField label="Profissão" value={stringValue(values, "profession")} />
        </dl>
      </FormStageBlock>

      <FormStageBlock title="Contato" surface="card" className="!p-4 sm:!p-5">
        <dl className="grid gap-3 sm:grid-cols-2">
          <DataField
            label="Telefone"
            value={displayValue(stringValue(values, "phone"), formatPhoneNumber)}
          />
          <DataField label="E-mail" value={stringValue(values, "email")} />
        </dl>
      </FormStageBlock>

      <FormStageBlock title="Endereço" surface="card" className="!p-4 sm:!p-5">
        <dl className="grid gap-3 sm:grid-cols-2">
          <DataField label="Resumo" value={addressLine} wide />
          <DataField
            label="CEP"
            value={displayValue(stringValue(values, "postalCode"), (cep) =>
              cep.length === 8 ? `${cep.slice(0, 5)}-${cep.slice(5)}` : cep,
            )}
          />
          <DataField label="Cidade" value={stringValue(values, "city")} />
          <DataField label="UF" value={stringValue(values, "state")} />
        </dl>
      </FormStageBlock>
    </div>
  );
}

type GuardianReviewProps = {
  values: Record<string, unknown>;
  people: Array<CrudOption & { hasUser: boolean }>;
  relationshipOptions: CrudOption[];
  onRegisterHandlers: (
    handlers: { validate: () => Promise<boolean> } | null,
  ) => void;
};

export function UserApprovalGuardianDataReview({
  values,
  people,
  relationshipOptions,
  onRegisterHandlers,
}: GuardianReviewProps) {
  useEffect(() => {
    onRegisterHandlers({ validate: async () => true });
    return () => onRegisterHandlers(null);
  }, [onRegisterHandlers]);

  const guardianId = stringValue(values, "guardianId");
  const isNew = guardianId === NEW_GUARDIAN_OPTION;
  const linkedLabel = labelForOption(people, guardianId);

  return (
    <div className="grid gap-4">
      <FormStageBlock title="Responsável" surface="card" className="!p-4 sm:!p-5">
        <dl className="grid gap-3 sm:grid-cols-2">
          <DataField
            label="Pessoa responsável"
            value={
              !guardianId
                ? ""
                : isNew
                  ? "Novo responsável (dados abaixo)"
                  : linkedLabel
            }
            wide
          />
          <DataField
            label="Parentesco"
            value={labelForOption(
              relationshipOptions,
              stringValue(values, "guardianRelationship"),
            )}
          />
        </dl>
      </FormStageBlock>

      {isNew ? (
        <FormStageBlock
          title="Dados do novo responsável"
          surface="card"
          className="!p-4 sm:!p-5"
        >
          <dl className="grid gap-3 sm:grid-cols-2">
            <DataField
              label="Nome completo"
              value={stringValue(values, "guardian.fullName")}
              wide
            />
            <DataField
              label="Data de nascimento"
              value={displayValue(
                stringValue(values, "guardian.birthDate"),
                formatIsoDateForDisplay,
              )}
            />
            <DataField
              label="Telefone"
              value={displayValue(
                stringValue(values, "guardian.phone"),
                formatPhoneNumber,
              )}
            />
            <DataField
              label="E-mail"
              value={stringValue(values, "guardian.email")}
            />
            <DataField
              label="Nome de usuário"
              value={stringValue(values, "guardian.username")}
            />
          </dl>
        </FormStageBlock>
      ) : null}
    </div>
  );
}