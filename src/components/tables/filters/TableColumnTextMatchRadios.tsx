"use client";

import type { TextColumnFilterMatch } from "../core/table-features";

export function TableColumnTextMatchRadios({
  columnId,
  columnLabel,
  value,
  onChange,
  compact = false,
}: {
  columnId: string;
  columnLabel: string;
  value: TextColumnFilterMatch;
  onChange: (match: TextColumnFilterMatch) => void;
  compact?: boolean;
}) {
  const name = `table-filter-match-${columnId}`;
  const labelClass = compact
    ? "inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-xs text-[var(--foreground)]"
    : "inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm";

  const choices: { value: TextColumnFilterMatch; label: string }[] = [
    { value: "contains", label: "Contém" },
    { value: "exact", label: "Exato" },
  ];

  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="sr-only">Modo de busca: {columnLabel}</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {choices.map((choice) => (
          <label key={choice.value} className={labelClass}>
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
              className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-[var(--primary)]"
            />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}