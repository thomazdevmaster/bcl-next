"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { formatPhoneNumber } from "@/domains/people/formatting";
import {
  GUARDIAN_RELATIONSHIP_LABEL,
  personFullName,
  type Person,
} from "@/domains/people/types";
import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

import {
  EMPTY_SELECT_OPTION,
  EnrollmentSelectField,
} from "./EnrollmentSelectField";

type Props = {
  people: Person[];
  readOnly?: boolean;
  /** Assistente da secretaria: pode avançar sem responsável e vincular depois. */
  deferAllowed?: boolean;
};

export function EnrollmentGuardianStep({
  people,
  readOnly = false,
  deferAllowed = false,
}: Props) {
  const { control } = useFormContext<EnrollmentDraftPayload>();
  const guardianId = useWatch({ control, name: "guardianId" });
  const peopleOptions = [
    EMPTY_SELECT_OPTION,
    ...people.map((person) => ({
      value: String(person.id),
      label: personFullName(person),
      icon: "person",
    })),
  ];
  const relationshipOptions = [
    EMPTY_SELECT_OPTION,
    ...Object.entries(GUARDIAN_RELATIONSHIP_LABEL).map(([value, label]) => ({
      value,
      label,
      icon: "family_restroom",
    })),
  ];
  const creatingNew = !guardianId;

  return (
    <FormStageBlock
      title="Responsável legal"
      description={
        deferAllowed
          ? "Menor de 18 anos. Informe o responsável agora ou deixe em branco e vincule depois em Associados → Vínculo menor/responsável. Sem vínculo, a conta fica só com papel amigos."
          : "O matriculado é menor de 18 anos. Escolha um cadastro existente ou informe um responsável novo."
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <EnrollmentSelectField
            name="guardianId"
            label="Pessoa responsável"
            options={peopleOptions}
            disabled={readOnly}
            optionalMessage="Deixe em Selecione… para cadastrar um responsável novo."
          />
        </div>
        <EnrollmentSelectField
          name="guardianRelationship"
          label="Parentesco"
          options={relationshipOptions}
          required
          disabled={readOnly}
        />
        {creatingNew ? (
          <>
            <FormStageField<EnrollmentDraftPayload>
              name="guardian.fullName"
              label="Nome completo do responsável"
              required
              disabled={readOnly}
            />
            <FormStageField<EnrollmentDraftPayload>
              name="guardian.birthDate"
              label="Nascimento do responsável"
              type="date"
              required
              disabled={readOnly}
            />
            <FormStageField<EnrollmentDraftPayload>
              name="guardian.phone"
              label="Telefone do responsável"
              required
              disabled={readOnly}
              inputMode="tel"
              formatValue={formatPhoneNumber}
            />
            <FormStageField<EnrollmentDraftPayload>
              name="guardian.email"
              label="E-mail do responsável"
              type="email"
              disabled={readOnly}
              optionalMessage="Opcional."
            />
          </>
        ) : null}
      </div>
    </FormStageBlock>
  );
}
