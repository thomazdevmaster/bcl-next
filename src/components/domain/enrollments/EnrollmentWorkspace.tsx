"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { GestaoSectionHeader } from "@/components/gestao/GestaoSectionHeader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { IconSelect } from "@/components/shared/IconSelect";
import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  deleteEnrollment,
  listEnrollments,
  renewEnrollment,
} from "@/domains/enrollments/api";
import {
  isEnrollmentCycleStatus,
  type EnrollmentSummary,
} from "@/domains/enrollments/types";
import { userFacingError } from "@/lib/userMessages";

import { EnrollmentRequiredDocumentsPanel } from "./EnrollmentRequiredDocumentsPanel";
import { downloadEnrollmentFile } from "./enrollmentDownload";
import { getEnrollment } from "@/domains/enrollments/api";

type Section = "enrollments" | "documents";

const tabs = [
  {
    value: "enrollments" as const,
    label: "Matriculados",
    icon: "how_to_reg",
    tabId: "enrollments-list-tab",
    panelId: "enrollments-list-panel",
  },
  {
    value: "documents" as const,
    label: "Documentos obrigatórios",
    icon: "description",
    tabId: "enrollments-documents-tab",
    panelId: "enrollments-documents-panel",
  },
];

const STATUS_LABEL: Record<string, string> = {
  draft: "Rascunho",
  awaiting_signature: "Aguardando assinatura",
  completed: "Efetivada",
  expiring: "A vencer",
  expired: "Vencida",
  inactive: "Inativa",
  cancelled: "Cancelada",
};

