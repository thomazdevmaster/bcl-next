"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { importAssociatesCsv } from "@/domains/associates/api";
import { userFacingError } from "@/lib/userMessages";

import { UserApprovals } from "@/components/domain/UserApprovals";
import { SignupAccountReviewHost } from "@/components/domain/users/SignupAccountReviewHost";

import { AssociateCategoriesPanel } from "./AssociateCategoriesPanel";
import { DomainWorkspace } from "./DomainWorkspace";

type AssociatesSection = "associates" | "categories";

const associatesTabs = [
  {
    value: "associates",
    label: "Associados",
    icon: "badge",
    tabId: "associates-list-tab",
    panelId: "associates-list-panel",
  },
  {
    value: "categories",
    label: "Categorias",
    icon: "category",
    tabId: "associates-categories-tab",
    panelId: "associates-categories-panel",
  },
] as const;

export function AssociateManagementWorkspace() {
  const [section, setSection] = useState<AssociatesSection>("associates");
  const [refreshKey, setRefreshKey] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { roles, permissions } = useAuth();
  const canImport = can(roles, "associates", "update", permissions);
  const canRegister = can(roles, "associate_registrations", "create", permissions);
  const canApproveSignups = can(roles, "users", "approve", permissions);

  const panelId =
    section === "associates"
      ? "associates-list-panel"
      : "associates-categories-panel";

  const onImportFile = async (file: File) => {
    setImporting(true);
    setImportError(null);
    setImportMessage(null);
    try {
      await importAssociatesCsv(file);
      setImportMessage("Importação concluída. A lista foi atualizada.");
      setRefreshKey((value) => value + 1);
    } catch (caught) {
      setImportError(
        userFacingError(caught, "Não foi possível importar o arquivo CSV."),
      );
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <section className="mx-auto w-full space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Gestão
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Associados</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Cadastre associados, importe planilhas e organize categorias.
        </p>
      </header>

      {canApproveSignups ? (
        <UserApprovals layout="columns" />
      ) : null}
      <SignupAccountReviewHost />

      <ResponsiveTabs
        label="Seções de associados"
        options={associatesTabs}
        value={section}
        onChange={setSection}
        className="w-full"
      >
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={
            section === "associates"
              ? "associates-list-tab"
              : "associates-categories-tab"
          }
          className="min-w-0 p-3 sm:p-4"
        >
          {section === "associates" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap justify-end gap-2">
                {canRegister ? (
                  <Link
                    href="/gestao/associados/novo"
                    className="btn-primary inline-flex min-h-11 items-center px-4"
                  >
                    Novo associado
                  </Link>
                ) : null}
              {canImport ? (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    aria-label="Arquivo CSV de associados"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void onImportFile(file);
                    }}
                  />
                  <button
                    type="button"
                    className="btn-outline-primary min-h-11 px-4"
                    disabled={importing}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {importing ? "Importando…" : "Importar CSV"}
                  </button>
                </>
              ) : null}
              </div>
              {importError ? (
                <p
                  className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
                  role="alert"
                >
                  {importError}
                </p>
              ) : null}
              {importMessage ? (
                <p
                  className="rounded-xl bg-[var(--success)]/10 p-3 text-sm text-[var(--success)]"
                  role="status"
                >
                  {importMessage}
                </p>
              ) : null}
              <DomainWorkspace
                key={refreshKey}
                resource="associates"
                hideHeader
                hideCreateAction
                createNoun="associado"
              />
            </div>
          ) : (
            <AssociateCategoriesPanel />
          )}
        </div>
      </ResponsiveTabs>
    </section>
  );
}