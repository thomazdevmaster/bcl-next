"use client";

import { type ReactNode } from "react";
import {
  type FieldPath,
  type FieldValues,
  useController,
  useFormContext,
} from "react-hook-form";

import {
  resolveFieldMessage,
  resolveFieldValidationState,
} from "@/components/forms/formStageFieldState";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";

const options = [
  { value: "internal" as const, label: "Interna" },
  { value: "public" as const, label: "Pública" },
];

export function FormStageVisibilityField<TFieldValues extends FieldValues>({
  name,
  label = "Visibilidade",
  required = true,
  disabled,
  className,
  infoMessage,
}: {
  name: FieldPath<TFieldValues>;
  label?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  infoMessage?: ReactNode;
}) {
  const {
    control,
    formState: { isSubmitted },
  } = useFormContext<TFieldValues>();
  const { field, fieldState } = useController({ control, name });
  const value = field.value === "public" ? "public" : "internal";
  const state = resolveFieldValidationState({
    hasError: Boolean(fieldState.error),
    untouchedGeneratedValue: false,
    emptyOptionalField: false,
    hasOptionalMessage: false,
    hasBeenValidated:
      fieldState.isDirty || fieldState.isTouched || isSubmitted,
    hasValue: true,
  });
  const message = resolveFieldMessage({
    errorMessage: fieldState.error?.message,
    state,
    infoMessage,
    untouchedGeneratedValue: false,
  });

  return (
    <FormFieldValidationShell
      className={className}
      label={label}
      name={field.name}
      required={required}
      disabled={disabled}
      state={state}
      message={message}
      labelForControl={false}
      renderControl={({ id, labelId, describedBy, invalid }) => (
        <div
          id={id}
          role="radiogroup"
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className="flex min-h-11 flex-wrap gap-2"
        >
          {options.map((option) => {
            const selected = value === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-5 ${
                  selected
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--foreground)]"
                    : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:border-[var(--primary)]/40"
                }`}
                onClick={() => {
                  field.onChange(option.value);
                  field.onBlur();
                }}
              >
                <span
                  className={`material-icons text-lg ${selected ? "text-[var(--primary)]" : ""}`}
                  aria-hidden
                >
                  {selected ? "radio_button_checked" : "radio_button_unchecked"}
                </span>
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    />
  );
}