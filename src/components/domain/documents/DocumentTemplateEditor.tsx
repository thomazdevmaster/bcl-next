"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { FormProvider, useForm } from "react-hook-form";

import { FormStageActions } from "@/components/forms/FormStageActions";
import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormStageProgress } from "@/components/forms/FormStageProgress";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { DocumentTipTapEditor } from "@/components/domain/documents/DocumentTipTapEditor";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { MusicLoader } from "@/components/MusicLoader";
import { listDocumentGlobalVariables } from "@/domains/documents/globalVariableApi";
import { listDocumentCategories } from "@/domains/documents/api";
import {
  createDocumentTemplate,
  createDocumentTemplateVersion,
  getDocumentTemplate,
  listDocumentTemplateFragments,
  updateDocumentTemplate,
} from "@/domains/documents/templateApi";
import {
  DEFAULT_FIELD_MAX_LENGTH,
  extractTemplateVariables,
  formatExcludedPages,
  formatFooterLinePreview,
  parseExcludedPages,
  parseFormSchemaFields,
  syncFormFieldsWithHtml,
} from "@/domains/documents/templateVersionHelpers";
import {
  documentTemplateMetadataSchema,
  documentTemplateVersionSchema,
  type DocumentTemplateMetadataValues,
  type DocumentTemplateVersionFormValues,
} from "@/domains/documents/schemas/documentTemplate.schema";
import type {
  DocumentCategory,
  DocumentPageSettings,
  DocumentTemplateFragment,
  TemplateFormField,
} from "@/domains/documents/types";
import { navigateBackOr } from "@/lib/navigateBack";
import { userFacingError } from "@/lib/userMessages";

import { TemplateFormFieldsTable } from "./TemplateFormFieldsTable";
import { TemplateResultPreviewDialog } from "./TemplateResultPreviewDialog";

const LIST_HREF = "/gestao/secretaria/documentos?aba=templates";

const metadataDefaults: DocumentTemplateMetadataValues = {
  name: "",
  categoryId: "",
  code: "",
  description: "",
  active: true,
  hasForm: false,
  headerFragmentId: "",
  footerFragmentId: "",
  omitHeaderOnFirstPage: false,
  headerExcludedPagesText: "",
  watermarkEnabled: false,
  watermarkText: "RASCUNHO",
  watermarkImageUrl: "",
  watermarkOpacity: "0.12",
};

const versionDefaults: DocumentTemplateVersionFormValues = {
  bodyHtml: "<p>Prezado(a) {{ destinatario.nome }},</p>",
  changeSummary: "Versão inicial",
};

type DocumentTemplateEditorProps = {
  templateId?: number;
};

