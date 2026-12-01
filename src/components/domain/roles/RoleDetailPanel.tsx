"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  FormProvider,
  useForm,
} from "react-hook-form";

import { RolePermissionsMatrix } from "@/components/domain/roles/RolePermissionsMatrix";
import { FormStageActions } from "@/components/forms/FormStageActions";
import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormView } from "@/components/forms/core/FormView";
import {
  resolveFieldMessage,
  resolveFieldValidationState,
} from "@/components/forms/formStageFieldState";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { MusicLoader } from "@/components/MusicLoader";
import {
  emptyRoleFormValues,
  roleFormSchema,
  type RoleFormValues,
} from "@/domains/roles/schemas/role.schema";
import type { RoleRecord, RolesCatalogGroup } from "@/domains/roles/types";

type RoleDetailPanelProps = {
  catalog: RolesCatalogGroup[];
  selectedId: string | "new";
  selected: RoleRecord | null;
  saving: boolean;
  error: string | null;
  onSubmit: (values: RoleFormValues) => Promise<void>;
  onDelete: () => void;
  onOpenUsers: () => void;
};

export function RoleDetailPanel({
  catalog,
  selectedId,
  selected,
  saving,
  error,
  onSubmit,
  onDelete,
  onOpenUsers,
}: RoleDetailPanelProps) {
  const isNew = selectedId === "new";
  const locked = Boolean(selected?.locked);
  const form = useForm<RoleFormValues>({
    defaultValues: emptyRoleFormValues,
    resolver: zodResolver(roleFormSchema),
    mode: "onChange",
  });

  useEffect(() => {
    if (isNew) {
      form.reset(emptyRoleFormValues);
      return;
    }
    if (!selected) return;
    form.reset({
      code: selected.code,
      name: selected.name,
      description: selected.description ?? "",
      permissions: selected.permissions,
    });
  }, [form, isNew, selected, selectedId]);

  const memberCount = selected?.users.length ?? 0;
  const title = isNew ? "Novo papel" : selected?.name || "Papel";

  return (
    <FormProvider {...form}>
      <FormView
        eyebrow="Papel"
        title={title}
        description={
          locked
            ? "O Administrador permanece com acesso total e não pode ter permissões alteradas."
            : "Defina nome, permissões de telas e entidades. Os usuários do papel abrem em um painel separado."
        }
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="!p-4 sm:!p-6"
        formClassName="space-y-5"
      >
        {error ? (
          <p
            className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <FormStageBlock title="Identificação" surface="plain">
          <div className="grid gap-4 md:grid-cols-2">
            <FormStageField<RoleFormValues>
              name="name"
              label="Nome"
              type="text"
              required
              disabled={saving}
              autoComplete="off"
              validatedOnOpen={!isNew}
            />
            <FormStageField<RoleFormValues>
              name="code"
              label="Código"
              type="text"
              required
              disabled={saving}
              readOnly={!isNew}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              formatValue={(value) => value.toLowerCase()}
              infoMessage={
                isNew
                  ? "Ex.: secretario, biblioteca. Não muda depois de salvar."
                  : "O código não pode ser alterado."
              }
              validatedOnOpen={!isNew}
            />
          </div>
          <DescriptionField disabled={saving} validatedOnOpen={!isNew} />
        </FormStageBlock>

        <FormStageBlock
          title="Permissões"
          description="Marque o que este papel pode ver e alterar."
          surface="plain"
        >
          <Controller
            name="permissions"
            control={form.control}
            render={({ field }) => (
              <RolePermissionsMatrix
                catalog={catalog}
                permissions={field.value}
                locked={locked}
                disabled={saving}
                onChange={field.onChange}
              />
            )}
          />
        </FormStageBlock>

        {!isNew && selected ? (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-outline-primary inline-flex min-h-11 items-center gap-2 px-4"
              disabled={saving}
              onClick={onOpenUsers}
            >
              <span className="material-icons text-xl" aria-hidden="true">
                group
              </span>
              Usuários ({memberCount})
            </button>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-2 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          {!isNew && selected && !selected.locked ? (
            <button
              type="button"
              className="btn-danger min-h-11 px-4"
              disabled={saving}
              onClick={onDelete}
            >
              Excluir papel
            </button>
          ) : (
            <span />
          )}
          <FormStageActions
            active={0}
            total={1}
            busy={saving}
            onBack={() => undefined}
            onNext={() => undefined}
            desktop
            submitLabel="Salvar papel"
            pendingLabel="Salvando…"
            pendingContent={<MusicLoader compact label="Salvando…" />}
          />
        </div>
      </FormView>
    </FormProvider>
  );
}

function DescriptionField({
  disabled,
  validatedOnOpen,
}: {
  disabled?: boolean;
  validatedOnOpen?: boolean;
}) {
  return (
    <Controller
      name="description"
      render={({ field, fieldState, formState }) => {
        const hasValue = field.value.trim().length > 0;
        const emptyOptionalField = !hasValue;
        const state = resolveFieldValidationState({
          hasError: Boolean(fieldState.error),
          untouchedGeneratedValue: false,
          emptyOptionalField,
          hasOptionalMessage: true,
          hasBeenValidated:
            fieldState.isDirty ||
            fieldState.isTouched ||
            formState.isSubmitted ||
            Boolean(validatedOnOpen),
          hasValue,
        });
        const message = resolveFieldMessage({
          errorMessage: fieldState.error?.message,
          state,
          infoMessage:
            "Opcional. Ajuda outros administradores a entender o papel.",
          optionalMessage: "Opcional",
        });
        return (
          <FormFieldValidationShell
            label="Descrição"
            required={false}
            disabled={disabled}
            state={state}
            message={message}
            renderControl={({ id, describedBy, invalid, className }) => (
              <textarea
                ref={field.ref}
                id={id}
                name={field.name}
                rows={3}
                disabled={disabled}
                className={`${className} min-h-[5.5rem] resize-y py-3`}
                value={field.value}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
              />
            )}
          />
        );
      }}
    />
  );
}
