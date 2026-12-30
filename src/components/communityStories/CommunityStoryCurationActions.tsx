"use client";

import { useState } from "react";

import type { CommunityStoryStatus } from "@/domains/communityStories/types";

const actionButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold disabled:opacity-60 sm:w-auto";

type PanelMode = "correction" | "reject" | null;

export function CommunityStoryCurationActions({
  status,
  busy,
  canSendCorrection,
  correctionMessage,
  onCorrectionMessageChange,
  onSave,
  onSendForApproval,
  onSendCorrection,
  rejectReason,
  onRejectReasonChange,
  onReject,
  onClose,
}: {
  status: CommunityStoryStatus;
  busy: boolean;
  canSendCorrection: boolean;
  correctionMessage: string;
  onCorrectionMessageChange: (value: string) => void;
  onSave: () => void;
  onSendForApproval: () => void;
  onSendCorrection: () => void;
  rejectReason: string;
  onRejectReasonChange: (value: string) => void;
  onReject: () => void;
  onClose: () => void;
}) {
  const [panel, setPanel] = useState<PanelMode>(null);

  const showCorrectionAction =
    status === "submitted" ||
    status === "in_curation" ||
    status === "revision_requested";

  function togglePanel(next: PanelMode) {
    setPanel((current) => (current === next ? null : next));
  }

  return (
    <section
      aria-label="Ações da curadoria"
      className="flex flex-col gap-3 border-t border-[var(--border)] pt-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          disabled={busy}
          className={`btn-primary ${actionButton} sm:min-w-[7.5rem]`}
          onClick={onSave}
        >
          {busy ? "Aguarde…" : "Salvar"}
        </button>
        <button
          type="button"
          disabled={busy}
          className={`btn-outline-primary ${actionButton}`}
          onClick={onSendForApproval}
        >
          Enviar para aprovação do autor
        </button>
        {showCorrectionAction ? (
          <button
            type="button"
            disabled={busy}
            aria-expanded={panel === "correction"}
            className={`${actionButton} border border-[var(--border)] bg-[var(--card)] ${
              panel === "correction" ? "ring-2 ring-[var(--ring)]" : ""
            }`}
            onClick={() => togglePanel("correction")}
          >
            Pedir correção
          </button>
        ) : null}
        <button
          type="button"
          disabled={busy}
          aria-expanded={panel === "reject"}
          className={`${actionButton} border border-[var(--border)] bg-[var(--card)] ${
            panel === "reject" ? "ring-2 ring-[var(--destructive)]" : ""
          }`}
          onClick={() => togglePanel("reject")}
        >
          Rejeitar
        </button>
        <button
          type="button"
          disabled={busy}
          className={`${actionButton} border border-[var(--border)]`}
          onClick={onClose}
        >
          Fechar
        </button>
      </div>

      {panel === "correction" ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
          <label className="text-sm font-medium" htmlFor="correction-message">
            Mensagem para o autor
          </label>
          <textarea
            id="correction-message"
            rows={3}
            className="min-h-[5.5rem] w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-sm"
            value={correctionMessage}
            onChange={(event) => onCorrectionMessageChange(event.target.value)}
            placeholder="Explique o que o autor deve ajustar no texto ou nas fotos."
          />
          <button
            type="button"
            disabled={busy || !canSendCorrection}
            className={`btn-outline-primary ${actionButton} sm:self-start`}
            onClick={onSendCorrection}
          >
            Enviar pedido de correção
          </button>
        </div>
      ) : null}

      {panel === "reject" ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--destructive)_35%,var(--border))] bg-[color-mix(in_srgb,var(--destructive)_4%,var(--card))] p-4">
          <label
            className="text-sm font-medium text-[var(--destructive)]"
            htmlFor="reject-reason"
          >
            Motivo da rejeição
          </label>
          <textarea
            id="reject-reason"
            rows={2}
            className="min-h-[4.5rem] w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-sm"
            value={rejectReason}
            onChange={(event) => onRejectReasonChange(event.target.value)}
            placeholder="Informe por que o relato não será publicado."
          />
          <button
            type="button"
            disabled={busy || !rejectReason.trim()}
            className={`${actionButton} border border-[var(--destructive)] text-[var(--destructive)] sm:self-start`}
            onClick={onReject}
          >
            Confirmar rejeição
          </button>
        </div>
      ) : null}
    </section>
  );
}