"use client";

import { useEffect, useMemo, useState } from "react";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { tableButtonMotion } from "../core/tableMotion";
import type { TableExportColumnOption } from "../export/tableExport";
import { TableCheckbox } from "../toolbar/TableCheckbox";

export type TableExportMode = "print" | "csv";

interface TableExportColumnsDialogProps {
  open: boolean;
  mode: TableExportMode;
  columns: TableExportColumnOption[];
  initialSelectedIds: string[];
  onClose: () => void;
  onConfirm: (selectedColumnIds: string[]) => void;
}

export function TableExportColumnsDialog({
  open,
  mode,
  columns,
  initialSelectedIds,
  onClose,
  onConfirm,
}: TableExportColumnsDialogProps) {
  const orderedIds = useMemo(() => columns.map((column) => column.id), [columns]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) return;
    setSelected(new Set(initialSelectedIds.filter((id) => orderedIds.includes(id))));
  }, [initialSelectedIds, open, orderedIds]);

  const allSelected =
    orderedIds.length > 0 && orderedIds.every((id) => selected.has(id));

  const selectedInOrder = orderedIds.filter((id) => selected.has(id));
  const canConfirm = selectedInOrder.length > 0;

  const title = mode === "print" ? "Imprimir relatório" : "Exportar CSV";
  const description =
    mode === "print"
      ? "Escolha as colunas que devem aparecer na impressão. Serão usados os registros filtrados e ordenados da tabela."
      : "Escolha as colunas do arquivo. Serão exportados os registros filtrados e ordenados da tabela.";

  return (
    <EntityDialog
      open={open}
      title={title}
      description={description}
      size="sm"
      placement="mobile-full"
      closeOnBackdropClick
      onClose={onClose}
    >
      <div className="flex max-h-[70dvh] flex-col gap-4 p-6">
        <label className="flex min-h-11 items-center gap-2 border-b border-[var(--border)] pb-3 text-sm font-medium">
          <TableCheckbox
            checked={allSelected}
            onChange={(event) =>
              setSelected(
                event.target.checked ? new Set(orderedIds) : new Set(),
              )
            }
          />
          Todas as colunas
        </label>
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          {columns.map((column) => (
            <li key={column.id}>
              <IconCheckbox
                checked={selected.has(column.id)}
                onChange={(checked) => {
                  setSelected((current) => {
                    const next = new Set(current);
                    if (checked) next.add(column.id);
                    else next.delete(column.id);
                    return next;
                  });
                }}
                label={column.label}
                icon="view_column"
              />
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className={`btn-outline-primary min-h-11 ${tableButtonMotion}`}
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={`btn-primary min-h-11 ${tableButtonMotion}`}
            disabled={!canConfirm}
            onClick={() => onConfirm(selectedInOrder)}
          >
            {mode === "print" ? "Imprimir" : "Baixar CSV"}
          </button>
        </div>
      </div>
    </EntityDialog>
  );
}