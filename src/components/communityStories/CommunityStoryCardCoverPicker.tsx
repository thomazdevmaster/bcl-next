"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import type { CardCoverCandidate } from "@/domains/communityStories/cardCover";
import { postMediaSrc } from "@/lib/postMediaSrc";
import { portalImageShouldUnoptimize } from "@/lib/portalImageSrc";

export function CommunityStoryCardCoverPicker({
  candidates,
  value,
  onChange,
}: {
  candidates: CardCoverCandidate[];
  value: string | null;
  onChange: (src: string | null) => void;
}) {
  if (candidates.length === 0) return null;

  if (candidates.length === 1) {
    const only = candidates[0]!;
    return (
      <p className="text-sm text-[var(--muted)]">
        A foto «{only.label}» será usada como miniatura no card da listagem.
      </p>
    );
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium">
        Miniatura do card na listagem
      </legend>
      <p className="text-xs text-[var(--muted)]">
        Escolha qual foto aparece no card. Se não escolher, o card segue só com
        texto.
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <li>
          <CoverOption
            selected={!value}
            label="Sem miniatura"
            onSelect={() => onChange(null)}
          >
            <span className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--muted)]">
              Só texto
            </span>
          </CoverOption>
        </li>
        {candidates.map((entry) => (
          <li key={entry.src}>
            <CoverOption
              selected={value === entry.src}
              label={entry.label}
              onSelect={() => onChange(entry.src)}
            >
              <CoverThumb src={entry.src} alt={entry.label} />
            </CoverOption>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

function CoverOption({
  selected,
  label,
  onSelect,
  children,
}: {
  selected: boolean;
  label: string;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`flex w-full flex-col gap-2 rounded-2xl border p-2 text-left transition-colors ${
        selected
          ? "border-[var(--primary)] ring-2 ring-[var(--ring)]"
          : "border-[var(--border)] hover:border-[color-mix(in_srgb,var(--color-brand)_42%,var(--border))]"
      }`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      {children}
      <span className="line-clamp-2 text-xs font-medium text-[var(--foreground)]">
        {label}
      </span>
    </button>
  );
}

function CoverThumb({ src, alt }: { src: string; alt: string }) {
  const resolved = postMediaSrc(src);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[var(--card)]">
      <Image
        src={resolved}
        alt={alt}
        fill
        className="object-cover"
        sizes="(max-width: 640px) 45vw, 160px"
        unoptimized={portalImageShouldUnoptimize(resolved)}
      />
    </div>
  );
}