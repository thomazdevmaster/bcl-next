"use client";

import { useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { uploadMediaFile } from "@/lib/uploadMedia";
import { userFacingError } from "@/lib/userMessages";

const buttonMotion =
  "transition-[transform,opacity] duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100";

export function AssetUrlControl({
  id,
  describedBy,
  invalid,
  className,
  value,
  accept,
  placeholder,
  disabled,
  onBlur,
  onChange,
  onUploadError,
  layout = "urlFirst",
  requirementsText,
  validateFileBeforeUpload,
}: {
  id: string;
  describedBy?: string;
  invalid?: boolean;
  className: string;
  value: string;
  accept: string;
  placeholder?: string;
  disabled: boolean;
  onBlur: () => void;
  onChange: (value: string) => void;
  onUploadError: (message: string) => void;
  layout?: "urlFirst" | "fileFirst";
  /** Dimensões e tamanho máximo exibidos junto ao envio. */
  requirementsText?: string;
  validateFileBeforeUpload?: (file: File) => void | Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputId = `${id}-file`;

  const fileRow = !disabled ? (
    <div className="flex flex-wrap items-center gap-3">
      <input
        id={fileInputId}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={uploading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setUploading(true);
          Promise.resolve()
            .then(() => validateFileBeforeUpload?.(file))
            .then(() => uploadMediaFile(file))
            .then((url) => onChange(url))
            .catch((reason: unknown) => {
              onUploadError(userFacingError(reason));
            })
            .finally(() => setUploading(false));
        }}
      />
      <button
        type="button"
        disabled={uploading}
        className={`btn-outline-primary inline-flex min-h-11 items-center px-4 text-sm ${buttonMotion}`}
        onClick={() => document.getElementById(fileInputId)?.click()}
      >
        {uploading ? (
          <MusicLoader compact label="Enviando…" />
        ) : (
          "Enviar arquivo"
        )}
      </button>
      <span className="text-sm text-[var(--muted)]">
        {layout === "fileFirst"
          ? "ou cole o endereço da imagem abaixo"
          : "ou cole o endereço no campo acima"}
      </span>
      {requirementsText ? (
        <p className="w-full text-sm text-[var(--muted)]">{requirementsText}</p>
      ) : null}
    </div>
  ) : null;

  const urlInput = (
    <input
      id={id}
      type="text"
      value={value}
      readOnly={disabled}
      placeholder={placeholder}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={className}
      onBlur={onBlur}
      onChange={(event) => onChange(event.target.value)}
    />
  );

  return (
    <div className="space-y-2">
      {layout === "fileFirst" ? (
        <>
          {fileRow}
          {urlInput}
        </>
      ) : (
        <>
          {urlInput}
          {fileRow}
        </>
      )}
    </div>
  );
}