"use client";

import { useState } from "react";

import { openRegistrationUpdateForm } from "@/lib/registrationUpdate";

interface RegistrationUpdateButtonProps {
  variant?: "inline" | "sidebar" | "menu";
  className?: string;
}

export function RegistrationUpdateButton({
  variant = "inline",
  className = "",
}: RegistrationUpdateButtonProps) {
  const [loading, setLoading] = useState(false);

  const label =
    variant === "menu"
      ? "Atualizar cadastro"
      : variant === "sidebar"
        ? "Atualizar meu cadastro"
        : "Atualizar cadastro";

  const shapeClass =
    variant === "sidebar"
      ? "w-full rounded-lg px-3 text-sm"
      : variant === "menu"
        ? "w-full rounded-lg px-3 text-sm justify-start"
        : "rounded-full px-3 text-xs sm:text-sm";

  return (
    <button
      type="button"
      disabled={loading}
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 bg-[var(--destructive)] font-bold text-white shadow-[var(--shadow-soft)] transition hover:brightness-110 disabled:opacity-60 ${shapeClass} ${className}`}
      onClick={(event) => {
        event.stopPropagation();
        setLoading(true);
        void openRegistrationUpdateForm().catch(() => {
          setLoading(false);
        });
      }}
    >
      <span className="material-icons text-lg leading-none" aria-hidden>
        {loading ? "hourglass_empty" : "edit"}
      </span>
      <span className="truncate">{loading ? "Abrindo…" : label}</span>
    </button>
  );
}