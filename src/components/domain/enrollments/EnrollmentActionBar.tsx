"use client";

type Props = {
  isFirst: boolean;
  isLast: boolean;
  busy: boolean;
  readOnly?: boolean;
  completeDisabled?: boolean;
  completeHint?: string | null;
  onCancel: () => void;
  onBack: () => void;
  onSaveDraft: () => void;
  onAdvance: () => void;
  onComplete: () => void;
  completeLabel?: string;
  completeBusyLabel?: string;
};

const buttonMotion =
  "transition-[transform,background-color,color,border-color,box-shadow] duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100";

export function EnrollmentActionBar({
  isFirst,
  isLast,
  busy,
  readOnly = false,
  completeDisabled = false,
  completeHint = null,
  onCancel,
  onBack,
  onSaveDraft,
  onAdvance,
  onComplete,
  completeLabel = "Efetivar matrícula",
  completeBusyLabel = "Efetivando…",
}: Props) {
  return (
    <div className="grid gap-3 border-t border-[var(--border)] pt-4">
      {completeHint && !readOnly && isLast ? (
        <p className="text-sm text-[var(--muted)]">{completeHint}</p>
      ) : null}
      <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onCancel}
        className={`inline-flex min-h-12 min-w-11 flex-1 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] sm:flex-none ${buttonMotion}`}
      >
        Cancelar
      </button>
      {!isFirst ? (
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex min-h-12 min-w-11 flex-1 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] sm:flex-none ${buttonMotion}`}
        >
          Voltar
        </button>
      ) : null}
      {!readOnly ? (
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={busy}
          className={`inline-flex min-h-12 min-w-11 flex-1 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none ${buttonMotion}`}
        >
          Salvar rascunho e sair
        </button>
      ) : null}
      {!readOnly && !isLast ? (
        <button
          type="button"
          onClick={onAdvance}
          disabled={busy}
          className={`btn-primary inline-flex min-h-12 min-w-11 flex-1 items-center justify-center rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none ${buttonMotion}`}
        >
          Avançar
        </button>
      ) : null}
      {!readOnly && isLast ? (
        <button
          type="button"
          onClick={onComplete}
          disabled={busy || completeDisabled}
          className={`btn-primary inline-flex min-h-12 min-w-11 flex-1 items-center justify-center rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none ${buttonMotion}`}
        >
          {busy ? completeBusyLabel : completeLabel}
        </button>
      ) : null}
      </div>
    </div>
  );
}
