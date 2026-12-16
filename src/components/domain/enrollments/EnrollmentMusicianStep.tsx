"use client";

import { Controller, useFormContext } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import type { CatalogInstrument } from "@/domains/instruments/types";
import {
  EXPERIENCE_LABEL,
  type ExperienceRange,
} from "@/domains/people/types";
import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

import {
  EMPTY_SELECT_OPTION,
  EnrollmentSelectField,
} from "./EnrollmentSelectField";

const SECTION_OPTIONS = [
  "Madeiras",
  "Metais",
  "Percussão",
  "Cordas",
  "Teclas",
  "Regência",
].map((value) => ({ value, label: value, icon: "queue_music" }));

type Props = {
  instruments: CatalogInstrument[];
  readOnly?: boolean;
};

export function EnrollmentMusicianStep({
  instruments,
  readOnly = false,
}: Props) {
  const { control } = useFormContext<EnrollmentDraftPayload>();
  return (
    <FormStageBlock title="Dados de músico">
      <div className="grid gap-4 sm:grid-cols-2">
        <EnrollmentSelectField
          name="musician.section"
          label="Naipe"
          required
          disabled={readOnly}
          options={[EMPTY_SELECT_OPTION, ...SECTION_OPTIONS]}
        />
        <EnrollmentSelectField
          name="musician.experience"
          label="Tempo de experiência"
          required
          disabled={readOnly}
          options={[
            EMPTY_SELECT_OPTION,
            ...(Object.entries(EXPERIENCE_LABEL) as [ExperienceRange, string][]).map(
              ([value, label]) => ({ value, label, icon: "schedule" }),
            ),
          ]}
        />
        <EnrollmentSelectField
          name="musician.defaultVoice"
          label="Voz padrão"
          required
          disabled={readOnly}
          options={[
            EMPTY_SELECT_OPTION,
            { value: "1", label: "1ª", icon: "looks_one" },
            { value: "2", label: "2ª", icon: "looks_two" },
            { value: "3", label: "3ª", icon: "looks_3" },
            { value: "4", label: "4ª", icon: "looks_4" },
          ]}
        />
        <EnrollmentSelectField
          name="musician.playedInstrumentId"
          label="Instrumento que toca"
          required
          disabled={readOnly}
          options={[
            EMPTY_SELECT_OPTION,
            ...instruments.map((instrument) => ({
              value: String(instrument.id),
              label: instrument.name,
              icon: "piano",
            })),
          ]}
        />
        <FormStageField<EnrollmentDraftPayload>
          name="musician.joinedAt"
          label="Data de ingresso"
          type="date"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <Controller
          name="musician.ownInstrument"
          control={control}
          render={({ field }) => (
            <FormFieldValidationShell
              label="Instrumento próprio"
              name={field.name}
              value={field.value ? "true" : ""}
              state={field.value ? "valid" : "warning"}
              renderControl={() => (
                <IconCheckbox
                  checked={field.value}
                  icon="piano"
                  label="Possui instrumento próprio"
                  disabled={readOnly}
                  onChange={field.onChange}
                />
              )}
            />
          )}
        />
      </div>
    </FormStageBlock>
  );
}
