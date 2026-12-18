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
  imageUrlName: FieldPath<TFieldValues>;
  audioUrlName: FieldPath<TFieldValues>;
  disabled?: boolean;
};

export function PollOptionMediaField<TFieldValues extends FieldValues>({
  imageUrlName,
  audioUrlName,
  disabled = false,
}: Props<TFieldValues>) {
  const imageInputId = useId();
  const audioInputId = useId();
  const { setValue, watch } = useFormContext<TFieldValues>();
  const imageUrl = String(watch(imageUrlName) ?? "");
  const audioUrl = String(watch(audioUrlName) ?? "");
  const [uploading, setUploading] = useState<"image" | "audio" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const upload = (
    kind: "image" | "audio",
    file: File,
    target: FieldPath<TFieldValues>,
    clearOther: FieldPath<TFieldValues>,
  ) => {
    setUploadError(null);
    setUploading(kind);
    void uploadMediaFile(file)
      .then((url) => {
        setValue(target, url as TFieldValues[typeof target], {
          shouldDirty: true,
          shouldTouch: true,
          shouldValidate: true,
        });
        setValue(clearOther, "" as TFieldValues[typeof clearOther], {
          shouldDirty: true,
          shouldTouch: true,
        });
      })
      .catch((reason: unknown) => {
        setUploadError(userFacingError(reason));
      })
      .finally(() => setUploading(null));
  };

  return (
    <div className="flex flex-col gap-3">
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
        ) : audioUrl ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-3">
            <span className="material-icons text-3xl text-[var(--primary)]" aria-hidden>
              graphic_eq
            </span>
            <audio
              controls
              preload="metadata"
              className="w-full max-w-full"
              src={audioUrl}
            >
              Áudio da alternativa
            </audio>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center px-2 text-center text-xs text-[var(--muted)]">
            Sem imagem ou áudio
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <label
          htmlFor={imageInputId}
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-medium ${
            disabled || uploading
              ? "pointer-events-none opacity-60"
              : "cursor-pointer"
          }`}
        >
          <span className="material-icons text-lg" aria-hidden>
            image
          </span>
          {uploading === "image"
            ? "Enviando…"
            : imageUrl
              ? "Trocar imagem"
              : "Imagem"}
          <input
            id={imageInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            disabled={disabled || uploading != null}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) upload("image", file, imageUrlName, audioUrlName);
            }}
          />
        </label>

        <label
          htmlFor={audioInputId}
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-medium ${
            disabled || uploading
              ? "pointer-events-none opacity-60"
              : "cursor-pointer"
          }`}
        >
          <span className="material-icons text-lg" aria-hidden>
            mic
          </span>
          {uploading === "audio"
            ? "Enviando…"
            : audioUrl
              ? "Trocar áudio"
              : "Áudio"}
          <input
            id={audioInputId}
            type="file"
            accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/webm"
            className="sr-only"
            disabled={disabled || uploading != null}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) upload("audio", file, audioUrlName, imageUrlName);
            }}
          />
        </label>
      </div>

      {imageUrl || audioUrl ? (
        <button
          type="button"
          className="min-h-11 text-sm text-[var(--destructive)]"
          disabled={disabled || uploading != null}
          onClick={() => {
            setValue(imageUrlName, "" as TFieldValues[typeof imageUrlName], {
              shouldDirty: true,
              shouldTouch: true,
            });
            setValue(audioUrlName, "" as TFieldValues[typeof audioUrlName], {
              shouldDirty: true,
              shouldTouch: true,
            });
          }}
        >
          Remover mídia
        </button>
      ) : null}

      {uploadError ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {uploadError}
        </p>
      ) : null}
      <p className="text-xs text-[var(--muted)]">
        Opcional: uma imagem ou um áudio por alternativa (MP3, M4A, WAV, OGG ou
        WebM; até 25 MB). A prévia usa o mesmo enquadramento.
      </p>
    </div>
  );
}