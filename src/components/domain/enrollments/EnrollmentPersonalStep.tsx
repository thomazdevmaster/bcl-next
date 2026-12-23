"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { StructuredAddressFields } from "@/components/forms/StructuredAddressFields";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { MINOR_GUARDIAN_LINK_PENDING_MESSAGE } from "@/domains/people/minorRegistration";
import {
  formatCpf,
  formatRg,
  isPersonUnderage,
  personFullName,
  type Person,
} from "@/domains/people/types";
import { formatPhoneNumber } from "@/domains/people/formatting";
import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

import {
  EMPTY_SELECT_OPTION,
  EnrollmentSelectField,
} from "./EnrollmentSelectField";

type Props = {
  people: Person[];
  readOnly?: boolean;
  hideExistingPersonLink?: boolean;
  /** Oculta músico/aluno/usuário (etapa de perfis no cadastro de associado). */
  hideRoleFlags?: boolean;
  /** Aviso de vínculo pendente quando a data indica menor (cadastro secretaria / matrícula). */
  showMinorGuardianPendingHint?: boolean;
};

export function EnrollmentPersonalStep({
  people,
  readOnly = false,
  hideExistingPersonLink = false,
  hideRoleFlags = false,
  showMinorGuardianPendingHint = false,
}: Props) {
  const birthDate = useWatch<EnrollmentDraftPayload, "birthDate">({
    name: "birthDate",
  });
  const minorHint =
    showMinorGuardianPendingHint &&
    birthDate &&
    isPersonUnderage(String(birthDate));

  const peopleOptions = [
    EMPTY_SELECT_OPTION,
    ...people.map((person) => ({
      value: String(person.id),
      label: personFullName(person),
      icon: "person",
    })),
  ];
  return (
    <FormStageBlock
      title="Dados pessoais"
      description="Marque o tipo de matrícula e preencha o cadastro. Vincule uma pessoa já existente para evitar duplicidade."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {!hideExistingPersonLink ? (
          <div className="sm:col-span-2">
            <EnrollmentSelectField
              name="existingPersonId"
              label="Vincular pessoa já cadastrada"
              options={peopleOptions}
              disabled={readOnly}
              optionalMessage="Opcional. Deixe vazio para criar um cadastro novo."
            />
          </div>
        ) : null}
        <FormStageField<EnrollmentDraftPayload>
          name="fullName"
          label="Nome completo"
          required
          disabled={readOnly}
          autoComplete="name"
        />
        <FormStageField<EnrollmentDraftPayload>
          name="birthDate"
          label="Data de nascimento"
          type="date"
          required
          disabled={readOnly}
          infoMessage={
            minorHint ? MINOR_GUARDIAN_LINK_PENDING_MESSAGE : undefined
          }
        />
        <FormStageField<EnrollmentDraftPayload>
          name="phone"
          label="Telefone"
          required
          disabled={readOnly}
          inputMode="tel"
          autoComplete="tel"
          formatValue={formatPhoneNumber}
        />
        <FormStageField<EnrollmentDraftPayload>
          name="email"
          label="E-mail"
          type="email"
          disabled={readOnly}
          autoComplete="email"
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="cpf"
          label="CPF"
          disabled={readOnly}
          inputMode="numeric"
          formatValue={formatCpf}
          optionalMessage={
            minorHint
              ? "Opcional para menores."
              : "Opcional."
          }
        />
        <FormStageField<EnrollmentDraftPayload>
          name="rg"
          label="RG"
          disabled={readOnly}
          formatValue={formatRg}
          optionalMessage="Opcional."
        />
        <StructuredAddressFields<EnrollmentDraftPayload>
          readOnly={readOnly}
          className="sm:col-span-2"
        />
      </div>
      {hideRoleFlags ? null : (
        <div className="mt-5 grid gap-3">
          <FlagCheckbox name="isMusician" label="Músico" icon="music_note" disabled={readOnly} />
          <FlagCheckbox name="isStudent" label="Aluno" icon="school" disabled={readOnly} />
          <FlagCheckbox
            name="createUser"
            label="Usuário do sistema"
            icon="manage_accounts"
            disabled={readOnly}
          />
        </div>
      )}
    </FormStageBlock>
  );
}

function FlagCheckbox({
  name,
  label,
  icon,
  disabled,
}: {
  name: "isMusician" | "isStudent" | "createUser";
  label: string;
  icon: string;
  disabled?: boolean;
}) {
  const { control } = useFormContext<EnrollmentDraftPayload>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormFieldValidationShell
          label={label}
          name={field.name}
          value={field.value ? "true" : ""}
          state={field.value ? "valid" : "warning"}
          renderControl={() => (
            <IconCheckbox
              checked={field.value}
              icon={icon}
              label={label}
              disabled={disabled}
              onChange={field.onChange}
            />
          )}
        />
      )}
    />
  );
}
