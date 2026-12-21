"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  FormProvider,
  useForm,
} from "react-hook-form";

import { RolePermissionsMatrix } from "@/components/domain/roles/RolePermissionsMatrix";
import { FormStageField } from "@/components/forms/FormStageField";
import {
  resolveFieldMessage,
  resolveFieldValidationState,
} from "@/components/forms/formStageFieldState";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { MusicLoader } from "@/components/MusicLoader";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  collectCatalogPermissionKeys,
  sanitizeRolePermissions,
} from "@/domains/roles/permissionsMatrix";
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
  /** Exibe «Voltar para Papéis» (fluxo mobile). */
  showBack?: boolean;
  onBack?: () => void;
  onSubmit: (values: RoleFormValues) => Promise<void>;
  onDelete: () => void;
  onOpenUsers: () => void;
  onCancel?: () => void;
};

export function RoleDetailPanel({
  catalog,
  selectedId,
  selected,
  saving,
  error,
  showBack = false,
  onBack,
  onSubmit,
  onDelete,
  onOpenUsers,
  onCancel,
}: RoleDetailPanelProps) {
  const isNew = selectedId === "new";
  const locked = Boolean(selected?.locked);
  const [identityOpen, setIdentityOpen] = useState(isNew);
  const [isDesktop, setIsDesktop] = useState(false);
  const form = useForm<RoleFormValues>({
    defaultValues: emptyRoleFormValues,
    resolver: zodResolver(roleFormSchema),
    mode: "onChange",
  });

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(min-width: 960px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (isNew) {
      form.reset(emptyRoleFormValues);
      setIdentityOpen(true);
      return;
    }
    if (!selected) return;
    form.reset({
      code: selected.code,
      name: selected.name,
      description: selected.description ?? "",
      permissions: sanitizeRolePermissions(selected.permissions, catalog),
    });
    setIdentityOpen(false);
  }, [catalog, form, isNew, selected, selectedId]);

  const memberCount = selected?.users.length ?? 0;
  const watchedName = form.watch("name");
  const watchedCode = form.watch("code");
  const title = isNew
    ? watchedName.trim() || "Novo papel"
    : selected?.name || watchedName || "Papel";
  const metaParts = [
    watchedCode || selected?.code,
    !isNew
      ? `${memberCount} usuário${memberCount === 1 ? "" : "s"}`
      : null,
    selected?.createdBy ?? null,
  ].filter(Boolean);

  const saveButton = (
    <button
      type="submit"
      className={`btn-primary inline-flex items-center justify-center gap-2 px-4 ${
        isDesktop ? "min-h-11" : "min-h-12 w-full"
      }`}
      disabled={saving || locked}
    >
      {saving ? (
        <MusicLoader compact label="Salvando…" />
      ) : (
        <>
          <span className="material-icons text-xl" aria-hidden="true">
            check
          </span>
          Salvar papel
        </>
      )}
    </button>
  );

  return (
    <FormProvider {...form}>
      <form
        noValidate
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        {showBack && onBack ? (
          <button
            type="button"
            className="mb-3 inline-flex min-h-11 w-fit items-center gap-1 rounded-lg px-1 text-sm font-semibold text-[var(--color-brand-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] min-[960px]:hidden"
            onClick={onBack}
          >
            <span className="material-icons text-xl" aria-hidden="true">
              arrow_back
            </span>
            Voltar para Papéis
          </button>
        ) : null}

        <header className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-[var(--muted)] transition hover:bg-[var(--accent)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                aria-label="Editar identificação do papel"
                disabled={saving}
                onClick={() => setIdentityOpen(true)}
              >
                <span className="material-icons text-xl" aria-hidden="true">
                  edit
                </span>
              </button>
            </div>
            {metaParts.length > 0 ? (
              <p className="mt-1 text-sm text-[var(--muted)]">
                {metaParts.join(" · ")}
              </p>
            ) : null}
            {locked ? (
              <p className="mt-2 text-sm text-[var(--muted)]">
                O Administrador tem poder total em todas as telas e CRUDs do
                catálogo. As permissões abaixo ficam sempre ativas e não podem
                ser alteradas.
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {!isNew && selected ? (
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
            ) : null}
            {isDesktop ? saveButton : null}
          </div>
        </header>

        {error ? (
          <p
            className="mt-4 rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <div
          className={`mt-4 min-h-0 flex-1 space-y-4 ${
            isDesktop ? "pb-4" : "pb-28"
          }`}
        >
          <Controller
            name="permissions"
            control={form.control}
            render={({ field }) => (
              <RolePermissionsMatrix
                catalog={catalog}
                permissions={
                  locked
                    ? collectCatalogPermissionKeys(catalog)
                    : field.value
                }
                locked={locked}
                disabled={saving}
                onChange={field.onChange}
              />
            )}
          />

          {!isNew && selected && !selected.locked ? (
            <div className="pt-2">
              <button
                type="button"
                className="btn-danger min-h-11 px-4"
                disabled={saving}
                onClick={onDelete}
              >
                Excluir papel
              </button>
            </div>
          ) : null}
        </div>

        {!isDesktop ? (
          <div className="sticky bottom-0 z-10 -mx-1 border-t border-[var(--border)] bg-[var(--background)]/95 px-1 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
            {saveButton}
            {onCancel ? (
              <button
                type="button"
                className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-xl text-sm font-semibold text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                disabled={saving}
                onClick={onCancel}
              >
                Cancelar
              </button>
            ) : null}
          </div>
        ) : null}

        <EntityDialog
          open={identityOpen}
          title={isNew ? "Novo papel" : "Editar identificação"}
          description="Nome, código e descrição do papel."
          size="md"
          placement="mobile-full"
          confirmBeforeClose={false}
          onClose={() => {
            if (isNew) {
              onCancel?.();
              return;
            }
            setIdentityOpen(false);
          }}
        >
          <div className="space-y-4 p-4 sm:p-5">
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
            <DescriptionField disabled={saving} validatedOnOpen={!isNew} />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn-secondary min-h-11 px-4"
                disabled={saving}
                onClick={() => {
                  if (isNew) {
                    onCancel?.();
                    return;
                  }
                  setIdentityOpen(false);
                }}
              >
                {isNew ? "Cancelar" : "Fechar"}
              </button>
              <button
                type="button"
                className="btn-primary min-h-11 px-4"
                disabled={saving}
                onClick={async () => {
                  const valid = await form.trigger([
                    "name",
                    "code",
                    "description",
                  ]);
                  if (!valid) return;
                  setIdentityOpen(false);
                }}
              >
                {isNew ? "Continuar" : "Aplicar"}
              </button>
            </div>
          </div>
        </EntityDialog>
      </form>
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
