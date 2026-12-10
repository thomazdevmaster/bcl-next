"use client";

import { type ReactNode } from "react";
import {
  type FieldPathByValue,
  type FieldValues,
  useController,
  useFormContext,
} from "react-hook-form";

import { AssetUrlControl } from "@/components/forms/AssetUrlControl";
import {
  resolveFieldMessage,
  resolveFieldValidationState,
} from "@/components/forms/formStageFieldState";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";

export type FormStageAssetFieldProps<TFieldValues extends FieldValues> = {
  name: FieldPathByValue<TFieldValues, string>;
  label: ReactNode;
  accept?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  infoMessage?: ReactNode;
  optionalMessage?: ReactNode;
  validatedOnOpen?: boolean;
  wide?: boolean;
  layout?: "urlFirst" | "fileFirst";
};

export function FormStageAssetField<TFieldValues extends FieldValues>({
  name,
  label,
  accept = "image/*",
  placeholder = "https://… ou envie um arquivo",
  required = false,
  disabled,
  className,
  infoMessage,
  optionalMessage,
  validatedOnOpen = false,
  layout = "urlFirst",
}: FormStageAssetFieldProps<TFieldValues>) {
  const {
    control,
    formState: { isSubmitted },
    setError,
    clearErrors,
  } = useFormContext<TFieldValues>();
  const { field, fieldState } = useController({ control, name });
  const value =
    typeof field.value === "string"
      ? field.value
      : field.value == null
        ? ""
        : String(field.value);
  const hasValue = value.trim().length > 0;
  const emptyOptionalField = !required && !hasValue;
  const state = resolveFieldValidationState({
    hasError: Boolean(fieldState.error),
    untouchedGeneratedValue: false,
    emptyOptionalField,
    hasOptionalMessage: optionalMessage != null,
    hasBeenValidated:
      fieldState.isDirty ||
      fieldState.isTouched ||
      isSubmitted ||
      validatedOnOpen,
    hasValue,
  });
  const message = resolveFieldMessage({
    errorMessage: fieldState.error?.message,
    state,
    optionalMessage,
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
      renderControl={(controlProps) => (
        <AssetUrlControl
          id={controlProps.id}
          describedBy={controlProps.describedBy}
          invalid={controlProps.invalid}
          className={controlProps.className}
          value={value}
          accept={accept}
          placeholder={placeholder}
          disabled={Boolean(disabled)}
          onBlur={() => field.onBlur()}
          onChange={(next) => {
            clearErrors(name);
            field.onChange(next);
          }}
          onUploadError={(uploadMessage) => {
            setError(name, { type: "validate", message: uploadMessage });
          }}
          layout={layout}
        />
      )}
    />
  );
}