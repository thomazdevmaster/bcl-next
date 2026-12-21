"use client";

import Link from "next/link";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import type { Associate } from "@/domains/associates/types";

function associateLabel(row: Associate): string {
  const name =
    row.fullName?.trim() ||
    [row.firstName, row.lastName].filter(Boolean).join(" ").trim();
  return `${name} · ${row.enrollmentNumber ?? "—"}`;
}

import { EMPTY_SELECT_OPTION, EnrollmentSelectField } from "./EnrollmentSelectField";

type Props = {
  associates: Associate[];
  readOnly?: boolean;
};

export function EnrollmentAssociateStep({ associates, readOnly = false }: Props) {
  const options = [
    EMPTY_SELECT_OPTION,
    ...associates.map((row) => ({
      value: String(row.id),
      label: associateLabel(row),
      icon: "badge",
    })),
  ];

  return (
    <FormStageBlock
      title="Associado"
      description="Escolha o sócio já cadastrado. Pessoas novas precisam passar pelo cadastro de associado antes da matrícula."
    >
      <EnrollmentSelectField
        name="associateId"
        label="Associado"
        options={options}
        disabled={readOnly}
      />
      <p className="text-sm text-[var(--muted)]">
        Não encontrou?{" "}
        <Link
          href="/gestao/associados/novo?etapa=matricula&origem=matriculas"
          className="font-semibold text-[var(--primary)] underline-offset-2 hover:underline"
        >
          Cadastrar novo associado
        </Link>
        .
      </p>
    </FormStageBlock>
  );
}