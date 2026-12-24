"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";

import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { importAssociatesCsv } from "@/domains/associates/api";
import { useMinorsWithoutGuardianAttention } from "@/domains/associates/useMinorsWithoutGuardianAttention";
import { userFacingError } from "@/lib/userMessages";

import { UserApprovals } from "@/components/domain/UserApprovals";
import { SignupAccountReviewHost } from "@/components/domain/users/SignupAccountReviewHost";

import { AssociateCategoriesPanel } from "./AssociateCategoriesPanel";
import { AssociatePendingRegistrationDraftsPanel } from "./associates/AssociatePendingRegistrationDraftsPanel";
import { AssociateDocumentsLookupPanel } from "./associates/AssociateDocumentsLookupPanel";
import { GuardianMinorLinksPanel } from "./associates/GuardianMinorLinksPanel";
import { DomainWorkspace } from "./DomainWorkspace";
import { hasRole } from "@/core/auth/roles";

type AssociatesSection =
  | "associates"
  | "guardian-links"
  | "personal-documents"
  | "categories";

const associatesTabs = [
  {
    value: "associates",
    label: "Associados",
    icon: "badge",
    tabId: "associates-list-tab",
    panelId: "associates-list-panel",
  },
  {
    value: "guardian-links",
    label: "Vínculo menor/responsável",
    icon: "family_restroom",
    tabId: "associates-guardian-links-tab",
    panelId: "associates-guardian-links-panel",
  },
  {
    value: "personal-documents",
    label: "Documentos pessoais",
    icon: "folder_shared",
    tabId: "associates-personal-documents-tab",
    panelId: "associates-personal-documents-panel",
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
  const canManageRegistrationDrafts = can(
    roles,
    "associate_registrations",
    "read",
    permissions,
  );
  const canDiscardRegistrationDrafts = can(
    roles,
    "associate_registrations",
    "delete",
    permissions,
  );
  const canApproveSignups = can(roles, "users", "approve", permissions);
  const canLinkGuardians = can(roles, "associates", "update", permissions);
  const canSeePersonDocuments =
    can(roles, "associates", "read", permissions) &&
    can(roles, "documents", "read", permissions);
  const canSeeGuardianAttention =
    can(roles, "associates", "read", permissions) ||
    can(roles, "associates", "update", permissions) ||
    can(roles, "users", "approve", permissions);
  const { hasAttention: guardianPendingAttention } =
    useMinorsWithoutGuardianAttention(canSeeGuardianAttention);
  const isAdmin = hasRole(roles, "admin");

  const tabOptions = useMemo(
    () =>
      associatesTabs
        .filter(
          (tab) =>
            tab.value !== "personal-documents" || canSeePersonDocuments,
        )
        .map((tab) =>
          tab.value === "guardian-links"
            ? { ...tab, attentionDot: guardianPendingAttention }
            : tab,
        ),
    [canSeePersonDocuments, guardianPendingAttention],
  );

  const panelId =
    section === "associates"
      ? "associates-list-panel"
      : section === "guardian-links"
        ? "associates-guardian-links-panel"
        : section === "personal-documents"
          ? "associates-personal-documents-panel"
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
        options={tabOptions}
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
              : section === "guardian-links"
                ? "associates-guardian-links-tab"
                : section === "personal-documents"
                  ? "associates-personal-documents-tab"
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
              <AssociatePendingRegistrationDraftsPanel
                enabled={canManageRegistrationDrafts}
                canDelete={canDiscardRegistrationDrafts}
                onChanged={() => setRefreshKey((value) => value + 1)}
              />
              <DomainWorkspace
                key={refreshKey}
                resource="associates"
                hideHeader
                hideCreateAction
                createNoun="associado"
              />
            </div>
          ) : section === "guardian-links" ? (
            <GuardianMinorLinksPanel
              canUpdate={canLinkGuardians}
              isAdmin={isAdmin}
              onChanged={() => setRefreshKey((value) => value + 1)}
            />
          ) : section === "personal-documents" ? (
            <AssociateDocumentsLookupPanel />
          ) : (
            <AssociateCategoriesPanel />
          )}
        </div>
      </ResponsiveTabs>
    </section>
  );
}