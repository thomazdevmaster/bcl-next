"use client";

import { useState } from "react";

import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";

import { DocumentCategoriesPanel } from "./DocumentCategoriesPanel";
import { DocumentsPanel } from "./DocumentsPanel";

type DocumentsSection = "documents" | "categories";

const documentsTabs = [
  {
    value: "documents",
    label: "Documentos",
    icon: "description",
    tabId: "documents-list-tab",
    panelId: "documents-list-panel",
  },
  {
    value: "categories",
    label: "Categorias",
    icon: "category",
    tabId: "documents-categories-tab",
    panelId: "documents-categories-panel",
  },
] as const;

export function DocumentManagementWorkspace() {
  const [section, setSection] = useState<DocumentsSection>("documents");

  return (
    <section className="mx-auto w-full space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Secretaria
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Documentos e arquivos
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Cadastre categorias, envie PDFs e imagens em lote e organize rascunhos
          antes da publicação.
        </p>
      </header>

      <ResponsiveTabs
        label="Seções de documentos"
        options={documentsTabs}
        value={section}
        onChange={setSection}
        className="w-full"
      >
        <div
          id={
            section === "documents"
              ? "documents-list-panel"
              : "documents-categories-panel"
          }
          role="tabpanel"
          aria-labelledby={
            section === "documents"
              ? "documents-list-tab"
              : "documents-categories-tab"
          }
          className="min-w-0 p-3 sm:p-4"
        >
          {section === "documents" ? (
            <DocumentsPanel />
          ) : (
            <DocumentCategoriesPanel />
          )}
        </div>
      </ResponsiveTabs>
    </section>
  );
}