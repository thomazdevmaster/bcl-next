"use client";

import { EntityDialog } from "@/components/shared/EntityDialog";

export function CuratorLeaveDialog({
  open,
  busy,
  onStay,
  onDiscard,
  onSaveAndLeave,
}: {
  open: boolean;
  busy: boolean;
  onStay: () => void;
  onDiscard: () => void;
  onSaveAndLeave: () => void;
}) {
  return (
    <EntityDialog
      open={open}
      title="Sair da curadoria?"
      description="Há alterações que ainda não foram salvas. O que deseja fazer?"
      size="sm"
      confirmBeforeClose={false}
      onClose={onStay}
    >
      <div className="flex flex-col-reverse gap-2 border-t border-[var(--border)] p-4 sm:flex-row sm:flex-wrap sm:justify-end">
        <button
          type="button"
          className="btn-ghost min-h-11 px-4 text-sm font-semibold"
          disabled={busy}
          onClick={onStay}
        >
          Continuar editando
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold disabled:opacity-60"
          disabled={busy}
          onClick={onDiscard}
        >
          Sair sem salvar
        </button>
        <button
          type="button"
          className="btn-primary min-h-11 px-5 text-sm font-semibold disabled:opacity-60"
          disabled={busy}
          onClick={onSaveAndLeave}
        >
          {busy ? "Salvando…" : "Salvar e sair"}
        </button>
      </div>
    </EntityDialog>
  );
}