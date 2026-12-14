"use client";

type RoleAccessSwitchProps = {
  id?: string;
  checked: boolean;
  disabled?: boolean;
  label: string;
  describedBy?: string;
  onChange: (checked: boolean) => void;
};

export function RoleAccessSwitch({
  id,
  checked,
  disabled = false,
  label,
  describedBy,
  onChange,
}: RoleAccessSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      disabled={disabled}
      className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 ${checked ? "text-[var(--color-brand-strong)]" : "text-[var(--muted)]"}`}
      onClick={() => onChange(!checked)}
    >
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
          checked
            ? "bg-[var(--color-brand)]"
            : "bg-[var(--border)]"
        }`}
        aria-hidden="true"
      >
        <span
          className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-[var(--color-white)] shadow-sm transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
