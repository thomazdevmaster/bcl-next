"use client";

import { FormStageBlock } from "@/components/forms/FormStageBlock";

type Props = {
  enrollmentNumber?: string | null;
};

export function AssociateRegistrationExtras({ enrollmentNumber }: Props) {
  return (
    <FormStageBlock
      title="Associação"
      description="Ao avançar desta etapa, a pessoa e o cadastro de associado são criados com categoria Em admissão e data de hoje."
    >
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Categoria
          </dt>
          <dd className="font-medium">Em admissão</dd>
        </div>
        {enrollmentNumber ? (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              Nº de inscrição reservado
            </dt>
            <dd className="font-mono font-medium">{enrollmentNumber}</dd>
          </div>
        ) : (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              Nº de inscrição
            </dt>
            <dd className="text-[var(--muted)]">
              Gerado ao salvar o primeiro rascunho
            </dd>
          </div>
        )}
      </dl>
    </FormStageBlock>
  );
}