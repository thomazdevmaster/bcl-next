"use client";

import { useFormContext } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { formatPhoneNumber } from "@/domains/people/formatting";
import { formatPersonAddress } from "@/domains/people/structuredAddress";
import { formatCpf, formatRg } from "@/domains/people/types";
import type { AssociateRegistrationPayload } from "@/domains/associates/steps";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 border-b border-[var(--border)] py-2 sm:grid-cols-[10rem_1fr]">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
        {label}
      </dt>
      <dd className="text-sm text-[var(--foreground)]">{value || "—"}</dd>
    </div>
  );
}

export function AssociateRegistrationSummaryStep({
  enrollmentNumber,
  categoryName,
}: {
  enrollmentNumber?: string | null;
  categoryName?: string;
}) {
  const values = useFormContext<AssociateRegistrationPayload>().getValues();
  const address = formatPersonAddress(values);

  return (
    <div className="space-y-6">
      <FormStageBlock
        title="Resumo"
        description="Confira os dados antes de confirmar. A matrícula com documentos é feita depois, na secretaria."
      >
        <dl>
          <Row label="Inscrição" value={enrollmentNumber ?? "—"} />
          <Row label="Categoria" value={categoryName ?? "Em admissão"} />
          <Row label="Nome" value={values.fullName} />
          <Row label="Nascimento" value={values.birthDate} />
          <Row
            label="Telefone"
            value={values.phone ? formatPhoneNumber(values.phone) : ""}
          />
          <Row label="E-mail" value={values.email ?? ""} />
          <Row label="CPF" value={values.cpf ? formatCpf(values.cpf) : ""} />
          <Row label="RG" value={values.rg ? formatRg(values.rg) : ""} />
          <Row label="Endereço" value={address} />
          <Row label="Data de associação" value={values.registeredAt} />
        </dl>
      </FormStageBlock>
      {values.isMusician ? (
        <FormStageBlock title="Músico" surface="plain">
          <dl>
            <Row label="Naipe" value={values.musician?.section ?? ""} />
            <Row label="Instrumento" value={values.musician?.playedInstrumentId ?? ""} />
          </dl>
        </FormStageBlock>
      ) : null}
      {values.isStudent ? (
        <FormStageBlock title="Aluno" surface="plain">
          <dl>
            <Row
              label="Data de matrícula"
              value={values.student?.enrollmentDate ?? ""}
            />
            <Row label="Nível" value={values.student?.level ?? ""} />
          </dl>
        </FormStageBlock>
      ) : null}
      {values.createUser ? (
        <FormStageBlock title="Usuário" surface="plain">
          <dl>
            <Row label="Usuário" value={values.username || "(automático)"} />
            <Row
              label="Papéis"
              value={Array.isArray(values.roles) ? values.roles.join(", ") : ""}
            />
          </dl>
        </FormStageBlock>
      ) : null}
    </div>
  );
}