"use client";

import Link from "next/link";
import { useState } from "react";

import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { useAuth } from "@/contexts/AuthContext";
import { roleLabels } from "@/core/auth/roles";
import { canAccessInternalAgendaModule } from "@/domains/internalAgenda/access";

import { InternalAgendaCategoriesPanel } from "./InternalAgendaCategoriesPanel";
import { InternalAgendaItemsPanel } from "./InternalAgendaItemsPanel";

type Section = "items" | "categories";

const tabs = [
  {
    value: "items",
    label: "Itens",
    icon: "groups",
    tabId: "internal-agenda-items-tab",
    panelId: "internal-agenda-items-panel",
  },
  {
    value: "categories",
    label: "Categorias",
    icon: "category",
    tabId: "internal-agenda-categories-tab",
    panelId: "internal-agenda-categories-panel",
  },
] as const;

export function InternalAgendaManagementWorkspace() {
  const { roles, permissions } = useAuth();
  const canAccess = canAccessInternalAgendaModule(roles, permissions);
  const [section, setSection] = useState<Section>("items");
  const panelId =
    section === "items"
      ? "internal-agenda-items-panel"
      : "internal-agenda-categories-panel";

  if (!canAccess) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h1 className="text-xl font-semibold">Acesso restrito</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Os perfis <strong>{roleLabels(roles)}</strong> não podem acessar Agenda
          e eventos. Convites e respostas ficam em{" "}
          <Link href="/minhas-pendencias" className="text-[var(--primary)] underline">
            Minhas pendências
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto w-full space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Secretaria
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Agenda e eventos
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Convocações, reuniões e eventos internos com participantes, anexos,
          enquetes e publicação na agenda pública quando necessário.
        </p>
      </header>

      <ResponsiveTabs
        label="Seções da agenda interna"
        options={tabs}
        value={section}
        onChange={setSection}
        className="w-full"
      >
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={
            section === "items"
              ? "internal-agenda-items-tab"
              : "internal-agenda-categories-tab"
          }
          className="min-w-0 p-3 sm:p-4"
        >
          {section === "items" ? (
            <InternalAgendaItemsPanel />
          ) : (
            <InternalAgendaCategoriesPanel />
          )}
        </div>
      </ResponsiveTabs>
    </section>
  );
}