export function DocumentTemplateEditor({
  templateId,
}: DocumentTemplateEditorProps) {
  const router = useRouter();
  const editing = templateId != null;
  const watermarkInputRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState(0);
  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [headers, setHeaders] = useState<DocumentTemplateFragment[]>([]);
  const [footers, setFooters] = useState<DocumentTemplateFragment[]>([]);
  const [formFields, setFormFields] = useState<TemplateFormField[]>([]);
  const [globalVariableKeys, setGlobalVariableKeys] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const metadataForm = useForm<DocumentTemplateMetadataValues>({
    resolver: zodResolver(documentTemplateMetadataSchema),
    defaultValues: metadataDefaults,
    mode: "onTouched",
  });

  const versionForm = useForm<DocumentTemplateVersionFormValues>({
    resolver: zodResolver(documentTemplateVersionSchema),
    defaultValues: versionDefaults,
    mode: "onTouched",
  });

  const categoryOptions = useMemo(
    () =>
      categories.map((category) => ({
        value: String(category.id),
        label: category.name,
        icon: "category",
      })),
    [categories],
  );

  const headerOptions = useMemo(
    () => [
      { value: "", label: "Sem cabeçalho", icon: "block" },
      ...headers.map((item) => ({
        value: String(item.id),
        label: item.title,
        icon: "vertical_align_top",
      })),
    ],
    [headers],
  );

  const footerOptions = useMemo(
    () => [
      { value: "", label: "Sem rodapé", icon: "block" },
      ...footers.map((item) => ({
        value: String(item.id),
        label: item.title,
        icon: "vertical_align_bottom",
      })),
    ],
    [footers],
  );

  useEffect(() => {
    let cancelled = false;
    setBootLoading(true);
    setStage(0);
    setError(null);
    metadataForm.reset(metadataDefaults);
    versionForm.reset(versionDefaults);
    setFormFields([]);

    void (async () => {
      try {
        const [categoryRows, headerRows, footerRows] = await Promise.all([
          listDocumentCategories(),
          listDocumentTemplateFragments({ kind: "header", activeOnly: true }),
          listDocumentTemplateFragments({ kind: "footer", activeOnly: true }),
        ]);
        if (cancelled) return;
        setCategories(categoryRows);
        setHeaders(headerRows);
        setFooters(footerRows);

        if (templateId == null) {
          setFormFields(syncFormFieldsWithHtml(versionDefaults.bodyHtml, []));
          return;
        }

        const template = await getDocumentTemplate(templateId);
        if (cancelled) return;
        const current =
          template.versions?.find(
            (item) => item.id === template.currentVersionId,
          ) ?? template.versions?.[0];
        const pageSettings = current?.pageSettings ?? {};
        const watermark = pageSettings?.watermark;

        metadataForm.reset({
          name: template.name,
          categoryId: String(template.categoryId),
          code: template.code ?? "",
          description: template.description ?? "",
          active: template.active,
          hasForm: template.hasForm,
          headerFragmentId:
            current?.headerFragmentId != null
              ? String(current.headerFragmentId)
              : "",
          footerFragmentId:
            current?.footerFragmentId != null
              ? String(current.footerFragmentId)
              : "",
          omitHeaderOnFirstPage: Boolean(pageSettings?.omitHeaderOnFirstPage),
          headerExcludedPagesText: formatExcludedPages(
            pageSettings?.headerExcludedPages,
          ),
          watermarkEnabled: Boolean(watermark?.enabled),
          watermarkText: watermark?.text ?? "RASCUNHO",
          watermarkImageUrl: watermark?.imageUrl ?? "",
          watermarkOpacity: String(watermark?.opacity ?? 0.12),
        });
        if (current) {
          versionForm.reset({
            bodyHtml: current.bodyHtml,
            changeSummary: "Ajustes no conteúdo",
            bump: "patch",
          });
          const parsedFields = parseFormSchemaFields(current.formSchema);
          setFormFields(
            syncFormFieldsWithHtml(current.bodyHtml ?? "", parsedFields),
          );
        }
      } catch (caught) {
        if (!cancelled) {
          setError(
            userFacingError(
              caught,
              editing
                ? "Não foi possível carregar o template."
                : "Não foi possível carregar os dados iniciais.",
            ),
          );
        }
      } finally {
        if (!cancelled) setBootLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [templateId, editing, metadataForm, versionForm]);

  const bodyHtml = versionForm.watch("bodyHtml");
  const variables = useMemo(
    () => extractTemplateVariables(bodyHtml ?? ""),
    [bodyHtml],
  );

  useEffect(() => {
    let cancelled = false;
    void listDocumentGlobalVariables()
      .then((rows) => {
        if (!cancelled) {
          setGlobalVariableKeys(rows.map((item) => item.key));
        }
      })
      .catch(() => {
        /* fallback sem variáveis globais extras */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Mantém a tabela da aba Form sempre sincronizada com as variáveis do editor
  useEffect(() => {
    if (bootLoading) return;
    setFormFields((prev) =>
      syncFormFieldsWithHtml(bodyHtml ?? "", prev, globalVariableKeys),
    );
  }, [bodyHtml, bootLoading, globalVariableKeys]);

  const selectedHeaderId = metadataForm.watch("headerFragmentId");
  const selectedFooterId = metadataForm.watch("footerFragmentId");

  const selectedHeader = useMemo(
    () => headers.find((item) => String(item.id) === selectedHeaderId) ?? null,
    [headers, selectedHeaderId],
  );

  const selectedFooter = useMemo(
    () => footers.find((item) => String(item.id) === selectedFooterId) ?? null,
    [footers, selectedFooterId],
  );

  const buildPageSettings = (
    meta: DocumentTemplateMetadataValues,
  ): DocumentPageSettings => {
    const excluded = parseExcludedPages(meta.headerExcludedPagesText);
    if (meta.omitHeaderOnFirstPage && !excluded.includes(1)) {
      excluded.unshift(1);
    }
    const opacityNum = Number(meta.watermarkOpacity);
    return {
      omitHeaderOnFirstPage: meta.omitHeaderOnFirstPage,
      headerExcludedPages: excluded,
      watermark: {
        enabled: meta.watermarkEnabled,
        text: meta.watermarkText,
        imageUrl: meta.watermarkImageUrl || undefined,
        opacity:
          Number.isFinite(opacityNum) && opacityNum > 0 ? opacityNum : 0.12,
      },
    };
  };

  const onPickWatermarkImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      metadataForm.setValue("watermarkImageUrl", src, { shouldDirty: true });
    };
    reader.readAsDataURL(file);
  };

  const addPresetSignersList = () => {
    const currentHtml = versionForm.getValues("bodyHtml") ?? "";
    if (!currentHtml.includes("#each assinantes")) {
      const snippet = `<p><strong>Assinantes</strong></p><p>{{#each assinantes}}</p><p>{{@number}}. <strong>{{nome}}</strong> — {{cargo}} — CPF: {{cpf}}</p><p>{{/each}}</p>`;
      versionForm.setValue("bodyHtml", `${currentHtml}${snippet}`, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
    setFormFields((prev) => {
      if (prev.some((item) => item.key === "assinantes")) return prev;
      return [
        ...prev,
        {
          key: "assinantes",
          label: "Assinantes",
          type: "list",
          maxLength: DEFAULT_FIELD_MAX_LENGTH,
          required: true,
          minItems: 1,
          itemFields: [
            {
              key: "nome",
              label: "Nome",
              type: "text",
              maxLength: DEFAULT_FIELD_MAX_LENGTH,
              required: true,
            },
            {
              key: "cargo",
              label: "Cargo",
              type: "text",
              maxLength: DEFAULT_FIELD_MAX_LENGTH,
              required: true,
            },
            {
              key: "cpf",
              label: "CPF",
              type: "cpf",
              maxLength: 14,
              required: true,
            },
          ],
        },
      ];
    });
  };

  const stages = [
    { title: "Dados", shortTitle: "Dados" },
    { title: "Editor", shortTitle: "Editor" },
    { title: "Formulário", shortTitle: "Form" },
  ];

  const goBack = () => {
    if (saving) return;
    navigateBackOr(router, LIST_HREF);
  };

  const goNext = async () => {
    if (stage === 0) {
      const valid = await metadataForm.trigger();
      if (!valid) return;
    }
    if (stage === 1) {
      const valid = await versionForm.trigger(["bodyHtml", "changeSummary"]);
      if (!valid) return;
    }
    setStage((value) => Math.min(value + 1, stages.length - 1));
  };

  const submit = async () => {
    const metaValid = await metadataForm.trigger();
    const versionValid = await versionForm.trigger();
    if (!metaValid || !versionValid) {
      setStage(metaValid ? 1 : 0);
      return;
    }
    setSaving(true);
    setError(null);
    const meta = metadataForm.getValues();
    const version = versionForm.getValues();
    const pageSettings = buildPageSettings(meta);
    const headerFragmentId = meta.headerFragmentId
      ? Number(meta.headerFragmentId)
      : null;
    const footerFragmentId = meta.footerFragmentId
      ? Number(meta.footerFragmentId)
      : null;
    const hasForm = meta.hasForm || formFields.length > 0;
    const formSchema = formFields.length > 0 ? { fields: formFields } : undefined;

    try {
      if (!editing || templateId == null) {
        await createDocumentTemplate({
          name: meta.name,
          categoryId: Number(meta.categoryId),
          code: meta.code.trim() || undefined,
          description: meta.description.trim() || undefined,
          active: meta.active,
          hasForm,
          bodyHtml: version.bodyHtml,
          headerFragmentId,
          footerFragmentId,
          pageSettings,
          formSchema,
        });
      } else {
        await updateDocumentTemplate(templateId, {
          name: meta.name,
          categoryId: Number(meta.categoryId),
          code: meta.code.trim() || undefined,
          description: meta.description.trim() || undefined,
          active: meta.active,
          hasForm,
        });
        await createDocumentTemplateVersion(templateId, {
          bump: version.bump ?? "patch",
          bodyHtml: version.bodyHtml,
          headerFragmentId,
          footerFragmentId,
          pageSettings,
          changeSummary: version.changeSummary,
          formSchema,
        });
      }
      router.replace(LIST_HREF);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o template."));
    } finally {
      setSaving(false);
    }
  };

  if (bootLoading) {
    return <MusicLoader label="Carregando template…" />;
  }

  const currentMeta = metadataForm.watch();

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <header className="space-y-3">
        <Link
          href={LIST_HREF}
          className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--primary)] underline-offset-2 hover:underline"
        >
          ← Voltar aos templates
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--foreground)]">
            {editing ? "Editar template" : "Novo template"}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Configure dados, cabeçalho, rodapé, marca d&apos;água, edite o
            conteúdo e defina o formulário das variáveis.
          </p>
        </div>
      </header>

      <MotionlessFormShell>
        <FormStageProgress
          stages={stages}
          active={stage}
          maxReachable={stages.length - 1}
          onSelect={setStage}
        />
        {error ? (
          <p role="alert" className="mb-4 text-sm text-red-600">
            {error}
          </p>
        ) : null}

        {stage === 0 ? (
          <FormProvider {...metadataForm}>
            <form className="space-y-5" noValidate>
              <FormStageBlock title="Metadados" surface="plain">
                <FormStageField name="name" label="Nome" autoComplete="off" />
                <FormFieldValidationShell
                  label="Categoria"
                  name="categoryId"
                  value={metadataForm.watch("categoryId")}
                  renderControl={(controlProps) => (
                    <IconSelect
                      {...controlProps}
                      options={[
                        { value: "", label: "Selecione…", icon: "category" },
                        ...categoryOptions,
                      ]}
                      value={metadataForm.watch("categoryId")}
                      onChange={(value) =>
                        metadataForm.setValue("categoryId", value, {
                          shouldValidate: true,
                          shouldTouch: true,
                        })
                      }
                      label="Categoria do template"
                    />
                  )}
                />
                <FormStageField
                  name="code"
                  label="Código"
                  optionalMessage="Opcional"
                />
                <FormStageField
                  name="description"
                  label="Descrição"
                  optionalMessage="Opcional"
                />
                <div className="space-y-2 pt-1">
                  <IconCheckbox
                    checked={metadataForm.watch("active")}
                    onChange={(checked) =>
                      metadataForm.setValue("active", checked)
                    }
                    label="Template ativo"
                    icon="check_circle"
                  />
                  <IconCheckbox
                    checked={metadataForm.watch("hasForm")}
                    onChange={(checked) =>
                      metadataForm.setValue("hasForm", checked)
                    }
                    label="Inclui formulário dinâmico"
                    icon="dynamic_form"
                  />
                </div>
              </FormStageBlock>

              <FormStageBlock title="Cabeçalho e rodapé" surface="plain">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                  <span>
                    Selecione um cabeçalho (máx. 3 cm) e um rodapé (1 linha)
                    cadastrados.
                  </span>
                  <Link
                    href="/gestao/secretaria/documentos?aba=fragments"
                    className="font-medium text-[var(--primary)] underline-offset-2 hover:underline"
                  >
                    Gerenciar cabeçalhos e rodapés →
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormFieldValidationShell
                    label="Cabeçalho"
                    name="headerFragmentId"
                    value={selectedHeaderId}
                    renderControl={(controlProps) => (
                      <IconSelect
                        {...controlProps}
                        options={headerOptions}
                        value={selectedHeaderId}
                        onChange={(value) =>
                          metadataForm.setValue("headerFragmentId", value, {
                            shouldDirty: true,
                          })
                        }
                        label="Cabeçalho do template"
                      />
                    )}
                  />
                  <FormFieldValidationShell
                    label="Rodapé (1 linha)"
                    name="footerFragmentId"
                    value={selectedFooterId}
                    renderControl={(controlProps) => (
                      <IconSelect
                        {...controlProps}
                        options={footerOptions}
                        value={selectedFooterId}
                        onChange={(value) =>
                          metadataForm.setValue("footerFragmentId", value, {
                            shouldDirty: true,
                          })
                        }
                        label="Rodapé do template"
                      />
                    )}
                  />
                </div>

                {selectedHeaderId ? (
                  <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
                    <IconCheckbox
                      checked={metadataForm.watch("omitHeaderOnFirstPage")}
                      onChange={(checked) =>
                        metadataForm.setValue("omitHeaderOnFirstPage", checked)
                      }
                      label="Remover cabeçalho da 1ª página"
                      icon="layers_clear"
                    />
                    <FormStageField
                      name="headerExcludedPagesText"
                      label="Remover cabeçalho em páginas específicas"
                      optionalMessage="Opcional — ex.: 1, 3"
                    />
                  </div>
                ) : null}
              </FormStageBlock>

              <FormStageBlock title="Marca d'água" surface="plain">
                <IconCheckbox
                  checked={metadataForm.watch("watermarkEnabled")}
                  onChange={(checked) =>
                    metadataForm.setValue("watermarkEnabled", checked)
                  }
                  label="Inserir marca d'água no template"
                  icon="branding_watermark"
                />
                {metadataForm.watch("watermarkEnabled") ? (
                  <div className="space-y-4 pt-2">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormStageField
                        name="watermarkText"
                        label="Texto da marca d'água"
                        optionalMessage="Ex.: RASCUNHO, CONFIDENCIAL"
                      />
                      <FormFieldValidationShell
                        label="Opacidade"
                        name="watermarkOpacity"
                        value={metadataForm.watch("watermarkOpacity")}
                        renderControl={(controlProps) => (
                          <IconSelect
                            {...controlProps}
                            label="Opacidade da marca d'água"
                            value={metadataForm.watch("watermarkOpacity")}
                            onChange={(value) =>
                              metadataForm.setValue("watermarkOpacity", value)
                            }
                            options={[
                              { value: "0.08", label: "Suave (8%)", icon: "opacity" },
                              { value: "0.12", label: "Padrão (12%)", icon: "opacity" },
                              { value: "0.20", label: "Média (20%)", icon: "opacity" },
                              { value: "0.30", label: "Forte (30%)", icon: "opacity" },
                            ]}
                          />
                        )}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        className="btn-outline-primary inline-flex min-h-11 items-center gap-1.5 px-4 text-sm"
                        onClick={() => watermarkInputRef.current?.click()}
                      >
                        <span className="material-icons text-[18px]" aria-hidden>
                          image
                        </span>
                        {metadataForm.watch("watermarkImageUrl")
                          ? "Trocar imagem da marca d'água"
                          : "Usar imagem como marca d'água (opcional)"}
                      </button>
                      <input
                        ref={watermarkInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={onPickWatermarkImage}
                      />
                      {metadataForm.watch("watermarkImageUrl") ? (
                        <button
                          type="button"
                          className="min-h-11 px-3 text-sm text-red-600 underline underline-offset-2"
                          onClick={() =>
                            metadataForm.setValue("watermarkImageUrl", "")
                          }
                        >
                          Remover imagem
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </FormStageBlock>
            </form>
          </FormProvider>
        ) : null}

        {stage === 1 ? (
          <FormProvider {...versionForm}>
            <form className="space-y-4" noValidate>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 sm:p-4">
                <div className="text-xs text-[var(--muted)]">
                  <span>
                    Cabeçalho:{" "}
                    <strong className="text-[var(--foreground)]">
                      {selectedHeader?.title ?? "Nenhum"}
                    </strong>
                  </span>
                  <span className="mx-2">·</span>
                  <span>
                    Rodapé:{" "}
                    <strong className="text-[var(--foreground)]">
                      {selectedFooter?.title ?? "Nenhum"}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-primary inline-flex min-h-11 items-center gap-1.5 px-4 text-sm"
                  onClick={() => setPreviewOpen(true)}
                >
                  <span className="material-icons text-[18px]" aria-hidden>
                    visibility
                  </span>
                  Visualizar resultado
                </button>
              </div>

              <DocumentTipTapEditor
                mode="body"
                value={bodyHtml}
                headerPreviewText={selectedHeader?.title ?? ""}
                footerPreviewText={
                  selectedFooter
                    ? formatFooterLinePreview(selectedFooter.config)
                    : ""
                }
                disabled={saving}
                onChange={(html) =>
                  versionForm.setValue("bodyHtml", html, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />

              {variables.length > 0 ? (
                <FormStageBlock title="Variáveis detectadas" surface="plain">
                  <p className="text-sm text-[var(--muted)]">
                    {variables.map((name) => (
                      <code key={name} className="mr-2 font-mono text-xs">
                        {`{{${name}}}`}
                      </code>
                    ))}
                  </p>
                </FormStageBlock>
              ) : null}

              {editing ? (
                <FormFieldValidationShell
                  label="Tipo de versão"
                  name="bump"
                  value={versionForm.watch("bump") ?? "patch"}
                  renderControl={(controlProps) => (
                    <IconSelect
                      {...controlProps}
                      options={[
                        {
                          value: "patch",
                          label: "Correção (patch)",
                          icon: "build",
                        },
                        {
                          value: "minor",
                          label: "Melhoria (minor)",
                          icon: "upgrade",
                        },
                        {
                          value: "major",
                          label: "Mudança maior (major)",
                          icon: "new_releases",
                        },
                      ]}
                      value={versionForm.watch("bump") ?? "patch"}
                      onChange={(value) =>
                        versionForm.setValue(
                          "bump",
                          value as DocumentTemplateVersionFormValues["bump"],
                        )
                      }
                      label="Incremento de versão"
                    />
                  )}
                />
              ) : null}
              <FormStageField
                name="changeSummary"
                label="Resumo da alteração"
              />
            </form>
          </FormProvider>
        ) : null}

        {stage === 2 ? (
          <TemplateFormFieldsTable
            fields={formFields}
            onChange={setFormFields}
            onAddPresetSignersList={addPresetSignersList}
            disabled={saving}
          />
        ) : null}

        <FormStageActions
          active={stage}
          total={stages.length}
          busy={saving}
          submitLabel="Salvar template"
          pendingLabel="Salvando…"
          onBack={() => {
            if (stage === 0) {
              goBack();
              return;
            }
            setStage((value) => Math.max(0, value - 1));
          }}
          onNext={() => void goNext()}
          onSubmit={() => void submit()}
        />
      </MotionlessFormShell>

      <TemplateResultPreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={currentMeta.name || "Prévia do template"}
        bodyHtml={bodyHtml ?? ""}
        headerFragmentId={
          currentMeta.headerFragmentId
            ? Number(currentMeta.headerFragmentId)
            : null
        }
        footerFragmentId={
          currentMeta.footerFragmentId
            ? Number(currentMeta.footerFragmentId)
            : null
        }
        pageSettings={buildPageSettings(currentMeta)}
        formFields={formFields}
      />
    </section>
  );
}

function MotionlessFormShell({ children }: { children: ReactNode }) {
  return <div className="space-y-4">{children}</div>;
}
