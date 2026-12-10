"use client";

import {
  type InputHTMLAttributes,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import {
  type FieldPath,
  type FieldPathByValue,
  type FieldValues,
  useController,
  useFormContext,
} from "react-hook-form";

import { IconCalendar } from "../shared/IconCalendar";
import {
  resolveFieldMessage,
  resolveFieldValidationState,
} from "./formStageFieldState";
import { FormFieldValidationShell } from "./validations/FormFieldValidationShell";

export type FormStageFieldType =
  | InputHTMLAttributes<HTMLInputElement>["type"]
  | "textarea";

export type FormStageFieldProps<TFieldValues extends FieldValues> = {
  name: FieldPathByValue<TFieldValues, string>;
  label: ReactNode;
  type?: FormStageFieldType;
  wide?: boolean;
  rows?: number;
  calendarVariant?: "date" | "date-time";
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  step?: InputHTMLAttributes<HTMLInputElement>["step"];
  className?: string;
  infoMessage?: ReactNode;
  optionalMessage?: ReactNode;
  validatedOnOpen?: boolean;
  initialValueWarning?: ReactNode;
  visibilityLabel?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  autoCapitalize?: string;
  spellCheck?: boolean;
  minLength?: number;
  max?: string;
  maxLength?: number;
  formatValue?: (value: string) => string;
  validateOnChange?: FieldPath<TFieldValues> | FieldPath<TFieldValues>[];
  validateOnMount?: boolean;
  /** Quando "blur", `onEdit` só roda ao sair do campo (menos re-render no pai). */
  syncParentOn?: "change" | "blur";
  onEdit?: () => void;
};

export function FormStageField<TFieldValues extends FieldValues>({
  name,
  label,
  type = "text",
  calendarVariant = "date",
  placeholder,
  autoComplete,
  required = true,
  disabled,
  readOnly,
  step,
  className,
  wide = false,
  rows = 4,
  infoMessage,
  optionalMessage,
  validatedOnOpen = false,
  initialValueWarning,
  visibilityLabel,
  inputMode,
  autoCapitalize,
  spellCheck,
  minLength,
  max,
  maxLength,
  formatValue,
  validateOnChange,
  validateOnMount = false,
  syncParentOn = "change",
  onEdit,
}: FormStageFieldProps<TFieldValues>) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [validatedOnMount, setValidatedOnMount] = useState(false);
  const {
    control,
    formState: { isSubmitted },
    trigger,
  } = useFormContext<TFieldValues>();
  const { field, fieldState } = useController({ control, name });
  const value =
    typeof field.value === "string"
      ? field.value
      : field.value == null
        ? ""
        : String(field.value);
  const hasValue = value.trim().length > 0;
  const isTextarea = type === "textarea";
  const isPassword = type === "password";
  const inputType =
    isTextarea ? "text" : isPassword && passwordVisible ? "text" : type;
  const fieldClassName = [className, wide ? "md:col-span-2" : ""]
    .filter(Boolean)
    .join(" ");
  const untouchedGeneratedValue =
    !fieldState.isDirty && hasValue && initialValueWarning != null;
  const emptyOptionalField = !required && !hasValue;
  useEffect(() => {
    if (!validateOnMount || !hasValue) return;
    void trigger(name).then(() => setValidatedOnMount(true));
  }, [hasValue, name, trigger, validateOnMount]);
  const state = resolveFieldValidationState({
    hasError: Boolean(fieldState.error),
    untouchedGeneratedValue,
    emptyOptionalField,
    hasOptionalMessage: optionalMessage != null,
    hasBeenValidated:
      fieldState.isDirty ||
      fieldState.isTouched ||
      isSubmitted ||
      validatedOnOpen ||
      validatedOnMount,
    hasValue,
  });
  const message = resolveFieldMessage({
    errorMessage: fieldState.error?.message,
    state,
    initialValueWarning,
    optionalMessage,
    infoMessage,
    untouchedGeneratedValue,
  });

  const handleChange = (rawValue: string) => {
    field.onChange(formatValue ? formatValue(rawValue) : rawValue);
    if (syncParentOn === "change") onEdit?.();
    if (validateOnChange) void trigger(validateOnChange);
  };

  const handleBlur = () => {
    field.onBlur();
    if (syncParentOn === "blur") onEdit?.();
  };

  const visibilityTarget =
    visibilityLabel ??
    (typeof label === "string" ? label.toLowerCase() : "campo");

  return (
    <FormFieldValidationShell
      className={fieldClassName || undefined}
      label={label}
      name={field.name}
      type={inputType}
      placeholder={placeholder}
      autoComplete={autoComplete}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      step={step}
      minLength={minLength}
      max={max}
      maxLength={maxLength}
      inputMode={inputMode}
      autoCapitalize={autoCapitalize}
      spellCheck={spellCheck}
      value={value}
      onValueChange={handleChange}
      onBlur={handleBlur}
      inputRef={field.ref}
      renderControl={
        isTextarea
          ? (control) => (
              <textarea
                ref={field.ref}
                id={control.id}
                name={field.name}
                rows={rows}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required={required}
                disabled={disabled}
                readOnly={readOnly}
                minLength={minLength}
                maxLength={maxLength}
                spellCheck={spellCheck}
                aria-describedby={control.describedBy}
                aria-invalid={control.invalid || undefined}
                value={value}
                onChange={(event) => handleChange(event.target.value)}
                onBlur={handleBlur}
                className={`${control.className} min-h-28 resize-y`}
              />
            )
          : type === "date" ||
              (type === "datetime-local" && calendarVariant === "date-time")
            ? (control) => {
                const { statusIconTone, ...calendarControl } = control;
                return (
                  <IconCalendar
                    {...calendarControl}
                    iconToneClassName={statusIconTone}
                    value={value}
                    onValueChange={handleChange}
                    onBlur={handleBlur}
                    inputRef={field.ref}
                    label={typeof label === "string" ? label : "data"}
                    placeholder={placeholder}
                    max={max}
                    disabled={disabled}
                    readOnly={readOnly}
                    required={required}
                    variant={calendarVariant}
                  />
                );
              }
            : undefined
      }
      state={state}
      message={message}
      endAdornment={
        isPassword ? (
          <button
            type="button"
            aria-label={`${passwordVisible ? "Ocultar" : "Mostrar"} ${visibilityTarget}`}
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible((visible) => !visible)}
            className="inline-flex size-11 items-center justify-center rounded-r-xl text-[var(--muted)] transition-[color,transform] duration-150 ease-out hover:text-[var(--foreground)] active:scale-95 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <span
              key={passwordVisible ? "visible" : "hidden"}
              aria-hidden="true"
              className="material-icons text-xl transition-[opacity,transform] duration-150 ease-out starting:scale-90 starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:scale-100 motion-reduce:starting:opacity-100"
            >
              {passwordVisible ? "visibility_off" : "visibility"}
            </span>
          </button>
        ) : undefined
      }
    />
  );
}
