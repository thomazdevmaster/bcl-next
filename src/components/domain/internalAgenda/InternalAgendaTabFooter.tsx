"use client";

export function InternalAgendaTabFooter({
  canUpdate,
  busy = false,
  onBack,
  onCancel,
  onSaveDraftClose,
  onAdvance,
  showAdvance = true,
}: {
  canUpdate: boolean;
  busy?: boolean;
  onBack?: () => void;
  onCancel?: () => void;
  onSaveDraftClose?: () => void;
  onAdvance?: () => void;
  showAdvance?: boolean;
}) {
  if (!canUpdate) return null;
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
      {onBack ? (
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
          disabled={busy}
          onClick={onBack}
        >
          Voltar
        </button>
      ) : null}
      {onCancel ? (
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
          disabled={busy}
          onClick={onCancel}
        >
          Cancelar
        </button>
      ) : null}
      {onSaveDraftClose ? (
        <button
          type="button"
          className="btn-outline-primary min-h-11 px-4 text-sm font-semibold"
          disabled={busy}
          onClick={onSaveDraftClose}
        >
          {busy ? "Salvando…" : "Salvar rascunho e fechar"}
        </button>
      ) : null}
      {showAdvance && onAdvance ? (
        <button
          type="button"
          className="btn-primary min-h-11 px-5 text-sm font-semibold"
          disabled={busy}
          onClick={onAdvance}
        >
          Avançar
        </button>
      ) : null}
    </div>
  );
}