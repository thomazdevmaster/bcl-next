"use client";

import { Controller, useFormContext } from "react-hook-form";

import { FIELD_STATUS, type ValidationState } from "@/components/forms/core";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import {
  IconSelect,
  type IconSelectOption,
} from "@/components/shared/IconSelect";
import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

type Props = {
  name:
    | "existingPersonId"
    | "state"
    | "guardianId"
    | "guardianRelationship"
    | "musician.section"
    | "musician.experience"
    | "musician.defaultVoice"
    | "musician.playedInstrumentId"
    | "student.level";
  label: string;
  options: readonly IconSelectOption<string>[];
  required?: boolean;
  disabled?: boolean;
  optionalMessage?: string;
};

export function EnrollmentSelectField({
  name,
  label,
  options,
  required = false,
  disabled = false,
  optionalMessage,
}: Props) {
  const { control } = useFormContext<EnrollmentDraftPayload>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const empty = !field.value;
        const state: ValidationState = fieldState.error
          ? "invalid"
          : empty
            ? "warning"
            : "valid";
        const status = FIELD_STATUS[state];
        return (
          <FormFieldValidationShell
            label={label}
            name={field.name}
            required={required}
            disabled={disabled}
            value={field.value}
            onBlur={field.onBlur}
            state={state}
            message={
              fieldState.error?.message ??
              (empty
                ? (optionalMessage ??
                  (required ? `${label} é obrigatório.` : undefined))
                : undefined)
            }
            renderControl={({ id, describedBy, invalid }) => (
              <IconSelect
                id={id}
                label={label}
                options={options}
                value={field.value}
                disabled={disabled}
                required={required}
                invalid={invalid}
                describedBy={describedBy}
                onTriggerRef={field.ref}
                onBlur={field.onBlur}
                triggerClassName={`${status.border} pr-3`}
                onChange={field.onChange}
              />
            )}
          />
        );
      }}
    />
  );
}

export const EMPTY_SELECT_OPTION: IconSelectOption<string> = {
  value: "",
  label: "Selecione…",
  icon: "more_horiz",
};
