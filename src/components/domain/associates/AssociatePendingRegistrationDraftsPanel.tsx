"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import {
  associateRegistrationDraftDisplayName,
  associateRegistrationDraftHasAssociate,
  associateRegistrationDraftStepLabel,
} from "@/domains/associates/registrationDraftDisplay";
import {
  deleteAssociateRegistrationDraft,
  listAssociateRegistrationDrafts,
} from "@/domains/associates/registrationApi";
import { formatEnrollmentNumber } from "@/domains/associates/types";
import { userFacingError } from "@/lib/userMessages";

type Props = {
  enabled: boolean;
  canDelete: boolean;
  onChanged?: () => void;
};

export function AssociatePendingRegistrationDraftsPanel({
  enabled,
  canDelete,
  onChanged,
}: Props) {
  const [rows, setRows] = useState<
    Awaited<ReturnType<typeof listAssociateRegistrationDrafts>>
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    if (!enabled) {
      setRows([]);
      return;
    }
    const all = await listAssociateRegistrationDrafts();
    const orphans = all.filter(
      (draft) =>
        draft.status === "draft" &&
        !associateRegistrationDraftHasAssociate(
          draft.payload as Record<string, unknown>,
        ),
    );
    setRows(orphans);
  }, [enabled]);

  useEffect(() => {
    void reload().catch((caught) => {
      setError(
        userFacingError(caught, "Não foi possível carregar os rascunhos."),
      );
    });
  }, [reload]);

  async function confirmDelete() {
    if (pendingDeleteId == null) return;
    setBusy(true);
    setError(null);
    try {
      await deleteAssociateRegistrationDraft(pendingDeleteId);
      setPendingDeleteId(null);
      await reload();
      onChanged?.();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível excluir o rascunho."));
    } finally {
      setBusy(false);
    }
  }

  if (!enabled || rows.length === 0) {
    return error ? (
      <p
        className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
        role="alert"
      >
        {error}
      </p>
    ) : null;
  }

  return (
    <div className="space-y-3 rounded-2xl border border-violet-500/25 bg-violet-500/5 p-4">
      <div>
        <h2 className="text-sm font-semibold text-violet-950 dark:text-violet-100">
          Cadastros salvos (ainda sem sócio na lista)
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Rascunhos que ainda não passaram pela etapa de dados pessoais com
          gravação no cadastro. Depois disso, aparecem na tabela abaixo com a
          coluna Cadastro «Rascunho».
        </p>
      </div>
      {error ? (
        <p
          className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--card)]">
        {rows.map((draft) => {
          const payload = draft.payload as Record<string, unknown>;
          const name = associateRegistrationDraftDisplayName(payload);
          return (
            <li
              key={draft.id}
              className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-medium leading-snug">{name}</p>
                <p className="text-sm text-[var(--muted)]">
                  Inscrição {formatEnrollmentNumber(draft.enrollmentNumber)} ·{" "}
                  {associateRegistrationDraftStepLabel(draft.currentStep)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/gestao/associados/rascunhos/${draft.id}`}
                  className="btn-primary inline-flex min-h-11 items-center px-4 text-sm font-semibold"
                >
                  Continuar cadastro
                </Link>
                {canDelete ? (
                  <button
                    type="button"
                    className="btn-outline-primary min-h-11 px-4 text-sm font-semibold"
                    disabled={busy}
                    onClick={() => setPendingDeleteId(draft.id)}
                  >
                    Excluir rascunho
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <ConfirmationDialog
        open={pendingDeleteId != null}
        title="Excluir rascunho"
        description="O rascunho será descartado. Nenhum sócio criado por ele será removido automaticamente."
        confirmLabel={busy ? "Excluindo…" : "Excluir"}
        busy={busy}
        danger
        onConfirm={() => void confirmDelete()}
        onClose={() => {
          if (!busy) setPendingDeleteId(null);
        }}
      />
    </div>
  );
}