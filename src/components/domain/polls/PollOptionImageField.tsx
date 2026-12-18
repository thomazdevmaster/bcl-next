"use client";

import Image from "next/image";
import { useId, useState } from "react";
import {
  type FieldPath,
  type FieldValues,
  useFormContext,
} from "react-hook-form";

import { uploadMediaFile } from "@/lib/uploadMedia";
import { userFacingError } from "@/lib/userMessages";

type Props<TFieldValues extends FieldValues> = {
  name: FieldPath<TFieldValues>;
  disabled?: boolean;
};

export function PollOptionImageField<TFieldValues extends FieldValues>({
  name,
  disabled = false,
}: Props<TFieldValues>) {
  const inputId = useId();
  const { setValue, watch } = useFormContext<TFieldValues>();
  const imageUrl = String(watch(name) ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[200px] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--muted)]/20">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            unoptimized
            sizes="200px"
            className="object-cover"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center text-xs text-[var(--muted)]"
            aria-hidden
          >
            Sem imagem
          </div>
        )}
      </div>
      <label
        htmlFor={inputId}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-medium ${
          disabled || uploading ? "pointer-events-none opacity-60" : "cursor-pointer"
        }`}
      >
        <span className="material-icons text-lg" aria-hidden="true">
          image
        </span>
        {uploading ? "Enviando…" : imageUrl ? "Trocar imagem" : "Adicionar imagem"}
        <input
          id={inputId}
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
            void uploadMediaFile(file)
              .then((url) => {
                setValue(name, url as TFieldValues[typeof name], {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                });
              })
              .catch((reason: unknown) => {
                setUploadError(userFacingError(reason));
              })
              .finally(() => setUploading(false));
          }}
        />
      </label>
      {imageUrl ? (
        <button
          type="button"
          className="min-h-11 text-sm text-[var(--destructive)]"
          disabled={disabled || uploading}
          onClick={() =>
            setValue(name, "" as TFieldValues[typeof name], {
              shouldDirty: true,
              shouldTouch: true,
            })
          }
        >
          Remover imagem
        </button>
      ) : null}
      {uploadError ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {uploadError}
        </p>
      ) : null}
      <p className="text-xs text-[var(--muted)]">
        Opcional. JPG, PNG, WebP ou GIF; exibida em tamanho padronizado.
      </p>
    </div>
  );
}