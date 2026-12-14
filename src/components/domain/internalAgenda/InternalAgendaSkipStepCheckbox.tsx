"use client";

import { IconCheckbox } from "@/components/shared/IconCheckbox";

type Props = {
  checked: boolean;
  disabled?: boolean;
  label: string;
  description?: string;
  onChange: (checked: boolean) => void;
};

/** Marca a etapa opcional como concluída sem enviar conteúdo. */
export function InternalAgendaSkipStepCheckbox({
  checked,
  disabled = false,
  label,
  description = "Você poderá avançar e publicar sem este conteúdo.",
  onChange,
}: Props) {
  return (
    <div className="space-y-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/40 p-3">
      <IconCheckbox
        name="skip-optional-step"
        label={label}
        icon="skip_next"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
      {description ? (
        <p className="pl-1 text-xs text-[var(--muted)]">{description}</p>
      ) : null}
    </div>
  );
}
