"use client";

import { PrivacyRequestsPanel } from "@/components/domain/privacy/PrivacyRequestsPanel";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";

export default function GestaoPrivacidadePage() {
  const { roles, permissions } = useAuth();
  const allowed = can(roles, "privacy", "read", permissions);

  if (!allowed) {
    return (
      <p className="p-6 text-sm text-[var(--muted)]" role="status">
        Você não tem permissão para acessar o canal LGPD.
      </p>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl space-y-5 p-4 sm:p-6">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Secretaria
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Privacidade</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Solicitações de titulares recebidas pelo portal público e acompanhamento
          interno.
        </p>
      </header>
      <PrivacyRequestsPanel />
    </section>
  );
}