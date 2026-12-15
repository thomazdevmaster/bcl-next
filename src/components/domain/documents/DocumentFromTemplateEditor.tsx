"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { DocumentTipTapEditor } from "@/components/domain/documents/DocumentTipTapEditor";
import { DestructiveAlert } from "@/components/shared/DestructiveAlert";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { InfoCallout } from "@/components/shared/InfoCallout";
import { MusicLoader } from "@/components/MusicLoader";
import {
  createDocumentFromTemplate,
  getDocumentGenerationContext,
  listDocumentCategories,
  regenerateDocumentFromTemplate,
} from "@/domains/documents/api";
import {
  getDocumentTemplate,
  listDocumentTemplates,
  publishedTemplateVersion,
} from "@/domains/documents/templateApi";
import { parseFormSchemaFields } from "@/domains/documents/templateVersionHelpers";
import {
  DOCUMENT_VISIBILITY_OPTIONS,
  type DocumentCategory,
  type DocumentTemplate,
  type DocumentVisibility,
  type TemplateFormField,
} from "@/domains/documents/types";
import {
  PRIVACY_POLICIES_TAB_HREF,
  type LegalPolicyAttach,
  finalizeLegalPolicyDocumentLink,
} from "@/domains/privacy/legalPolicyDocumentAttach";
import { navigateBackOr } from "@/lib/navigateBack";
import { userFacingError } from "@/lib/userMessages";

const LIST_HREF = "/gestao/secretaria/documentos?aba=documentos";

const schema = z.object({
  templateId: z.string().min(1, "Selecione o template."),
  title: z.string().trim().min(2, "Informe o título do documento."),
  categoryId: z.string(),
  visibility: z.enum(["internal", "public_transparency", "public_legal"]),
  referenceYear: z.string(),
});

type FormValues = z.infer<typeof schema>;

function emptyRowForList(field: TemplateFormField): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const sub of field.itemFields ?? []) {
    row[sub.key] = sub.type === "boolean" ? false : "";
  }
  return row;
}

function initialDynamicValues(
  fields: TemplateFormField[],
): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.type === "list") {
      const initialCount = Math.max(field.minItems ?? (field.required ? 1 : 0), 0);
      values[field.key] = Array.from({ length: initialCount }, () =>
        emptyRowForList(field),
      );
    } else if (field.type === "boolean") {
      values[field.key] = false;
    } else {
      values[field.key] = "";
    }
  }
  return values;
}

