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
  variant = "enrollment",
}: {
  readOnly?: boolean;
  allowExtraRoles?: boolean;
  variant?: "enrollment" | "associate-secretary";
}) {
  const { control } = useFormContext<EnrollmentDraftPayload>();
  const isAssociate = variant === "associate-secretary";

  return (
    <FormStageBlock
      title="Usuário"
      description={
        isAssociate
          ? "Os papéis da conta espelham as marcações desta etapa (músico, aluno, sócio e amigos) e não podem ser alterados aqui."
          : allowExtraRoles
            ? "A conta será criada ou atualizada com os papéis marcados."
            : "A secretaria pode atribuir apenas músico, aluno, sócio e amigos."
      }
    >
      <FormStageField<EnrollmentDraftPayload>
        name="username"
        label="Nome de usuário"
        disabled={readOnly}
        optionalMessage={
          isAssociate
            ? "Opcional. Se vazio, o sistema usa primeironome.ultimonome. Precisa ser único — o login admin é da conta administrativa do seed."
            : "Se vazio, o sistema gera a partir do nome."
        }
        autoComplete="username"
      />
      {isAssociate ? (
        <>
          <FormStageField<EnrollmentDraftPayload>
            name="password"
            label="Senha inicial"
            type="password"
            required
            disabled={readOnly}
            autoComplete="new-password"
          />
          <FormStageField<EnrollmentDraftPayload>
            name="confirmPassword"
            label="Confirmar senha"
            type="password"
            required
            disabled={readOnly}
            autoComplete="new-password"
          />
        </>
      ) : null}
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
                {ENROLLMENT_SECRETARY_ROLES.map((role) => {
                  const locked = isAssociate;
                  return (
                    <IconCheckbox
                      key={role}
                      checked={field.value.includes(role)}
                      icon="badge"
                      label={ROLE_LABEL[role]}
                      disabled={readOnly || locked}
                      onChange={(checked) => {
                        if (locked) return;
                        field.onChange(
                          checked
                            ? [...field.value, role]
                            : field.value.filter((item) => item !== role),
                        );
                      }}
                    />
                  );
                })}
              </div>
            )}
          />
        )}
      />
    </FormStageBlock>
  );
}