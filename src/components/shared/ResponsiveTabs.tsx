"use client";

import { type KeyboardEvent, type ReactNode, useRef } from "react";

import {
  IconSelect,
  type IconSelectOption,
} from "@/components/shared/IconSelect";

export type ResponsiveTabCompletionStatus = "complete" | "incomplete";

export type ResponsiveTabOption<Value extends string> =
  IconSelectOption<Value> & {
    tabId: string;
    panelId: string;
    completionStatus?: ResponsiveTabCompletionStatus;
    attentionDot?: boolean;
  };

type ResponsiveTabsProps<Value extends string> = {
  label: string;
  options: readonly ResponsiveTabOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  /** Quando retorna false, a aba fica desabilitada (sem avanço por clique ou teclado). */
  canSelectTab?: (value: Value) => boolean;
  variant?: "card" | "embedded";
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
};

const tabButtonClass =
  "inline-flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl px-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] sm:flex-none sm:gap-2 sm:px-4 sm:text-sm";

function tabCompletionLabel(
  label: string,
  status?: ResponsiveTabCompletionStatus,
): string {
  if (status === "complete") return `${label} ✓`;
  return label;
}

function TabCompletionBadge({
  status,
}: {
  status?: ResponsiveTabCompletionStatus;
}) {
  if (status !== "complete") return null;
  return (
    <span
      className="material-icons text-base leading-none text-emerald-600"
      aria-hidden
    >
      check_circle
    </span>
  );
}

function TabAttentionDot({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span
      className="inline-block size-2 shrink-0 rounded-full bg-[var(--destructive)]"
      aria-hidden
    />
  );
}

export function ResponsiveTabs<Value extends string>({
  label,
  options,
  value,
  onChange,
  canSelectTab,
  variant = "card",
  actions,
  className = "",
  children,
}: ResponsiveTabsProps<Value>) {
  const isSelectable = (optionValue: Value) =>
    canSelectTab ? canSelectTab(optionValue) : true;

  const selectTab = (optionValue: Value) => {
    if (!isSelectable(optionValue)) return;
    onChange(optionValue);
  };
  const tabListRef = useRef<HTMLDivElement>(null);
  const mobileOptions: IconSelectOption<Value>[] = options.map(
    ({
      value: optionValue,
      label: optionLabel,
      icon,
      completionStatus,
      attentionDot,
    }) => ({
      value: optionValue,
      label: attentionDot
        ? `${tabCompletionLabel(optionLabel, completionStatus)} •`
        : tabCompletionLabel(optionLabel, completionStatus),
      icon,
    }),
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const currentIndex = options.findIndex((option) => option.value === value);
    let nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? options.length - 1
          : (currentIndex +
              (event.key === "ArrowRight" ? 1 : -1) +
              options.length) %
            options.length;
    if (canSelectTab) {
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (direction !== 0) {
        for (let step = 0; step < options.length; step += 1) {
          const candidate = options[nextIndex];
          if (isSelectable(candidate.value)) break;
          nextIndex =
            (nextIndex + direction + options.length) % options.length;
        }
      } else if (event.key === "Home") {
        nextIndex = options.findIndex((option) => isSelectable(option.value));
        if (nextIndex < 0) nextIndex = currentIndex;
      } else if (event.key === "End") {
        nextIndex = -1;
        for (let i = options.length - 1; i >= 0; i -= 1) {
          if (isSelectable(options[i].value)) {
            nextIndex = i;
            break;
          }
        }
        if (nextIndex < 0) nextIndex = currentIndex;
      }
    }
    const nextOption = options[nextIndex];
    selectTab(nextOption.value);
    Array.from(
      tabListRef.current?.querySelectorAll<HTMLButtonElement>(
        "[data-tab-value]",
      ) ?? [],
    )
      .find((tab) => tab.dataset.tabValue === String(nextOption.value))
      ?.focus();
  };

  return (
    <section
      className={`${variant === "embedded" ? "min-h-0 flex flex-1 flex-col" : "min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)]"} ${className}`}
    >
      <div className="flex min-h-14 w-full items-center gap-2 border-b border-[var(--border)] bg-[var(--card-secondary)] p-3 sm:px-4">
        <IconSelect
          label={label}
          options={mobileOptions.map((option) => ({
            ...option,
            label: isSelectable(option.value)
              ? option.label
              : `${option.label} (bloqueada)`,
          }))}
          value={value}
          onChange={selectTab}
          className="relative min-w-0 flex-1 md:hidden"
        />
        <div
          ref={tabListRef}
          role="tablist"
          aria-label={label}
          className="hidden min-w-0 flex-1 items-center gap-1 md:flex"
        >
          {options.map((option) => {
            const selected = value === option.value;
            const selectable = isSelectable(option.value);
            const completionHint =
              option.completionStatus === "complete" ? "concluída" : undefined;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                id={option.tabId}
                data-tab-value={String(option.value)}
                aria-controls={option.panelId}
                aria-selected={selected}
                aria-disabled={!selectable || undefined}
                disabled={!selectable}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(option.value)}
                onKeyDown={handleKeyDown}
                className={`${tabButtonClass} ${selected ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm" : "text-[var(--muted)] hover:bg-[var(--card)]/70"} ${!selectable ? "cursor-not-allowed opacity-45 hover:bg-transparent" : ""}`}
              >
                {option.icon ? (
                  <span className="material-icons text-lg" aria-hidden="true">
                    {option.icon}
                  </span>
                ) : null}
                {option.label}
                <TabAttentionDot show={option.attentionDot} />
                <TabCompletionBadge status={option.completionStatus} />
                {option.attentionDot ? (
                  <span className="sr-only">, pendência de vínculo</span>
                ) : null}
                {completionHint ? (
                  <span className="sr-only">, {completionHint}</span>
                ) : null}
              </button>
            );
          })}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
