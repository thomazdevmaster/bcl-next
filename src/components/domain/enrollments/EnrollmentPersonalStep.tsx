"use client";

import { Controller, useFormContext } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { BRAZILIAN_STATES } from "@/domains/people/structuredAddress";
import { formatCpf, formatRg, personFullName, type Person } from "@/domains/people/types";
import { formatPhoneNumber } from "@/domains/people/formatting";
import { formatPostalCode } from "@/domains/people/cep";
import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

import {
  EMPTY_SELECT_OPTION,
  EnrollmentSelectField,
} from "./EnrollmentSelectField";

type Props = {
  people: Person[];
  readOnly?: boolean;
  hideExistingPersonLink?: boolean;
};

export function EnrollmentPersonalStep({
  people,
  readOnly = false,
  hideExistingPersonLink = false,
}: Props) {
  const peopleOptions = [
    EMPTY_SELECT_OPTION,
    ...people.map((person) => ({
      value: String(person.id),
      label: personFullName(person),
      icon: "person",
    })),
  ];
  const stateOptions = [
    EMPTY_SELECT_OPTION,
    ...BRAZILIAN_STATES.map((state) => ({
      value: state,
      label: state,
      icon: "map",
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
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="rg"
          label="RG"
          disabled={readOnly}
          formatValue={formatRg}
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="postalCode"
          label="CEP"
          disabled={readOnly}
          inputMode="numeric"
          formatValue={formatPostalCode}
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="street"
          label="Logradouro"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="addressNumber"
          label="Número"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="complement"
          label="Complemento"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="unit"
          label="Unidade"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="neighborhood"
          label="Bairro"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <FormStageField<EnrollmentDraftPayload>
          name="city"
          label="Cidade"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <EnrollmentSelectField
          name="state"
          label="UF"
          options={stateOptions}
          disabled={readOnly}
          optionalMessage="Opcional."
        />
      </div>
      <div className="mt-5 grid gap-3">
        <FlagCheckbox name="isMusician" label="Músico" icon="music_note" disabled={readOnly} />
        <FlagCheckbox name="isStudent" label="Aluno" icon="school" disabled={readOnly} />
        <FlagCheckbox name="createUser" label="Usuário do sistema" icon="manage_accounts" disabled={readOnly} />
      </div>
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