export function DocumentFromTemplateEditor({
  legalPolicyAttach,
  initialVisibility,
  initialTitle,
  initialDocumentCode,
  regenerateDocumentId,
  returnHref,
}: {
  legalPolicyAttach?: LegalPolicyAttach;
  initialVisibility?: DocumentVisibility;
  initialTitle?: string;
  initialDocumentCode?: string;
  regenerateDocumentId?: number;
  returnHref?: string;
} = {}) {
  const router = useRouter();
  const listHref = returnHref ?? LIST_HREF;
  const isRegenerate =
    regenerateDocumentId != null && regenerateDocumentId > 0;
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [dynamicFields, setDynamicFields] = useState<TemplateFormField[]>([]);
  const [dynamicValues, setDynamicValues] = useState<Record<string, unknown>>(
    {},
  );
  const [bodyHtml, setBodyHtml] = useState("");
  const [originalBodyHtml, setOriginalBodyHtml] = useState("");
  const [regenerateTemplateVersionId, setRegenerateTemplateVersionId] =
    useState<number | null>(null);
  const [loadingFields, setLoadingFields] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      templateId: "",
      title: initialTitle?.trim() ?? "",
      categoryId: "",
      visibility: initialVisibility ?? "internal",
      referenceYear: "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    if (isRegenerate) {
      void getDocumentGenerationContext(regenerateDocumentId)
        .then(async (context) => {
          if (cancelled) return;
          form.reset({
            templateId: String(context.templateId),
            title: context.title,
            categoryId: String(context.categoryId),
            visibility: context.visibility,
            referenceYear: context.referenceYear
              ? String(context.referenceYear)
              : "",
          });
          setRegenerateTemplateVersionId(context.templateVersionId ?? null);
          const nextFormValues =
            context.formValues && typeof context.formValues === "object"
              ? context.formValues
              : {};
          setDynamicValues(nextFormValues);
          setDynamicFields([]);
          let initialBody = context.bodyHtml?.trim() ?? "";
          if (!initialBody) {
            const detail = await getDocumentTemplate(context.templateId);
            if (cancelled) return;
            initialBody =
              publishedTemplateVersion(detail)?.bodyHtml?.trim() ?? "";
          }
          setBodyHtml(initialBody);
          setOriginalBodyHtml(initialBody);
        })
        .catch((caught) => {
          if (!cancelled) {
            setError(
              userFacingError(caught, "Não foi possível carregar o documento."),
            );
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }

    void Promise.all([
      listDocumentTemplates({ activeOnly: true }),
      listDocumentCategories(),
    ])
      .then(([templateRows, categoryRows]) => {
        if (cancelled) return;
        setTemplates(
          templateRows.filter((item) => publishedTemplateVersion(item) != null),
        );
        setCategories(categoryRows);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(
            userFacingError(caught, "Não foi possível carregar templates."),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [form, isRegenerate, regenerateDocumentId]);

  const selectedTemplateId = form.watch("templateId");

  useEffect(() => {
    if (isRegenerate) return;
    if (!selectedTemplateId) {
      setDynamicFields([]);
      setDynamicValues({});
      setBodyHtml("");
      setOriginalBodyHtml("");
      return;
    }
    let cancelled = false;
    setLoadingFields(true);
    void getDocumentTemplate(Number(selectedTemplateId))
      .then((detail) => {
        if (cancelled) return;
        const published = publishedTemplateVersion(detail);
        const parsed = parseFormSchemaFields(published?.formSchema);
        const initialBody = published?.bodyHtml ?? "";
        setDynamicFields(parsed);
        setDynamicValues(initialDynamicValues(parsed));
        setBodyHtml(initialBody);
        setOriginalBodyHtml(initialBody);
      })
      .catch(() => {
        if (!cancelled) {
          setDynamicFields([]);
          setDynamicValues({});
          setBodyHtml("");
          setOriginalBodyHtml("");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingFields(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isRegenerate, selectedTemplateId]);

  const templateOptions = useMemo(
    () =>
      templates.map((template) => ({
        value: String(template.id),
        label: template.name,
        icon: "description",
      })),
    [templates],
  );

  const categoryOptions = useMemo(
    () =>
      categories.map((category) => ({
        value: String(category.id),
        label: category.name,
        icon: "category",
      })),
    [categories],
  );

  const goBack = () => {
    if (saving) return;
    navigateBackOr(router, listHref);
  };

  const setScalarValue = (key: string, value: unknown) => {
    setDynamicValues((prev) => ({ ...prev, [key]: value }));
  };

  const addListRow = (field: TemplateFormField) => {
    setDynamicValues((prev) => {
      const current = Array.isArray(prev[field.key])
        ? (prev[field.key] as Record<string, unknown>[])
        : [];
      if (field.maxItems && current.length >= field.maxItems) {
        return prev;
      }
      return {
        ...prev,
        [field.key]: [...current, emptyRowForList(field)],
      };
    });
  };

  const removeListRow = (fieldKey: string, rowIndex: number) => {
    setDynamicValues((prev) => {
      const current = Array.isArray(prev[fieldKey])
        ? (prev[fieldKey] as Record<string, unknown>[])
        : [];
      return {
        ...prev,
        [fieldKey]: current.filter((_, idx) => idx !== rowIndex),
      };
    });
  };

  const setListCellValue = (
    fieldKey: string,
    rowIndex: number,
    subKey: string,
    value: unknown,
  ) => {
    setDynamicValues((prev) => {
      const current = Array.isArray(prev[fieldKey])
        ? (prev[fieldKey] as Record<string, unknown>[])
        : [];
      return {
        ...prev,
        [fieldKey]: current.map((row, idx) =>
          idx === rowIndex ? { ...row, [subKey]: value } : row,
        ),
      };
    });
  };

  const submit = async (values: FormValues) => {
    setSaving(true);
    setError(null);
    const template = templates.find(
      (item) => String(item.id) === values.templateId,
    );
    const published = template ? publishedTemplateVersion(template) : null;
    const templateVersionId =
      isRegenerate && regenerateTemplateVersionId != null
        ? regenerateTemplateVersionId
        : published?.id;
    if (!templateVersionId) {
      setError("Versão do template não encontrada.");
      setSaving(false);
      return;
    }
    try {
      const documentCode =
        initialDocumentCode?.trim() || legalPolicyAttach?.code || undefined;
      const sharedPayload = {
        templateVersionId,
        title: values.title,
        categoryId: values.categoryId ? Number(values.categoryId) : undefined,
        visibility: values.visibility,
        documentCode,
        referenceYear: values.referenceYear.trim()
          ? Number(values.referenceYear)
          : undefined,
        bodyHtml: bodyHtml.trim() ? bodyHtml : undefined,
        formValues:
          Object.keys(dynamicValues).length > 0 ? dynamicValues : undefined,
      };
      const record = isRegenerate
        ? await regenerateDocumentFromTemplate(regenerateDocumentId, {
            ...sharedPayload,
            bump: "minor",
            changeReason: "Edição pelo template",
          })
        : await createDocumentFromTemplate({
            templateId: Number(values.templateId),
            ...sharedPayload,
          });
      if (legalPolicyAttach) {
        await finalizeLegalPolicyDocumentLink(record.id, legalPolicyAttach);
      }
      router.replace(
        isRegenerate
          ? (returnHref ??
              `/gestao/secretaria/documentos/${regenerateDocumentId}/editar`)
          : listHref,
      );
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível gerar o documento."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando templates…" />;
  }

  const backLabel = legalPolicyAttach
    ? "← Voltar aos aceites"
    : "← Voltar aos documentos";

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <header className="space-y-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--primary)] underline-offset-2 hover:underline"
        >
          {backLabel}
        </button>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            Secretaria
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--foreground)]">
            {isRegenerate
              ? "Editar documento do template"
              : "Gerar documento a partir de template"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            {isRegenerate
              ? "Edite somente o corpo do texto. Cabeçalho e rodapé do modelo são aplicados na geração do PDF. Ao salvar, criamos uma nova versão; se já estava publicado, republicar no portal."
              : "Escolha um template publicado, preencha os campos do modelo e gere o rascunho em PDF."}
          </p>
          {isRegenerate ? (
            <p className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--card-secondary)] px-3 py-2 text-sm font-medium text-[var(--foreground)]">
              {form.watch("title")}
            </p>
          ) : null}
          {legalPolicyAttach ? (
            <InfoCallout className="mt-3">
              Este rascunho será vinculado à política{" "}
              <span className="font-mono font-semibold">{legalPolicyAttach.code}</span>.
              Depois de gerar, publique o documento no portal para exigir reaceite.
            </InfoCallout>
          ) : null}
        </div>
      </header>

      <FormProvider {...form}>
        {error ? <DestructiveAlert>{error}</DestructiveAlert> : null}
        <form
          className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:p-6"
          onSubmit={form.handleSubmit(submit)}
          noValidate
        >
          {!isRegenerate ? (
            <FormStageBlock title="Dados do documento" surface="plain">
              <Controller
                name="templateId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <IconSelect
                    label="Template publicado"
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: "", label: "Selecione…", icon: "description" },
                      ...templateOptions,
                    ]}
                    required
                    invalid={Boolean(fieldState.error)}
                  />
                )}
              />
              <FormStageField name="title" label="Título do documento" />
              <div className="grid gap-4 sm:grid-cols-3">
                <Controller
                  name="categoryId"
                  control={form.control}
                  render={({ field }) => (
                    <IconSelect
                      label="Categoria"
                      value={field.value}
                      onChange={field.onChange}
                      options={[
                        {
                          value: "",
                          label: "Usar do template",
                          icon: "category",
                        },
                        ...categoryOptions,
                      ]}
                    />
                  )}
                />
                <Controller
                  name="visibility"
                  control={form.control}
                  render={({ field }) => (
                    <IconSelect
                      label="Visibilidade"
                      value={field.value}
                      onChange={field.onChange}
                      options={DOCUMENT_VISIBILITY_OPTIONS}
                    />
                  )}
                />
                <FormStageField
                  name="referenceYear"
                  label="Ano de referência"
                  optionalMessage="Opcional"
                  inputMode="numeric"
                />
              </div>
            </FormStageBlock>
          ) : null}

          {loadingFields ? (
            <p className="text-sm text-[var(--muted)]">
              Carregando campos do template…
            </p>
          ) : null}

          {!isRegenerate && !loadingFields && dynamicFields.length > 0 ? (
            <FormStageBlock title="Campos do template" surface="plain">
              <div className="space-y-5">
                {dynamicFields.map((field) =>
                  field.type === "list" ? (
                    <DynamicListInput
                      key={field.key}
                      field={field}
                      rows={
                        Array.isArray(dynamicValues[field.key])
                          ? (dynamicValues[field.key] as Record<
                              string,
                              unknown
                            >[])
                          : []
                      }
                      disabled={saving}
                      onAddRow={() => addListRow(field)}
                      onRemoveRow={(rowIdx) =>
                        removeListRow(field.key, rowIdx)
                      }
                      onChangeCell={(rowIdx, subKey, value) =>
                        setListCellValue(field.key, rowIdx, subKey, value)
                      }
                    />
                  ) : (
                    <DynamicScalarInput
                      key={field.key}
                      field={field}
                      value={dynamicValues[field.key]}
                      disabled={saving}
                      onChange={(value) => setScalarValue(field.key, value)}
                    />
                  ),
                )}
              </div>
            </FormStageBlock>
          ) : null}

          {!loadingFields && (selectedTemplateId || isRegenerate) ? (
            <FormStageBlock title="Corpo do documento" surface="plain">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[var(--muted)]">
                  {isRegenerate
                    ? "O cabeçalho e o rodapé do template não aparecem aqui; só o conteúdo central do PDF."
                    : (
                        <>
                          Edite o conteúdo do documento antes de gerar o PDF.
                          Variáveis como{" "}
                          <code className="rounded bg-[var(--background)] px-1">
                            {"{{...}}"}
                          </code>{" "}
                          continuam sendo preenchidas automaticamente.
                        </>
                      )}
                </p>
                {bodyHtml !== originalBodyHtml ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setBodyHtml(originalBodyHtml)}
                    className="btn-outline-primary inline-flex min-h-11 items-center gap-1.5 px-3 text-xs"
                  >
                    <span className="material-icons text-[16px]" aria-hidden>
                      restart_alt
                    </span>
                    Restaurar do template
                  </button>
                ) : null}
              </div>
              <DocumentTipTapEditor
                value={bodyHtml}
                onChange={setBodyHtml}
                mode="body"
                label="Corpo do documento"
                disabled={saving}
              />
            </FormStageBlock>
          ) : null}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Link
              href={LIST_HREF}
              className="btn-outline-primary inline-flex min-h-12 items-center justify-center px-4"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary min-h-12 px-5"
            >
              {saving
                ? isRegenerate
                  ? "Salvando…"
                  : "Gerando…"
                : isRegenerate
                  ? "Gerar nova versão"
                  : "Gerar rascunho"}
            </button>
          </div>
        </form>
      </FormProvider>
    </section>
  );
}