export function EnrollmentWorkspace() {
  const router = useRouter();
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "enrollments", "create", permissions);
  const canUpdate = can(roles, "enrollments", "update", permissions);
  const canDelete = can(roles, "enrollments", "delete", permissions);
  const canReadDocuments = can(
    roles,
    "enrollment_documents",
    "read",
    permissions,
  );
  const [section, setSection] = useState<Section>("enrollments");
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState<EnrollmentSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<EnrollmentSummary | null>(
    null,
  );
  const [pendingRenew, setPendingRenew] = useState<EnrollmentSummary | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  async function reload(nextStatus = status) {
    setRows(await listEnrollments(nextStatus || undefined));
  }

  useEffect(() => {
    void reload().catch((caught) => {
      setError(userFacingError(caught, "Não foi possível listar as matrículas."));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const filtered = useMemo(() => rows, [rows]);

  async function downloadDocuments(row: EnrollmentSummary) {
    try {
      const detail = await getEnrollment(row.id);
      for (const document of detail.documents) {
        await downloadEnrollmentFile(
          document.fileUrl,
          document.name || `documento-${document.documentId}`,
        );
      }
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível baixar os documentos."));
    }
  }

  return (
    <div className="grid gap-6">
      <GestaoSectionHeader
        eyebrow="Secretaria"
        title="Matrículas"
        description="Rascunhos, efetivação e documentos jurídicos. Cadastros existentes entram pelo mesmo fluxo."
        actions={
          canCreate ? (
            <Link
              href="/gestao/secretaria/matriculas/nova"
              className="btn-primary inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold"
            >
              Nova matrícula
            </Link>
          ) : null
        }
      />
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <ResponsiveTabs
        label="Seções de matrícula"
        options={tabs
          .filter((tab) => tab.value !== "documents" || canReadDocuments)
          .map((tab) => ({ ...tab }))}
        value={
          section === "documents" && !canReadDocuments
            ? "enrollments"
            : section
        }
        onChange={setSection}
      >
        {section === "enrollments" || !canReadDocuments ? (
          <div id="enrollments-list-panel" className="grid gap-4">
            <div className="max-w-xs">
              <IconSelect
                label="Status"
                value={status}
                options={[
                  { value: "", label: "Todos", icon: "filter_list" },
                  { value: "draft", label: "Rascunhos", icon: "edit_note" },
                  {
                    value: "awaiting_signature",
                    label: "Aguardando assinatura",
                    icon: "draw",
                  },
                  { value: "completed", label: "Efetivadas", icon: "check_circle" },
                  { value: "expiring", label: "A vencer", icon: "schedule" },
                  { value: "expired", label: "Vencidas", icon: "event_busy" },
                  { value: "inactive", label: "Inativas", icon: "person_off" },
                ]}
                onChange={setStatus}
              />
            </div>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--accent)]">
                  <tr>
                    <th className="px-3 py-3 font-semibold">Inscrição</th>
                    <th className="px-3 py-3 font-semibold">Pessoa</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Atualizado</th>
                    <th className="px-3 py-3 font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td className="px-3 py-6 text-[var(--muted)]" colSpan={5}>
                        Nenhuma matrícula neste filtro.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => (
                      <tr key={row.id} className="border-t border-[var(--border)]">
                        <td className="px-3 py-3">
                          {row.enrollmentNumber || "—"}
                        </td>
                        <td className="px-3 py-3">{row.personName || "Rascunho"}</td>
                        <td className="px-3 py-3">
                          {STATUS_LABEL[row.status] ?? row.status}
                        </td>
                        <td className="px-3 py-3">
                          {new Date(row.updatedAt).toLocaleString("pt-BR")}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-3 text-sm font-semibold"
                              onClick={() =>
                                router.push(
                                  `/gestao/secretaria/matriculas/${row.id}`,
                                )
                              }
                            >
                              {row.status === "draft" ||
                              row.status === "awaiting_signature"
                                ? "Continuar"
                                : "Ver"}
                            </button>
                            {isEnrollmentCycleStatus(row.status) && canUpdate ? (
                              <button
                                type="button"
                                className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-3 text-sm font-semibold"
                                onClick={() => setPendingRenew(row)}
                              >
                                Renovar
                              </button>
                            ) : null}
                            {isEnrollmentCycleStatus(row.status) ? (
                              <button
                                type="button"
                                className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-3 text-sm font-semibold"
                                onClick={() => void downloadDocuments(row)}
                              >
                                Baixar documentos
                              </button>
                            ) : null}
                            {(row.status === "draft" ||
                              row.status === "awaiting_signature") &&
                            canDelete ? (
                              <button
                                type="button"
                                className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-3 text-sm font-semibold"
                                onClick={() => setPendingDelete(row)}
                              >
                                Excluir
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div id="enrollments-documents-panel">
            <EnrollmentRequiredDocumentsPanel />
          </div>
        )}
      </ResponsiveTabs>
      <ConfirmationDialog
        open={pendingDelete != null}
        title="Excluir rascunho"
        description="O rascunho será apagado. Cadastros já efetivados não são removidos por aqui."
        confirmLabel="Excluir"
        danger
        busy={busy}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          setBusy(true);
          void deleteEnrollment(pendingDelete.id)
            .then(() => {
              setPendingDelete(null);
              return reload();
            })
            .catch((caught) =>
              setError(userFacingError(caught, "Não foi possível excluir.")),
            )
            .finally(() => setBusy(false));
        }}
      />
      <ConfirmationDialog
        open={pendingRenew != null}
        title="Renovar matrícula"
        description="A renovação reabre a matrícula para edição e exige gerar de novo os documentos para ciência e assinatura."
        confirmLabel="Renovar"
        busy={busy}
        onClose={() => setPendingRenew(null)}
        onConfirm={() => {
          if (!pendingRenew) return;
          const enrollmentId = pendingRenew.id;
          setBusy(true);
          void renewEnrollment(enrollmentId)
            .then(() => {
              setPendingRenew(null);
              router.push(`/gestao/secretaria/matriculas/${enrollmentId}`);
            })
            .catch((caught) =>
              setError(userFacingError(caught, "Não foi possível renovar.")),
            )
            .finally(() => setBusy(false));
        }}
      />
    </div>
  );
}
