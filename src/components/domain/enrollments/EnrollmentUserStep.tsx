"use client";

import { Controller, useFormContext } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { ENROLLMENT_SECRETARY_ROLES } from "@/domains/enrollments/defaults";
import type { EnrollmentDraftPayload, EnrollmentRole } from "@/domains/enrollments/types";

const ROLE_LABEL: Record<EnrollmentRole, string> = {
  musico: "Músico",
  aluno: "Aluno",
  socio: "Sócio",
  amigos: "Amigos",
};

export function EnrollmentUserStep({
  readOnly = false,
  allowExtraRoles = false,
}: {
  readOnly?: boolean;
  allowExtraRoles?: boolean;
}) {
  const { control } = useFormContext<EnrollmentDraftPayload>();
  return (
    <FormStageBlock
      title="Usuário"
      description={
        allowExtraRoles
          ? "A conta será criada ou atualizada com os papéis marcados."
          : "A secretaria pode atribuir apenas músico, aluno, sócio e amigos."
      }
    >
      <FormStageField<EnrollmentDraftPayload>
        name="username"
        label="Nome de usuário"
        disabled={readOnly}
        optionalMessage="Se vazio, o sistema gera a partir do nome."
        autoComplete="username"
      />
      <Controller
        name="roles"
        control={control}
        render={({ field, fieldState }) => (
          <FormFieldValidationShell
            label="Papéis"
            name={field.name}
            required
            value={field.value.join(",")}
            state={
              fieldState.error
                ? "invalid"
                : field.value.length > 0
                  ? "valid"
                  : "warning"
            }
            message={fieldState.error?.message}
            renderControl={() => (
              <div className="grid gap-3">
                {ENROLLMENT_SECRETARY_ROLES.map((role) => (
                  <IconCheckbox
                    key={role}
                    checked={field.value.includes(role)}
                    icon="badge"
                    label={ROLE_LABEL[role]}
                    disabled={readOnly}
                    onChange={(checked) => {
                      field.onChange(
                        checked
                          ? [...field.value, role]
                          : field.value.filter((item) => item !== role),
                      );
                    }}
                  />
                ))}
              </div>
            )}
          />
        )}
      />
    </FormStageBlock>
  );
}
