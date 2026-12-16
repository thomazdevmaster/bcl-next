"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";

import { FormStageField } from "@/components/forms/FormStageField";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  createEnrollmentRequiredDocument,
  deleteEnrollmentRequiredDocument,
  listEnrollmentRequiredDocuments,
  updateEnrollmentRequiredDocument,
} from "@/domains/enrollments/api";
import {
  enrollmentRequiredDocumentCreateSchema,
  type EnrollmentRequiredDocumentCreateValues,
} from "@/domains/enrollments/schemas/enrollment.schema";
import type { EnrollmentRequiredDocument } from "@/domains/enrollments/types";
import { listDocumentTemplates } from "@/domains/documents/templateApi";
import type { DocumentTemplate } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

const CREATE_DEFAULTS: EnrollmentRequiredDocumentCreateValues = {
  code: "",
  name: "",
  description: "",
  signatureRequired: false,
};

export function EnrollmentRequiredDocumentsPanel() {
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "enrollment_documents", "create", permissions);
  const canUpdate = can(roles, "enrollment_documents", "update", permissions);
  const canDelete = can(roles, "enrollment_documents", "delete", permissions);
  const [items, setItems] = useState<EnrollmentRequiredDocument[]>([]);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] =
    useState<EnrollmentRequiredDocument | null>(null);
  const form = useForm<EnrollmentRequiredDocumentCreateValues>({
    defaultValues: CREATE_DEFAULTS,
    resolver: zodResolver(enrollmentRequiredDocumentCreateSchema),
    mode: "onTouched",
  });

  async function reload() {
    const [documents, templateRows] = await Promise.all([
      listEnrollmentRequiredDocuments(),
      listDocumentTemplates({ activeOnly: true }),
    ]);
    setItems(documents);
    setTemplates(templateRows);
  }

  useEffect(() => {
    void reload().catch((caught) => {
      setError(
        userFacingError(caught, "Não foi possível carregar os documentos."),
      );
    });
  }, []);

  async function save(item: EnrollmentRequiredDocument) {
    setBusyId(item.id);
    setError(null);
    try {
      await updateEnrollmentRequiredDocument(item.id, item);
      await reload();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o documento."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-4">
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {items.map((item) => (
        <article
          key={item.id}
          className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <h2 className="text-base font-semibold">{item.name}</h2>
          <p className="text-sm text-[var(--muted)]">{item.code}</p>
          <IconSelect
            label={`Template de ${item.name}`}
            options={[
              { value: "", label: "Selecione…", icon: "more_horiz" },
              ...templates.map((template) => ({
                value: String(template.id),
                label: template.name,
                icon: "article",
              })),
            ]}
            value={item.templateId ? String(item.templateId) : ""}
            disabled={!canUpdate}
            onChange={(value) =>
              setItems((current) =>
                current.map((row) =>
                  row.id === item.id
                    ? {
                        ...row,
                        templateId: value ? Number(value) : null,
                      }
                    : row,
                ),
              )
            }
          />
          <IconCheckbox
            checked={item.required}
            icon="priority_high"
            label="Obrigatório"
            disabled={!canUpdate}
            onChange={(checked) =>
              setItems((current) =>
                current.map((row) =>
                  row.id === item.id ? { ...row, required: checked } : row,
                ),
              )
            }
          />
          <IconCheckbox
            checked={Boolean(item.signatureRequired)}
            icon="draw"
            label="Assinatura obrigatória"
            disabled={!canUpdate}
            onChange={(checked) =>
              setItems((current) =>
                current.map((row) =>
                  row.id === item.id
                    ? { ...row, signatureRequired: checked }
                    : row,
                ),
              )
            }
          />
          <IconCheckbox
            checked={item.minorOnly}
            icon="child_care"
            label="Somente menor de idade"
            disabled={!canUpdate}
            onChange={(checked) =>
              setItems((current) =>
                current.map((row) =>
                  row.id === item.id ? { ...row, minorOnly: checked } : row,
                ),
              )
            }
          />
          <IconCheckbox
            checked={item.active}
            icon="toggle_on"
            label="Ativo"
            disabled={!canUpdate}
            onChange={(checked) =>
              setItems((current) =>
                current.map((row) =>
                  row.id === item.id ? { ...row, active: checked } : row,
                ),
              )
            }
          />
          <div className="flex flex-wrap gap-2">
            {canUpdate ? (
              <button
                type="button"
                className="btn-primary inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold"
                disabled={busyId === item.id}
                onClick={() => void save(item)}
              >
                Salvar
              </button>
            ) : null}
            {canDelete ? (
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
                disabled={busyId === item.id}
                onClick={() => setPendingDelete(item)}
              >
                Excluir
              </button>
            ) : null}
          </div>
        </article>
      ))}
      {canCreate ? (
        <FormProvider {...form}>
          <form
            className="grid gap-3 rounded-2xl border border-dashed border-[var(--border)] p-4"
            noValidate
            onSubmit={form.handleSubmit((values) => {
              setError(null);
              void createEnrollmentRequiredDocument({
                ...values,
                required: true,
                signatureRequired: values.signatureRequired,
                minorOnly: false,
                active: true,
                sortOrder: items.length * 10 + 10,
              })
                .then(() => {
                  form.reset(CREATE_DEFAULTS);
                  return reload();
                })
                .catch((caught) =>
                  setError(userFacingError(caught, "Não foi possível criar.")),
                );
            })}
          >
            <h2 className="text-base font-semibold">Novo documento obrigatório</h2>
            <FormStageField<EnrollmentRequiredDocumentCreateValues>
              name="code"
              label="Código"
              required
            />
            <FormStageField<EnrollmentRequiredDocumentCreateValues>
              name="name"
              label="Nome"
              required
            />
            <FormStageField<EnrollmentRequiredDocumentCreateValues>
              name="description"
              label="Descrição"
              optionalMessage="Opcional."
            />
            <Controller
              name="signatureRequired"
              control={form.control}
              render={({ field }) => (
                <FormFieldValidationShell
                  name="signatureRequired"
                  label="Assinatura obrigatória"
                  value={field.value ? "true" : ""}
                  description="Quando marcado, a matrícula só efetiva após o arquivo assinado."
                  renderControl={() => (
                    <IconCheckbox
                      checked={Boolean(field.value)}
                      icon="draw"
                      label="Assinatura obrigatória"
                      onChange={field.onChange}
                    />
                  )}
                />
              )}
            />
            <button
              type="submit"
              className="btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold"
            >
              Adicionar
            </button>
          </form>
        </FormProvider>
      ) : null}
      <ConfirmationDialog
        open={pendingDelete != null}
        title="Excluir documento"
        description="O documento sai do catálogo da matrícula. Se já tiver sido gerado em alguma matrícula, a exclusão é recusada e você pode desativá-lo."
        confirmLabel="Excluir"
        danger
        busy={busyId != null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          setBusyId(pendingDelete.id);
          setError(null);
          void deleteEnrollmentRequiredDocument(pendingDelete.id)
            .then(() => {
              setPendingDelete(null);
              return reload();
            })
            .catch((caught) =>
              setError(userFacingError(caught, "Não foi possível excluir.")),
            )
            .finally(() => setBusyId(null));
        }}
      />
    </div>
  );
}
