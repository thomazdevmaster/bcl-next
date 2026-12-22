"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FIELD_STATUS, type ValidationState } from "@/components/forms/core";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { IconSelect } from "@/components/shared/IconSelect";
import type { CrudOption } from "@/domains/crudConfig";
import { formatPhoneNumber } from "@/domains/people/formatting";
import {
  type GuardianFormValues,
  guardianSchema,
} from "@/domains/users/schemas/guardian.schema";
import { UserApprovalGuardianDataReview } from "@/components/domain/users/UserApprovalDataReview";

export const NEW_GUARDIAN_VALUE = "__new_guardian__";

export type GuardianStageHandlers = {
  validate: () => Promise<boolean>;
};

type GuardianPersonChoice = CrudOption & { hasUser: boolean };

type Props = {
  values: Record<string, unknown>;
  people: GuardianPersonChoice[];
  relationshipOptions: CrudOption[];
  onChange: (name: string, value: unknown) => void;
  onRegisterHandlers: (handlers: GuardianStageHandlers | null) => void;
  readOnly?: boolean;
  approvalReview?: boolean;
};

function stringValue(values: Record<string, unknown>, name: string): string {
  return String(values[name] ?? "");
}

function localToday(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

export function UserGuardianStage({
  values,
  people,
  relationshipOptions,
  onChange,
  onRegisterHandlers,
  readOnly = false,
  approvalReview = false,
}: Props) {
  const form = useForm<GuardianFormValues>({
    defaultValues: {
      guardianId: stringValue(values, "guardianId"),
      guardianRelationship: stringValue(values, "guardianRelationship"),
      guardian: {
        fullName: stringValue(values, "guardian.fullName"),
        birthDate: stringValue(values, "guardian.birthDate"),
        phone: stringValue(values, "guardian.phone"),
        email: stringValue(values, "guardian.email"),
        username: stringValue(values, "guardian.username"),
      },
    },
    resolver: zodResolver(guardianSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });
  const { control, trigger, setValue } = form;
  const guardianId = useWatch({ control, name: "guardianId" });
  const today = localToday();

  useEffect(() => {
    onRegisterHandlers({ validate: () => trigger() });
    return () => onRegisterHandlers(null);
  }, [onRegisterHandlers, trigger]);

  const syncFlatValue =
    (
      path:
        | keyof GuardianFormValues
        | `guardian.${keyof GuardianFormValues["guardian"]}`,
    ) =>
    () => {
      if (path.startsWith("guardian.")) {
        const field = path.slice(
          "guardian.".length,
        ) as keyof GuardianFormValues["guardian"];
        onChange(path, form.getValues(`guardian.${field}`));
      } else if (path === "guardianId" || path === "guardianRelationship") {
        onChange(path, form.getValues(path));
      }
    };

  if (approvalReview && readOnly) {
    return (
      <UserApprovalGuardianDataReview
        values={values}
        people={people}
        relationshipOptions={relationshipOptions}
        onRegisterHandlers={onRegisterHandlers}
      />
    );
  }

  return (
    <FormProvider {...form}>
      <div className="grid gap-4">
        <FormStageBlock title="Responsável" surface="plain" className="!pb-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <GuardianSelectField
              name="guardianId"
              label="Pessoa responsável"
              required
              disabled={readOnly}
              options={[
                { value: "", label: "Selecione um usuário…" },
                ...people.filter(
                  (person) => person.hasUser || person.value === guardianId,
                ),
                { value: NEW_GUARDIAN_VALUE, label: "Novo responsável" },
              ]}
              emptyMessage="Selecione um usuário existente ou escolha Novo responsável."
              onValueChange={(value) => {
                onChange("guardianId", value);
                if (value !== NEW_GUARDIAN_VALUE) {
                  for (const field of [
                    "fullName",
                    "birthDate",
                    "phone",
                    "email",
                    "username",
                  ] as const) {
                    setValue(`guardian.${field}`, "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    onChange(`guardian.${field}`, "");
                  }
                }
              }}
            />
            <GuardianSelectField
              name="guardianRelationship"
              label="Parentesco"
              required={Boolean(guardianId)}
              disabled={readOnly}
              emptyMessage={
                guardianId
                  ? "Selecione o parentesco."
                  : "Opcional até selecionar a pessoa responsável."
              }
              options={relationshipOptions}
              onValueChange={(value) => onChange("guardianRelationship", value)}
            />
          </div>
        </FormStageBlock>

        {guardianId === NEW_GUARDIAN_VALUE ? (
          <FormStageBlock title="Cadastrar novo responsável" surface="plain">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormStageField<GuardianFormValues>
                name="guardian.fullName"
                label="Nome completo"
                autoComplete="name"
                className="sm:col-span-2"
                disabled={readOnly}
                required
                infoMessage="Informe nome e sobrenome do responsável."
                onEdit={syncFlatValue("guardian.fullName")}
              />
              <FormStageField<GuardianFormValues>
                name="guardian.birthDate"
                label="Data de nascimento"
                type="date"
                max={today}
                disabled={readOnly}
                required
                onEdit={syncFlatValue("guardian.birthDate")}
              />
              <FormStageField<GuardianFormValues>
                name="guardian.phone"
                label="Telefone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="(00) 00000-0000"
                formatValue={formatPhoneNumber}
                disabled={readOnly}
                required
                onEdit={syncFlatValue("guardian.phone")}
              />
              <FormStageField<GuardianFormValues>
                name="guardian.email"
                label="E-mail"
                type="email"
                disabled={readOnly}
                autoComplete="email"
                required={false}
                optionalMessage="Opcional."
                validateOnChange="guardian.email"
                onEdit={syncFlatValue("guardian.email")}
              />
              <FormStageField<GuardianFormValues>
                name="guardian.username"
                label="Nome de usuário"
                autoComplete="username"
                placeholder="nome.sobrenome"
                disabled={readOnly}
                formatValue={(value) =>
                  value.toLowerCase().replace(/\s+/g, ".")
                }
                required={false}
                optionalMessage="Opcional; em branco, será gerado automaticamente."
                onEdit={syncFlatValue("guardian.username")}
              />
            </div>
          </FormStageBlock>
        ) : null}
      </div>
    </FormProvider>
  );
}

function GuardianSelectField({
  name,
  label,
  options,
  required,
  emptyMessage,
  disabled = false,
  onValueChange,
}: {
  name: "guardianId" | "guardianRelationship";
  label: string;
  options: CrudOption[];
  required: boolean;
  emptyMessage: string;
  disabled?: boolean;
  onValueChange: (value: string) => void;
}) {
  const { control } = useFormContext<GuardianFormValues>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const empty = field.value === "";
        const state: ValidationState = fieldState.error
          ? "invalid"
          : empty
            ? "warning"
            : "valid";
        const status = FIELD_STATUS[state];
        return (
          <FormFieldValidationShell
            label={label}
            name={field.name}
            required={required}
            disabled={disabled}
            value={field.value}
            onBlur={field.onBlur}
            state={state}
            message={empty ? emptyMessage : fieldState.error?.message}
            renderControl={({ id, describedBy, invalid }) => (
              <IconSelect
                id={id}
                label={label}
                options={options.map((option) => ({
                  ...option,
                  icon:
                    option.icon ??
                    (option.value === ""
                      ? "more_horiz"
                      : option.value === NEW_GUARDIAN_VALUE
                        ? "person_add"
                        : name === "guardianId"
                          ? "person"
                          : "family_restroom"),
                }))}
                value={field.value}
                disabled={disabled}
                required={required}
                invalid={invalid}
                describedBy={describedBy}
                onTriggerRef={field.ref}
                onBlur={field.onBlur}
                triggerClassName={`${status.border} pr-3`}
                onChange={(value) => {
                  field.onChange(value);
                  onValueChange(value);
                }}
              />
            )}
          />
        );
      }}
    />
  );
}
