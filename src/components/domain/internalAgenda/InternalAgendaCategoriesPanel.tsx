"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  deleteInternalAgendaCategory,
  listInternalAgendaCategories,
  saveInternalAgendaCategory,
} from "@/domains/internalAgenda/api";
import { internalAgendaCategoryIconOptions } from "@/domains/internalAgenda/categoryIcons";
import {
  type InternalAgendaCategoryFormValues,
  internalAgendaCategorySchema,
} from "@/domains/internalAgenda/schemas/category.schema";
import type { InternalAgendaCategory } from "@/domains/internalAgenda/types";
import { userFacingError } from "@/lib/userMessages";

const emptyCategory: InternalAgendaCategoryFormValues = {
  name: "",
  description: "",
  icon: "event",
  active: true,
  presenceRequired: false,
  usesDocuments: false,
  usesPolls: false,
  usesRepertoire: false,
  usesThemeAudio: false,
  publicByDefault: false,
};

function toFormValues(
  category: InternalAgendaCategory,
): InternalAgendaCategoryFormValues {
  return {
    name: category.name,
    description: category.description ?? "",
    icon: category.icon,
    active: category.active,
    presenceRequired: category.presenceRequired,
    usesDocuments: Boolean(category.usesDocuments),
    usesPolls: Boolean(category.usesPolls),
    usesRepertoire: Boolean(category.usesRepertoire),
    usesThemeAudio: Boolean(category.usesThemeAudio),
    publicByDefault: Boolean(category.publicByDefault),
  };
}

