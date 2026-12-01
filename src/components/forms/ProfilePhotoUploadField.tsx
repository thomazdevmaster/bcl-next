"use client";

import Image from "next/image";
import { useId, useState } from "react";
import {
  type FieldPath,
  type FieldValues,
  useFormContext,
  useFormState,
  useWatch,
} from "react-hook-form";

import {
  resolveFieldMessage,
  resolveFieldValidationState,
} from "@/components/forms/formStageFieldState";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { userFacingError } from "@/lib/userMessages";

type ProfilePhotoUploadFieldProps<TFieldValues extends FieldValues> = {
  name: FieldPath<TFieldValues>;
  label?: string;
  optionalMessage?: string;
  uploadFile: (file: File) => Promise<string>;
  disabled?: boolean;
};

export function ProfilePhotoUploadField<TFieldValues extends FieldValues>({
  name,
  label = "Foto",
  optionalMessage = "Opcional. JPG, PNG, WebP ou GIF; até 25 MB.",
  uploadFile,
  disabled = false,
}: ProfilePhotoUploadFieldProps<TFieldValues>) {
  const id = useId();
  const { control, setValue, trigger } = useFormContext<TFieldValues>();
  const photoUrl = String(useWatch({ control, name }) ?? "");
  const { errors } = useFormState({ control, name });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fieldError = errors[name as keyof typeof errors] as
    | { message?: string }
    | undefined;
  const hasValue = Boolean(photoUrl);
  const state = resolveFieldValidationState({
    hasError: Boolean(fieldError) || Boolean(uploadError),
    untouchedGeneratedValue: false,
    emptyOptionalField: !hasValue,
    hasOptionalMessage: Boolean(optionalMessage),
    hasBeenValidated: hasValue || Boolean(fieldError),
    hasValue,
  });
  const message = resolveFieldMessage({
    errorMessage: uploadError ?? fieldError?.message,
    state,
    optionalMessage,
  });

  return (
    <FormFieldValidationShell
      label={label}
      state={state}
      message={message}
      renderControl={({ describedBy, invalid, className }) => (
        <div
          className={`flex min-h-11 min-w-0 flex-col justify-center gap-2 ${className}`}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
        >
          <div className="flex min-w-0 items-center gap-3">
            <label
              htmlFor={id}
              className={`inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--ring)] ${
                invalid || uploadError
                  ? "border-[var(--destructive)] text-[var(--destructive)]"
                  : "btn-outline-primary"
              } ${disabled || uploading ? "pointer-events-none opacity-60" : ""}`}
            >
              <span className="material-icons text-lg" aria-hidden="true">
                {hasValue ? "refresh" : "upload"}
              </span>
              <span className="truncate">
                {uploading
                  ? "Enviando foto…"
                  : hasValue
                    ? "Trocar foto"
                    : "Selecionar foto"}
              </span>
              <input
                id={id}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                disabled={disabled || uploading}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setUploadError(null);
                  setUploading(true);
                  uploadFile(file)
                    .then(async (url) => {
                      setValue(name, url as TFieldValues[typeof name], {
                        shouldDirty: true,
                        shouldTouch: true,
                        shouldValidate: true,
                      });
                      await trigger(name);
                    })
                    .catch((reason: unknown) => {
                      setUploadError(userFacingError(reason));
                    })
                    .finally(() => setUploading(false));
                }}
              />
            </label>
            {hasValue ? (
              <Image
                src={photoUrl}
                alt="Prévia da foto enviada"
                width={64}
                height={64}
                unoptimized
                className="size-16 shrink-0 rounded-full border border-[var(--border)] object-cover"
              />
            ) : null}
          </div>
        </div>
      )}
    />
  );
}
