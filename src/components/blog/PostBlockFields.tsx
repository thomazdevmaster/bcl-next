"use client";

import { useState, type ReactNode } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { MediaSourceField } from "@/components/blog/MediaSourceField";
import { RichTextEditor } from "@/components/blog/RichTextEditor";
import { youtubeIdFromInput } from "@/domains/media/blocks";
import { plainTextFromHtml } from "@/domains/media/richText";
import type {
  AlbumLayout,
  MediaSize,
  PostBlock,
  SectionLayout,
} from "@/domains/media/types";
import { uploadMediaFile } from "@/lib/uploadMedia";
import { userFacingError } from "@/lib/userMessages";

export function PostBlockFields({
  block,
  onChange,
  onError,
  lockMediaSources = false,
  footer,
}: {
  block: PostBlock;
  onChange: (block: PostBlock) => void;
  onError: (message: string) => void;
  /** Impede trocar URL de mídia (ex.: curadoria de relatos). */
  lockMediaSources?: boolean;
  footer?: ReactNode;
}) {
  const inputClass =
    "mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base";
  if (block.type === "text") {
    return (
      <>
        <RichTextEditor
          value={block.text}
          onChange={(text) => onChange({ ...block, text })}
        />
        {footer}
      </>
    );
  }
  if (block.type === "section") {
    return (
      <>
        <SectionFields
          block={block}
          onChange={onChange}
          onError={onError}
          lockMediaSources={lockMediaSources}
        />
        {footer}
      </>
    );
  }
  if (block.type === "album") {
    return (
      <>
        <AlbumFields block={block} onChange={onChange} onError={onError} />
        {footer}
      </>
    );
  }
  if (block.type === "image") {
    return (
      <div className="space-y-3">
        {block.src ? (
          // eslint-disable-next-line @next/next/no-img-element -- URL do relato/post
          <img
            src={block.src}
            alt={block.alt}
            className="max-h-64 w-full rounded-xl object-cover"
          />
        ) : null}
        {lockMediaSources ? null : (
          <MediaSourceField
            label="Foto"
            placeholder="https://… ou /caminho/da-foto"
            accept="image/*"
            value={block.src}
            onChange={(src) => onChange({ ...block, src })}
            onError={onError}
          />
        )}
        <SizePicker
          value={block.size}
          onChange={(size) => onChange({ ...block, size })}
        />
        <input
          className={inputClass}
          placeholder="Descrição da foto"
          value={block.alt}
          onChange={(event) => onChange({ ...block, alt: event.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Legenda"
          value={block.caption}
          onChange={(event) =>
            onChange({ ...block, caption: event.target.value })
          }
        />
        {footer}
      </div>
    );
  }
  if (block.type === "video") {
    const shown = block.src || block.youtubeId;
    return (
      <div className="space-y-3">
        <MediaSourceField
          label="Vídeo"
          placeholder="Link do YouTube, https://… ou envie um arquivo"
          accept="video/*"
          value={shown}
          onChange={(value) => {
            const youtubeId = youtubeIdFromInput(value);
            if (youtubeId && !value.startsWith("/")) {
              onChange({ ...block, youtubeId, src: "" });
              return;
            }
            onChange({ ...block, src: value, youtubeId: "" });
          }}
          onError={onError}
        />
        <input
          className={inputClass}
          placeholder="Legenda"
          value={block.caption}
          onChange={(event) =>
            onChange({ ...block, caption: event.target.value })
          }
        />
        {footer}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {block.src ? <audio src={block.src} controls className="w-full" /> : null}
      <MediaSourceField
        label="Áudio"
        placeholder="https://… ou /caminho/do-audio"
        accept="audio/*"
        value={block.src}
        onChange={(src) => onChange({ ...block, src })}
        onError={onError}
      />
      <input
        className={inputClass}
        placeholder="Título do áudio"
        value={block.title}
        onChange={(event) => onChange({ ...block, title: event.target.value })}
      />
      {footer}
    </div>
  );
}

const SECTION_LAYOUTS: { value: SectionLayout; label: string }[] = [
  { value: "text-image", label: "Texto à esquerda" },
  { value: "image-text", label: "Imagem à esquerda" },
  { value: "stack-image", label: "Imagem acima" },
  { value: "stack-text", label: "Texto acima" },
];

function SectionFields({
  block,
  onChange,
  onError,
  lockMediaSources,
}: {
  block: Extract<PostBlock, { type: "section" }>;
  onChange: (block: PostBlock) => void;
  onError: (message: string) => void;
  lockMediaSources?: boolean;
}) {
  const inputClass =
    "mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base";
  const stacked =
    block.layout === "stack-image" || block.layout === "stack-text";
  return (
    <div className="space-y-3">
      <div
        className="flex flex-wrap gap-2"
        role="radiogroup"
        aria-label="Layout da seção"
      >
        {SECTION_LAYOUTS.map((layout) => (
          <button
            key={layout.value}
            type="button"
            role="radio"
            aria-checked={block.layout === layout.value}
            className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm ${block.layout === layout.value ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--card-secondary)] text-[var(--foreground)]"}`}
            onClick={() => onChange({ ...block, layout: layout.value })}
          >
            {layout.label}
          </button>
        ))}
      </div>
      <p className="m-0 text-sm text-[var(--muted)]">
        {stacked
          ? "A imagem fica em uma linha e o texto na outra. O tamanho muda a largura da foto."
          : "No celular, imagem e texto ficam um embaixo do outro. O tamanho muda a coluna da foto."}
      </p>
      <SizePicker
        value={block.size}
        onChange={(size) => onChange({ ...block, size })}
      />
      {block.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={block.src}
          alt={block.alt}
          className="max-h-48 w-full rounded-xl object-cover"
        />
      ) : null}
      {lockMediaSources ? null : (
        <MediaSourceField
          label="Foto da seção"
          placeholder="https://… ou /caminho/da-foto"
          accept="image/*"
          value={block.src}
          onChange={(src) => onChange({ ...block, src })}
          onError={onError}
        />
      )}
      <input
        className={inputClass}
        placeholder="Descrição da foto"
        value={block.alt}
        onChange={(event) => onChange({ ...block, alt: event.target.value })}
      />
      <input
        className={inputClass}
        placeholder="Legenda"
        value={block.caption}
        onChange={(event) =>
          onChange({ ...block, caption: event.target.value })
        }
      />
      <RichTextEditor
        value={block.text}
        onChange={(text) => onChange({ ...block, text })}
      />
    </div>
  );
}

function AlbumFields({
  block,
  onChange,
  onError,
}: {
  block: Extract<PostBlock, { type: "album" }>;
  onChange: (block: PostBlock) => void;
  onError: (message: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const inputClass =
    "mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base";

  const addImages = (
    images: { src: string; alt: string; size: MediaSize }[],
  ) => {
    if (images.length === 0) return;
    onChange({ ...block, images: [...block.images, ...images] });
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium">
        Exibição
        <select
          className="mt-1 min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3"
          value={block.layout}
          onChange={(event) =>
            onChange({ ...block, layout: event.target.value as AlbumLayout })
          }
        >
          <option value="carousel">Carrossel</option>
          <option value="thumbnails">Miniaturas</option>
          <option value="gallery">Galeria</option>
        </select>
      </label>
      {block.layout === "carousel" ? (
        <p className="m-0 text-sm text-[var(--muted)]">
          No carrossel as fotos aparecem no mesmo tamanho. O tamanho escolhido
          vale ao abrir “Ver imagens”.
        </p>
      ) : null}
      <input
        className={inputClass}
        placeholder="Legenda do álbum"
        value={block.caption}
        onChange={(event) =>
          onChange({ ...block, caption: event.target.value })
        }
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-sm font-medium">
          Endereço da foto
          <input
            className={inputClass}
            placeholder="https://…"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="btn-outline-primary min-h-11 px-4 text-sm"
          onClick={() => {
            const src = url.trim();
            if (!src) return;
            addImages([{ src, alt: "", size: "medium" }]);
            setUrl("");
          }}
        >
          Adicionar URL
        </button>
      </div>
      <label className="btn-outline-primary inline-flex min-h-11 cursor-pointer items-center px-4 text-sm">
        {uploading ? (
          <MusicLoader compact label="Enviando…" />
        ) : (
          "Enviar várias fotos"
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={uploading}
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = "";
            if (files.length === 0) return;
            setUploading(true);
            Promise.all(files.map((file) => uploadMediaFile(file)))
              .then((sources) =>
                addImages(
                  sources.map((src) => ({
                    src,
                    alt: "",
                    size: "medium" as const,
                  })),
                ),
              )
              .catch((reason: unknown) => {
                onError(userFacingError(reason));
              })
              .finally(() => setUploading(false));
          }}
        />
      </label>
      <ul className="space-y-2">
        {block.images.map((image, index) => (
          <li key={`${image.src}-${index}`} className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt=""
              className="h-14 w-14 shrink-0 rounded-lg object-cover"
            />
            <select
              className="min-h-11 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-2 text-sm"
              aria-label="Tamanho da foto"
              value={image.size}
              onChange={(event) => {
                const images = block.images.slice();
                images[index] = {
                  ...image,
                  size: event.target.value as MediaSize,
                };
                onChange({ ...block, images });
              }}
            >
              <option value="small">Pequeno</option>
              <option value="medium">Médio</option>
              <option value="large">Grande</option>
            </select>
            <input
              className="min-w-0 flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm"
              placeholder="Descrição"
              value={image.alt}
              onChange={(event) => {
                const images = block.images.slice();
                images[index] = { ...image, alt: event.target.value };
                onChange({ ...block, images });
              }}
            />
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center"
              aria-label="Subir foto"
              disabled={index === 0}
              onClick={() => {
                const images = block.images.slice();
                const [item] = images.splice(index, 1);
                images.splice(index - 1, 0, item);
                onChange({ ...block, images });
              }}
            >
              <span className="material-icons" aria-hidden>
                arrow_upward
              </span>
            </button>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center"
              aria-label="Descer foto"
              disabled={index === block.images.length - 1}
              onClick={() => {
                const images = block.images.slice();
                const [item] = images.splice(index, 1);
                images.splice(index + 1, 0, item);
                onChange({ ...block, images });
              }}
            >
              <span className="material-icons" aria-hidden>
                arrow_downward
              </span>
            </button>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center text-[var(--destructive)]"
              aria-label="Remover foto"
              onClick={() =>
                onChange({
                  ...block,
                  images: block.images.filter(
                    (_, imageIndex) => imageIndex !== index,
                  ),
                })
              }
            >
              <span className="material-icons" aria-hidden>
                delete
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SIZES: { value: MediaSize; label: string }[] = [
  { value: "small", label: "Pequeno" },
  { value: "medium", label: "Médio" },
  { value: "large", label: "Grande" },
];

function SizePicker({
  value,
  onChange,
}: {
  value: MediaSize;
  onChange: (size: MediaSize) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="radiogroup"
      aria-label="Tamanho da foto"
    >
      {SIZES.map((size) => (
        <button
          key={size.value}
          type="button"
          role="radio"
          aria-checked={value === size.value}
          className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm ${value === size.value ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--card-secondary)] text-[var(--foreground)]"}`}
          onClick={() => onChange(size.value)}
        >
          {size.label}
        </button>
      ))}
    </div>
  );
}

export function blockHasPublishableContent(block: PostBlock): boolean {
  if (block.type === "text") {
    return Boolean(plainTextFromHtml(block.text).trim());
  }
  if (block.type === "image") {
    return Boolean(block.src);
  }
  if (block.type === "section") {
    return Boolean(block.src) || Boolean(plainTextFromHtml(block.text).trim());
  }
  if (block.type === "album") {
    return block.images.some((image) => image.src);
  }
  if (block.type === "video") {
    return Boolean(block.youtubeId || block.src);
  }
  return Boolean(block.src);
}