export function InternalAgendaCategoriesPanel() {
  const { roles, permissions } = useAuth();
  const canManage = can(roles, "internal_agenda", "update", permissions);
  const [categories, setCategories] = useState<InternalAgendaCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<InternalAgendaCategory | null>(null);
  const [deleting, setDeleting] = useState<InternalAgendaCategory | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const form = useForm<InternalAgendaCategoryFormValues>({
    resolver: zodResolver(internalAgendaCategorySchema),
    defaultValues: emptyCategory,
    mode: "onTouched",
  });

  const sorted = useMemo(
    () =>
      [...categories].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [categories],
  );

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCategories(await listInternalAgendaCategories());
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar as categorias."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (!formOpen || !editing) return;
    void form.trigger();
  }, [editing, form, formOpen]);

  const closeDialog = () => {
    if (saving) return;
    setSaveError(null);
    setFormOpen(false);
    setEditing(null);
    form.reset(emptyCategory);
  };

  const openCreate = () => {
    setEditing(null);
    form.reset(emptyCategory);
    setSaveError(null);
    setFormOpen(true);
  };

  const openEdit = (category: InternalAgendaCategory) => {
    setEditing(category);
    form.reset(toFormValues(category));
    setSaveError(null);
    setFormOpen(true);
  };

  const saveCategory = async (values: InternalAgendaCategoryFormValues) => {
    setSaving(true);
    setSaveError(null);
    try {
      await saveInternalAgendaCategory(values, editing);
      closeDialog();
      await loadCategories();
    } catch (caught) {
      setSaveError(userFacingError(caught, "Não foi possível salvar."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando categorias…" />;
  }

  return (
    <div className="space-y-4">
      {canManage ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)]"
          >
            <span className="material-icons text-lg" aria-hidden>
              add
            </span>
            Nova categoria
          </button>
        </div>
      ) : null}

      {error ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--destructive)]/40 bg-[var(--destructive)]/5 p-4 text-sm text-[var(--destructive)]"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-2"
            onClick={() => void loadCategories()}
          >
            Tentar novamente
          </button>
        </div>
      ) : null}

      {!error && sorted.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-[var(--muted)]">
          Nenhuma categoria cadastrada.
        </p>
      ) : null}

      {sorted.length > 0 ? (
        <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
          {sorted.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium">{category.name}</p>
                <p className="text-xs text-[var(--muted)]">
                  {category.presenceRequired
                    ? "Convocação (presença obrigatória)"
                    : "Convite (presença opcional)"}
                  {!category.active ? " · Inativa" : ""}
                </p>
              </div>
              {canManage ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    className="min-h-11 rounded-lg border border-[var(--border)] px-3 text-sm"
                    aria-label={`Editar ${category.name}`}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(category)}
                    className="min-h-11 rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--danger)]"
                    aria-label={`Excluir ${category.name}`}
                  >
                    Excluir
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      <EntityDialog
        open={formOpen}
        title={editing ? "Editar categoria" : "Nova categoria"}
        description="Tipo de reunião ou convocação da agenda interna."
        size="lg"
        placement="bottom"
        onClose={closeDialog}
      >
        <FormProvider {...form}>
          <form
            noValidate
            className="flex max-h-[min(75dvh,40rem)] flex-col"
            onSubmit={form.handleSubmit(saveCategory)}
          >
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pr-1">
              {saveError ? (
                <p className="text-sm text-[var(--danger)]" role="alert">
                  {saveError}
                </p>
              ) : null}
              <FormStageBlock title="Dados" surface="plain">
                <FormStageField
                  name="name"
                  label="Nome"
                  required
                  wide
                  validatedOnOpen={Boolean(editing)}
                />
                <CategoryIconField validatedOnOpen={Boolean(editing)} />
                <FormStageField
                  name="description"
                  label="Descrição"
                  type="textarea"
                  wide
                  validatedOnOpen={Boolean(editing)}
                />
                <IconCheckbox
                  name="presenceRequired"
                  label="Presença obrigatória (convocação)"
                  icon="campaign"
                  checked={form.watch("presenceRequired")}
                  onChange={(value) =>
                    form.setValue("presenceRequired", value, {
                      shouldTouch: true,
                    })
                  }
                />
                <IconCheckbox
                  name="active"
                  label="Categoria ativa"
                  icon="check_circle"
                  checked={form.watch("active")}
                  onChange={(value) =>
                    form.setValue("active", value, { shouldTouch: true })
                  }
                />
                <IconCheckbox
                  name="usesDocuments"
                  label="Aba Documentos"
                  icon="description"
                  checked={form.watch("usesDocuments")}
                  onChange={(value) =>
                    form.setValue("usesDocuments", value, { shouldTouch: true })
                  }
                />
                <IconCheckbox
                  name="usesPolls"
                  label="Aba Enquetes"
                  icon="ballot"
                  checked={form.watch("usesPolls")}
                  onChange={(value) =>
                    form.setValue("usesPolls", value, { shouldTouch: true })
                  }
                />
                <IconCheckbox
                  name="usesRepertoire"
                  label="Aba Repertório"
                  icon="queue_music"
                  checked={form.watch("usesRepertoire")}
                  onChange={(value) =>
                    form.setValue("usesRepertoire", value, {
                      shouldTouch: true,
                    })
                  }
                />
                <IconCheckbox
                  name="usesThemeAudio"
                  label="Aba Áudio tema"
                  icon="music_note"
                  checked={form.watch("usesThemeAudio")}
                  onChange={(value) =>
                    form.setValue("usesThemeAudio", value, {
                      shouldTouch: true,
                    })
                  }
                />
                <IconCheckbox
                  name="publicByDefault"
                  label="Público por padrão na agenda"
                  icon="public"
                  checked={form.watch("publicByDefault")}
                  onChange={(value) =>
                    form.setValue("publicByDefault", value, {
                      shouldTouch: true,
                    })
                  }
                />
              </FormStageBlock>
            </div>
            <div className="mt-4 flex shrink-0 flex-col-reverse gap-2 border-t border-[var(--border)] pt-3 pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn-outline-primary min-h-12 px-4"
                disabled={saving}
                onClick={closeDialog}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary min-h-12 px-4"
                disabled={saving}
              >
                {saving ? "Salvando…" : "Salvar categoria"}
              </button>
            </div>
          </form>
        </FormProvider>
      </EntityDialog>

      <ConfirmationDialog
        open={deleting != null}
        title="Excluir categoria"
        description={
          deleting
            ? `Excluir “${deleting.name}”? Só é possível se não houver itens.`
            : ""
        }
        confirmLabel="Excluir"
        danger
        busy={deletePending}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          setDeletePending(true);
          try {
            await deleteInternalAgendaCategory(deleting.id);
            setDeleting(null);
            await loadCategories();
          } catch (caught) {
            setError(userFacingError(caught, "Não foi possível excluir."));
          } finally {
            setDeletePending(false);
          }
        }}
      />
    </div>
  );
}

function CategoryIconField({
  validatedOnOpen = false,
}: {
  validatedOnOpen?: boolean;
}) {
  return (
    <Controller
      name="icon"
      render={({ field, fieldState }) => {
        const showValidation =
          validatedOnOpen || fieldState.isTouched || Boolean(fieldState.error);
        return (
          <FormFieldValidationShell
            label="Ícone Material"
            name={field.name}
            required
            description="Escolha um ícone da lista."
            state={
              fieldState.invalid
                ? "invalid"
                : showValidation
                  ? "valid"
                  : "info"
            }
            message={fieldState.error?.message}
            labelForControl={false}
            renderControl={({ id, describedBy, invalid, className }) => (
              <IconSelect
                id={id}
                label="Ícone Material"
                options={internalAgendaCategoryIconOptions(field.value)}
                value={field.value ?? ""}
                required
                onChange={field.onChange}
                onBlur={field.onBlur}
                onTriggerRef={field.ref}
                describedBy={describedBy}
                invalid={invalid}
                triggerClassName={`${className} !pr-3`}
              />
            )}
          />
        );
      }}
    />
  );
}
