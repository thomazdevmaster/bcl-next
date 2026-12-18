"use client";

import Image from "next/image";

import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import type { PollOption } from "@/domains/polls/types";

export function PollBallotChoiceList({
  options,
  selectionMode,
  selectedIds,
  otherSelected,
  onToggle,
}: {
  options: PollOption[];
  selectionMode: "single" | "multiple" | null;
  selectedIds: number[];
  otherSelected: boolean;
  onToggle: (optionId: number, checked: boolean) => void;
}) {
  const isMultiple = selectionMode === "multiple";

  return (
    <ul className="space-y-4">
      {options.map((option) => {
        const selected = selectedIds.includes(option.id);
        const isOther = option.optionKind === "other";
        return (
          <li
            key={option.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              {option.imageUrl ? (
                <div className="relative mx-auto aspect-[4/3] w-full max-w-[220px] shrink-0 overflow-hidden rounded-lg border border-[var(--border)] sm:mx-0">
                  <Image
                    src={option.imageUrl}
                    alt=""
                    fill
                    unoptimized
                    sizes="220px"
                    className="object-cover"
                  />
                </div>
              ) : option.audioUrl ? (
                <div className="mx-auto flex aspect-[4/3] w-full max-w-[220px] shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--muted)]/10 p-2 sm:mx-0">
                  <audio
                    controls
                    preload="metadata"
                    className="w-full max-w-full"
                    src={option.audioUrl}
                  >
                    Áudio da alternativa
                  </audio>
                </div>
              ) : null}
              <div className="min-w-0 flex-1 space-y-3">
                <IconCheckbox
                  name={`option-${option.id}`}
                  label={`${option.letter}) ${option.label}`}
                  icon={isMultiple ? "check_box" : "radio_button_checked"}
                  checked={selected}
                  onChange={(value) => onToggle(option.id, value)}
                />
                {isOther && (selected || otherSelected) && selected ? (
                  <FormStageField
                    name="otherText"
                    label="Descreva sua opção"
                    type="text"
                    infoMessage="Obrigatório ao marcar «Outra»."
                  />
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}