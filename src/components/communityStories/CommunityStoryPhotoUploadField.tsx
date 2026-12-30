"use client";

import Image from "next/image";
import { useId, useRef } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { postMediaSrc } from "@/lib/postMediaSrc";
import { portalImageShouldUnoptimize } from "@/lib/portalImageSrc";

export function CommunityStoryPhotoUploadField({
  inputId,
  photoUrls,
  uploading,
  maxPhotos,
  attachedCount,
  onPickFiles,
  onRemove,
}: {
  inputId: string;
  photoUrls: string[];
  uploading: boolean;
  maxPhotos: number;
  /** Total no relato (ex.: inclui fotos rejeitadas na edição). Padrão: `photoUrls.length`. */
  attachedCount?: number;
  onPickFiles: (files: FileList | null) => void;
  onRemove: (src: string) => void;
}) {
  const totalAttached = attachedCount ?? photoUrls.length;
  const atLimit = totalAttached >= maxPhotos;
  const canAdd = !uploading && !atLimit;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pickButtonId = useId();

  return (
    <FormFieldValidationShell
      name={inputId}
      label="Fotos"
      optionalMessage={`Opcional · até ${maxPhotos} imagens (JPG, PNG ou WebP)`}
      value={photoUrls.length > 0 ? String(photoUrls.length) : ""}
      state={photoUrls.length > 0 ? "valid" : "info"}
      labelForControl={false}
      renderControl={() => (
        <div className="flex flex-col gap-4 p-4">
          {photoUrls.length > 0 ? (
            <ul
              className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              aria-label="Fotos anexadas ao relato"
            >
              {photoUrls.map((src, index) => (
                <PhotoThumb
                  key={src}
                  src={src}
                  index={index}
                  onRemove={() => onRemove(src)}
                />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--muted)]">
              Ilustre seu relato com fotos do momento na banda. Toque no botão
              abaixo para escolher na galeria ou na pasta de imagens.
            </p>
          )}

          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              id={inputId}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-labelledby={pickButtonId}
              disabled={!canAdd}
              onChange={(event) => {
                onPickFiles(event.target.files);
                event.target.value = "";
              }}
            />
            <button
              id={pickButtonId}
              type="button"
              disabled={!canAdd}
              className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors sm:w-auto ${
                canAdd
                  ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_12%,var(--card))] text-[var(--primary)] hover:bg-[color-mix(in_srgb,var(--primary)_18%,var(--card))]"
                  : "cursor-not-allowed border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] opacity-60"
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <MusicLoader compact label="Enviando fotos…" />
              ) : (
                <>
                  <span className="material-icons text-xl" aria-hidden>
                    add_photo_alternate
                  </span>
                  {photoUrls.length === 0
                    ? "Adicionar fotos"
                    : atLimit
                      ? "Limite de fotos atingido"
                      : "Adicionar mais fotos"}
                </>
              )}
            </button>
            {photoUrls.length > 0 ? (
              <p className="text-xs text-[var(--muted)]">
                {totalAttached} de {maxPhotos} foto{maxPhotos === 1 ? "" : "s"}{" "}
                no relato.
                {uploading ? " Aguarde o envio terminar antes de salvar." : null}
              </p>
            ) : null}
          </div>
        </div>
      )}
    />
  );
}

function PhotoThumb({
  src,
  index,
  onRemove,
}: {
  src: string;
  index: number;
  onRemove: () => void;
}) {
  const resolved = postMediaSrc(src);
  return (
    <li className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={resolved}
          alt={`Foto ${index + 1} do relato`}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 45vw, 160px"
          unoptimized={portalImageShouldUnoptimize(resolved)}
        />
      </div>
      <button
        type="button"
        className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)]/95 text-[var(--foreground)] shadow-sm"
        aria-label={`Remover foto ${index + 1}`}
        onClick={onRemove}
      >
        <span className="material-icons text-lg" aria-hidden>
          close
        </span>
      </button>
    </li>
  );
}