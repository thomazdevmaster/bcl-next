"use client";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { Controller, useFormContext } from "react-hook-form";

import type { AssociateRegistrationPayload } from "@/domains/associates/steps";
import type { AssociateCategory } from "@/domains/associates/types";

import {
  EMPTY_SELECT_OPTION,
  EnrollmentSelectField,
} from "../enrollments/EnrollmentSelectField";

type Props = {
  categories: AssociateCategory[];
  readOnly?: boolean;
  forceEnrollment?: boolean;
};

export function AssociateRegistrationExtras({
  categories,
  readOnly = false,
  forceEnrollment = false,
}: Props) {
  const form = useFormContext<AssociateRegistrationPayload>();
  const categoryOptions = [
    EMPTY_SELECT_OPTION,
    ...categories.map((category) => ({
      value: String(category.id),
      label: category.name,
      icon: "category",
    })),
  ];

  return (
    <FormStageBlock
      title="Associação"
      description="Categoria do sócio e data de cadastro na associação. O número de inscrição é reservado ao salvar o rascunho."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <EnrollmentSelectField
          name="categoryId"
          label="Categoria"
          options={categoryOptions}
          disabled={readOnly}
        />
        <FormStageField<AssociateRegistrationPayload>
          name="registeredAt"
          label="Data de associação"
          type="date"
          disabled={readOnly}
        />
        {!forceEnrollment ? (
          <div className="sm:col-span-2">
            <Controller
              name="deferEnrollment"
              control={form.control}
              render={({ field }) => (
                <FormFieldValidationShell
                  label="Matrícula"
                  name="deferEnrollment"
                  value={field.value ? "true" : ""}
                  state={field.value ? "valid" : "info"}
                  renderControl={() => (
                    <IconCheckbox
                      checked={Boolean(field.value)}
                      icon="school"
                      label="Fazer matrícula depois"
                      disabled={readOnly}
                      onChange={field.onChange}
                    />
                  )}
                />
              )}
            />
          </div>
        ) : null}
      </div>
    </FormStageBlock>
  );
}