function DynamicScalarInput({
  field,
  value,
  disabled,
  onChange,
}: {
  field: TemplateFormField;
  value: unknown;
  disabled: boolean;
  onChange: (value: unknown) => void;
}) {
  if (field.type === "boolean") {
    return (
      <IconCheckbox
        checked={Boolean(value)}
        disabled={disabled}
        onChange={(checked) => onChange(checked)}
        label={`${field.label}${field.required ? " *" : ""}`}
      />
    );
  }

  const stringVal = value == null ? "" : String(value);

  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-[var(--foreground)]">
        {field.label}
        {field.required ? " *" : ""}
      </span>
      {field.type === "textarea" ? (
        <textarea
          rows={3}
          maxLength={field.maxLength}
          required={field.required}
          disabled={disabled}
          value={stringVal}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
        />
      ) : (
        <input
          type={
            field.type === "number"
              ? "number"
              : field.type === "date"
                ? "date"
                : field.type === "email"
                  ? "email"
                  : "text"
          }
          maxLength={
            field.type === "date" || field.type === "number"
              ? undefined
              : field.maxLength
          }
          required={field.required}
          disabled={disabled}
          value={stringVal}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        />
      )}
    </label>
  );
}

function DynamicListInput({
  field,
  rows,
  disabled,
  onAddRow,
  onRemoveRow,
  onChangeCell,
}: {
  field: TemplateFormField;
  rows: Record<string, unknown>[];
  disabled: boolean;
  onAddRow: () => void;
  onRemoveRow: (rowIndex: number) => void;
  onChangeCell: (rowIndex: number, subKey: string, value: unknown) => void;
}) {
  const subFields = field.itemFields ?? [];
  const atMax = field.maxItems != null && rows.length >= field.maxItems;

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            {field.label}
            {field.required ? " *" : ""} ({rows.length})
          </p>
          <p className="text-xs text-[var(--muted)]">
            Adicione quantos itens forem necessários para este documento.
          </p>
        </div>
        <button
          type="button"
          disabled={disabled || atMax}
          className="btn-outline-primary inline-flex min-h-11 items-center gap-1.5 px-3 text-sm"
          onClick={onAddRow}
        >
          <span className="material-icons text-[18px]" aria-hidden>
            add
          </span>
          Adicionar item
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">
          Nenhum item adicionado ainda. Clique em <strong>Adicionar item</strong>.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((row, rowIndex) => (
            <div
              key={`${field.key}-${rowIndex}`}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--muted)]">
                  Item #{rowIndex + 1}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-red-600 hover:bg-red-500/10"
                  onClick={() => onRemoveRow(rowIndex)}
                >
                  <span className="material-icons text-[16px]" aria-hidden>
                    delete_outline
                  </span>
                  Remover
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {subFields.map((sub) => (
                  <DynamicScalarInput
                    key={`${rowIndex}-${sub.key}`}
                    field={sub}
                    value={row[sub.key]}
                    disabled={disabled}
                    onChange={(val) => onChangeCell(rowIndex, sub.key, val)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
