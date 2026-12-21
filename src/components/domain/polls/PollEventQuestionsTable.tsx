"use client";

import { PollQuestionRowActions } from "@/components/domain/polls/PollQuestionRowActions";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import {
  POLL_STATUS_LABEL,
  type PollAnswerKind,
  type PollRecord,
  type PollStatus,
} from "@/domains/polls/types";

function isPollClosed(status: PollStatus): boolean {
  return status === "closed" || status === "results_revealed";
}

function answerKindLabel(kind: PollAnswerKind): string {
  return kind === "text" ? "Texto" : "Múltipla escolha";
}

export function PollEventQuestionsTable({
  rows,
  canUpdate,
  canClose,
  allowStatusOverride = false,
  selectable = false,
  selected,
  onToggleSelect,
  editBusy,
  publishBusy,
  onPreview,
  onResult,
  onEdit,
  onPublish,
  onClose,
  onCancel,
  onDelete,
  participantMode = false,
}: {
  rows: PollRecord[];
  canUpdate?: boolean;
  canClose?: boolean;
  allowStatusOverride?: boolean;
  selectable?: boolean;
  selected?: Set<number>;
  onToggleSelect?: (id: number, checked: boolean) => void;
  editBusy?: number | null;
  publishBusy?: number | null;
  onPreview?: (row: PollRecord) => void;
  onResult?: (row: PollRecord) => void;
  onEdit?: (row: PollRecord) => void;
  onPublish?: (row: PollRecord) => void;
  onClose?: (row: PollRecord) => void;
  onCancel?: (row: PollRecord) => void;
  onDelete?: (row: PollRecord) => void;
  participantMode?: boolean;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
        Nenhuma pergunta cadastrada.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-[var(--card)] text-[var(--muted)]">
          <tr>
            {selectable ? (
              <th className="w-12 px-3 py-3" scope="col">
                <span className="sr-only">Selecionar</span>
              </th>
            ) : null}
            <th className="px-3 py-3 font-medium">Título</th>
            <th className="px-3 py-3 font-medium">Status</th>
            <th className="px-3 py-3 font-medium">Visibilidade</th>
            <th className="px-3 py-3 font-medium">Obrigatória</th>
            <th className="px-3 py-3 font-medium">Pergunta</th>
            <th className="px-3 py-3 font-medium">Tipo</th>
            <th className="px-3 py-3 font-medium">Opção mais votada</th>
            <th className="px-3 py-3 font-medium">Votos / elegíveis</th>
            <th className="px-3 py-3 font-medium">Ações</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const votes = row.votesCount ?? row.respondedCount;
            const eligible = row.eligibleCount ?? row.recipientCount;
            const closed = isPollClosed(row.status);
            return (
              <tr key={row.id} className="border-t border-[var(--border)]">
                {selectable ? (
                  <td className="px-3 py-3 align-top">
                    {row.status === "draft" && onToggleSelect ? (
                      <IconCheckbox
                        name={`select-${row.id}`}
                        label={`Selecionar pergunta ${row.id}`}
                        hideLabel
                        checked={selected?.has(row.id) ?? false}
                        onChange={(value) => onToggleSelect(row.id, value)}
                      />
                    ) : null}
                  </td>
                ) : null}
                <td className="px-3 py-3 align-top font-medium">
                  {row.title?.trim() || `Pergunta #${row.id}`}
                </td>
                <td className="whitespace-nowrap px-3 py-3 align-top">
                  {POLL_STATUS_LABEL[row.status]}
                </td>
                <td className="whitespace-nowrap px-3 py-3 align-top">
                  {row.secretBallot ? "Secreta" : "Pública"}
                </td>
                <td className="whitespace-nowrap px-3 py-3 align-top">
                  {row.responseRequired === false ? "Não" : "Sim"}
                </td>
                <td className="max-w-xs px-3 py-3 align-top whitespace-pre-wrap break-words">
                  {row.question}
                </td>
                <td className="whitespace-nowrap px-3 py-3 align-top">
                  {answerKindLabel(row.answerKind)}
                </td>
                <td className="max-w-[10rem] px-3 py-3 align-top whitespace-pre-wrap break-words">
                  {row.answerKind === "choice" && row.topOptionLabel
                    ? row.topOptionLabel
                    : "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-3 align-top">
                  {row.status === "draft" ? "—" : `${votes}/${eligible || "—"}`}
                </td>
                <td className="px-3 py-3 align-top">
                  {participantMode ? (
                    closed && onResult ? (
                      <button
                        type="button"
                        className="min-h-11 text-sm font-medium text-[var(--primary)]"
                        onClick={() => onResult(row)}
                      >
                        Ver resultado
                      </button>
                    ) : null
                  ) : (
                    <PollQuestionRowActions
                      record={row}
                      canUpdate={Boolean(canUpdate)}
                      canClose={Boolean(canClose)}
                      allowStatusOverride={allowStatusOverride}
                      editBusy={editBusy === row.id}
                      publishBusy={publishBusy === row.id}
                      onPreview={onPreview}
                      onResult={onResult}
                      onEdit={onEdit}
                      onPublish={onPublish}
                      onClose={onClose}
                      onCancel={onCancel}
                      onDelete={onDelete}
                    />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}