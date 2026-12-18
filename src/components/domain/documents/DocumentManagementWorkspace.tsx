"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { GestaoSectionHeader } from "@/components/gestao/GestaoSectionHeader";
import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";

import {
  DOCUMENT_MODAL_QUERY_PARAM,
  parseDocumentIdFromModalHost,
} from "@/domains/documents/documentShareUrl";

import { DocumentCategoriesPanel } from "./DocumentCategoriesPanel";
import { DocumentFragmentsPanel } from "./DocumentFragmentsPanel";
import { DocumentGlobalVariablesPanel } from "./DocumentGlobalVariablesPanel";
import { DocumentTemplatesPanel } from "./DocumentTemplatesPanel";
import { DocumentsPanel } from "./DocumentsPanel";

type DocumentsSection =
  | "documents"
  | "templates"
  | "fragments"
  | "variables"
  | "categories";

const documentsTabs = [
  {
    value: "documents",
    label: "Documentos",
    icon: "description",
    tabId: "documents-list-tab",
    panelId: "documents-list-panel",
  },
  {
    value: "templates",
    label: "Templates",
    icon: "article",
    tabId: "documents-templates-tab",
    panelId: "documents-templates-panel",
  },
  {
    value: "fragments",
    label: "Cabeçalhos e rodapés",
    icon: "view_agenda",
    tabId: "documents-fragments-tab",
    panelId: "documents-fragments-panel",
  },
  {
    value: "variables",
    label: "Variáveis globais",
    icon: "data_object",
    tabId: "documents-variables-tab",
    panelId: "documents-variables-panel",
  },
  {
    value: "categories",
    label: "Categorias",
    icon: "category",
    tabId: "documents-categories-tab",
    panelId: "documents-categories-panel",
  },
] as const;

function parseSection(param: string | null): DocumentsSection {
  if (param === "templates") return "templates";
  if (param === "fragments" || param === "cabecalhos") return "fragments";
  if (param === "variables" || param === "variaveis") return "variables";
  if (param === "categories" || param === "categorias") return "categories";
  return "documents";
}

export function DocumentManagementWorkspace() {
  const searchParams = useSearchParams();
  const [section, setSection] = useState<DocumentsSection>(() =>
    parseSection(searchParams.get("aba")),
  );

  useEffect(() => {
    if (parseDocumentIdFromModalHost(searchParams.get(DOCUMENT_MODAL_QUERY_PARAM))) {
      setSection("documents");
      return;
    }
    const param = searchParams.get("aba");
    if (param) {
      setSection(parseSection(param));
    }
  }, [searchParams]);

  const currentTab =
    documentsTabs.find((item) => item.value === section) ?? documentsTabs[0];

  return (
    <section className="mx-auto w-full space-y-5 p-4 sm:p-6">
      <GestaoSectionHeader
        eyebrow="Secretaria"
        title="Documentos e arquivos"
        description="Cadastre categorias, cabeçalhos, rodapés e templates, envie PDFs e imagens em lote e organize rascunhos antes da publicação."
      />

      <ResponsiveTabs
        label="Seções de documentos"
        options={documentsTabs}
        value={section}
        onChange={setSection}
        className="w-full"
      >
        <div
          id={currentTab.panelId}
          role="tabpanel"
          aria-labelledby={currentTab.tabId}
          className="min-w-0 p-3 sm:p-4"
        >
          {section === "documents" ? (
            <DocumentsPanel />
          ) : section === "templates" ? (
            <DocumentTemplatesPanel />
          ) : section === "fragments" ? (
            <DocumentFragmentsPanel />
          ) : section === "variables" ? (
            <DocumentGlobalVariablesPanel />
          ) : (
            <DocumentCategoriesPanel />
          )}
        </div>
      </ResponsiveTabs>
    </section>
  );
}
