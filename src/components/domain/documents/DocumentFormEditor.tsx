"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { DestructiveAlert } from "@/components/shared/DestructiveAlert";
import { IconSelect } from "@/components/shared/IconSelect";
import type { IconSelectOption } from "@/components/shared/IconSelect";
import { InfoCallout } from "@/components/shared/InfoCallout";
import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { MusicLoader } from "@/components/MusicLoader";
import {
  getDocument,
  listDocumentCategories,
  publishDocument,
  replaceDocumentFile,
  saveDocument,
  updateDocumentDraftPublication,
  uploadDocument,
  uploadDocumentsBatch,
} from "@/domains/documents/api";
import { navigateBackOr } from "@/lib/navigateBack";
import {
  pollEventAudienceDefaultValues,
  pollEventAudienceFromSnapshot,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";
import {
  documentPublishSchema,
  toDocumentPublishPayload,
  type DocumentPublishFormValues,
} from "@/domains/documents/schemas/documentPublish.schema";
import {
  documentBatchItemSchema,
  type DocumentFormValues,
  documentEditSchema,
  documentMetadataSchema,
} from "@/domains/documents/schemas/document.schema";
import {
  fileWithName,
  isAllowedDocumentFilename,
  titleFromFilename,
} from "@/domains/documents/documentTitle";
import type { DocumentRecord } from "@/domains/documents/types";
import { listInternalAgendaItems } from "@/domains/internalAgenda/api";
import {
  internalAgendaLinkSelectOptions,
  parseOptionalAgendaItemId,
} from "@/domains/internalAgenda/agendaLinkOptions";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";
import {
  PRIVACY_POLICIES_TAB_HREF,
  type LegalPolicyAttach,
  finalizeLegalPolicyDocumentLink,
} from "@/domains/privacy/legalPolicyDocumentAttach";
import { userFacingError } from "@/lib/userMessages";

import {
  DocumentPublishNotificationFields,
} from "./DocumentPublishNotificationFields";
import { documentPublishDefaultValues } from "./DocumentPublishDialog";

export type DocumentFormMode = "create-single" | "create-batch" | "edit";

type DocumentFormTab = "document" | "notification";

const DOCUMENTS_LIST_HREF = "/gestao/secretaria/documentos?aba=documentos";

function scrollFormToTop(start: HTMLElement | null) {
  let element = start?.parentElement ?? null;
  while (element) {
    const { overflowY } = window.getComputedStyle(element);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      element.scrollHeight > element.clientHeight
    ) {
      element.scrollTop = 0;
      return;
    }
    element = element.parentElement;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

const documentFormTabs = [
  {
    value: "document" as const,
    label: "Documento",
    icon: "description",
    tabId: "document-form-tab",
    panelId: "document-form-panel",
  },
  {
    value: "notification" as const,
    label: "Notificação",
    icon: "notifications",
    tabId: "document-form-notification-tab",
    panelId: "document-form-notification-panel",
  },
];

function buildPublishDefaults(
  editing: DocumentRecord | null,
  metadata: DocumentFormValues,
  fallbackTitle: string,
  audience?: PollEventAudienceFormValues,
): DocumentPublishFormValues {
  const title = metadata.title.trim() || fallbackTitle || editing?.title || "";
  const description =
    metadata.description.trim() || editing?.description?.trim() || "";
  const savedAudience = editing?.audience
    ? pollEventAudienceFromSnapshot(editing.audience)
    : null;
  const effectiveAudience =
    savedAudience ??
    audience ?? {
      ...pollEventAudienceDefaultValues,
    };
  return {
    ...documentPublishDefaultValues,
    sendNotification: true,
    notificationTitle: editing?.notificationTitle?.trim() || title,
    notificationBody:
      editing?.notificationBody?.trim() || description || title,
    requiresAwareness: editing?.requiresAwareness ?? false,
    requiresAttendance: editing?.requiresAttendance ?? false,
    awarenessDeadline: editing?.awarenessDeadline?.slice(0, 10) ?? "",
    roleKeys: effectiveAudience.roleKeys,
    userIds: effectiveAudience.userIds,
    boardMembers: effectiveAudience.boardMembers,
    associateCategoryIds: effectiveAudience.associateCategoryIds,
  };
}

type BatchFileItem = {
  key: string;
  file: File;
  filename: string;
  title: string;
};

const emptyMetadata: DocumentFormValues = {
  title: "",
  categoryId: "",
  description: "",
  notes: "",
  internalAgendaItemId: "",
};

export function DocumentFormEditor({
  mode,
  documentId,
  defaultCategoryId,
  internalAgendaItemId,
  attachFlow,
  legalPolicyAttach,
  defaultPublishAudience,
  allowStatusOverride = false,
  returnHref,
}: {
  mode: DocumentFormMode;
  documentId?: number;
  defaultCategoryId?: string;
  internalAgendaItemId?: number;
  attachFlow?: "internalAgenda" | "legalPolicy";
  legalPolicyAttach?: LegalPolicyAttach;
  defaultPublishAudience?: PollEventAudienceFormValues;
  /** Admin: abre abas de composição mesmo fora de rascunho. */
  allowStatusOverride?: boolean;
  returnHref?: string;
}) {
  const router = useRouter();
  const fileInputId = useId();
  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<
    IconSelectOption<string>[]
  >([]);
  const [editing, setEditing] = useState<DocumentRecord | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [batchItems, setBatchItems] = useState<BatchFileItem[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<DocumentFormTab>("document");
  const [pendingRecords, setPendingRecords] = useState<DocumentRecord[]>([]);
  const [agendaItems, setAgendaItems] = useState<InternalAgendaItemSummary[]>(
    [],
  );
  const composeTabsRef = useRef<HTMLDivElement>(null);

  const isBatch = mode === "create-batch";
  const isEdit = mode === "edit";
  const isInternalAgendaAttach =
    attachFlow === "internalAgenda" && !isEdit && !isBatch;
  const isLegalPolicyAttach =
    attachFlow === "legalPolicy" &&
    legalPolicyAttach != null &&
    !isEdit &&
    !isBatch;

  const fallbackHref =
    returnHref ??
    (isLegalPolicyAttach
      ? PRIVACY_POLICIES_TAB_HREF
      : internalAgendaItemId != null
        ? `/gestao/secretaria/agenda-interna/${internalAgendaItemId}`
        : DOCUMENTS_LIST_HREF);
  const showAgendaLinkSelect = !isInternalAgendaAttach && !isLegalPolicyAttach;
  const showComposeTabs =
    isInternalAgendaAttach ||
    (!isLegalPolicyAttach &&
      !isBatch &&
      (!isEdit || editing?.status === "draft" || allowStatusOverride));
  const allowPublishInModal = !isEdit;
  const notificationTabSaveOnly = isInternalAgendaAttach || isEdit;

  const schema = isEdit ? documentEditSchema : documentMetadataSchema;

  const form = useForm<DocumentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyMetadata,
    mode: "onTouched",
  });

  const publishForm = useForm<DocumentPublishFormValues>({
    resolver: zodResolver(documentPublishSchema),
    defaultValues: documentPublishDefaultValues,
    mode: "onTouched",
  });

  useEffect(() => {
    let cancelled = false;
    setBootLoading(true);
    setBootError(null);
    setFiles([]);
    setBatchItems([]);
    setFileError(null);
    setSubmitError(null);
    setActiveTab("document");
    setPendingRecords([]);

    void (async () => {
      try {
        const categories = await listDocumentCategories();
        if (cancelled) return;
        const options = categories
          .filter((item) => item.active)
          .map((item) => ({
            value: String(item.id),
            label: item.name,
            icon: "folder",
          }));
        setCategoryOptions(options);

        let record: DocumentRecord | null = null;
        if (isEdit) {
          if (documentId == null) {
            throw new Error("Documento não informado.");
          }
          record = await getDocument(documentId);
          if (cancelled) return;
          setEditing(record);
          const metadata = {
            title: record.title,
            categoryId: String(record.categoryId),
            description: record.description ?? "",
            notes: record.notes ?? "",
            internalAgendaItemId:
              record.internalAgendaItemId != null
                ? String(record.internalAgendaItemId)
                : "",
          };
          form.reset(metadata);
          publishForm.reset(
            buildPublishDefaults(
              record,
              metadata,
              record.title,
              defaultPublishAudience,
            ),
          );
        } else {
          setEditing(null);
          const metadata = {
            ...emptyMetadata,
            title: legalPolicyAttach?.title?.trim() ?? "",
            categoryId: defaultCategoryId || options[0]?.value || "",
            internalAgendaItemId:
              internalAgendaItemId != null ? String(internalAgendaItemId) : "",
          };
          form.reset(metadata);
          publishForm.reset(
            buildPublishDefaults(null, metadata, "", defaultPublishAudience),
          );
        }
      } catch (caught) {
        if (!cancelled) {
          setBootError(
            userFacingError(caught, "Não foi possível abrir o formulário."),
          );
        }
      } finally {
        if (!cancelled) setBootLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    mode,
    documentId,
    isEdit,
    defaultCategoryId,
    internalAgendaItemId,
    legalPolicyAttach,
    defaultPublishAudience,
    form,
    publishForm,
  ]);

  const linkLegalPolicyDocument = async (record: DocumentRecord) => {
    if (!legalPolicyAttach) return;
    await finalizeLegalPolicyDocumentLink(record.id, legalPolicyAttach);
  };

  useEffect(() => {
    if (!showAgendaLinkSelect || bootLoading) return;
    let cancelled = false;
    void listInternalAgendaItems()
      .then((items) => {
        if (!cancelled) setAgendaItems(items);
      })
      .catch(() => {
        if (!cancelled) setAgendaItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [showAgendaLinkSelect, bootLoading]);

  const onClose = () => {
    if (saving) return;
    navigateBackOr(router, fallbackHref);
  };

  const onSaved = async () => {
    router.replace(fallbackHref);
  };

  const agendaLinkOptions = useMemo(
    () => internalAgendaLinkSelectOptions(agendaItems),
    [agendaItems],
  );

  const resolveAgendaItemId = (values: DocumentFormValues): number | null => {
    if (isInternalAgendaAttach) {
      return internalAgendaItemId ?? null;
    }
    return parseOptionalAgendaItemId(values.internalAgendaItemId);
  };

  const dialogTitle = useMemo(() => {
    if (isEdit) return "Editar documento";
    if (isBatch) return "Envio em lote";
    if (isInternalAgendaAttach) return "Anexar documento";
    if (isLegalPolicyAttach) return "Enviar documento para aceite legal";
    return "Novo documento";
  }, [isEdit, isBatch, isInternalAgendaAttach, isLegalPolicyAttach]);

  const dialogDescription = useMemo(() => {
    if (isEdit) {
      if (editing?.status === "draft" || allowStatusOverride) {
        return "Atualize metadados e notificação. A publicação é feita pela lista ou pela gestão de documentos.";
      }
      return "Atualize os metadados e, se quiser, substitua o arquivo anexado.";
    }
    if (isBatch) {
      return "Categoria, descrição e observações valem para todos os arquivos. Ajuste nome e título de cada um abaixo.";
    }
    if (isInternalAgendaAttach) {
      return "Informe os metadados, selecione um ou mais arquivos e avance para configurar a notificação.";
    }
    if (isLegalPolicyAttach && legalPolicyAttach) {
      return `O arquivo será vinculado à política ${legalPolicyAttach.code} como documento jurídico público. Depois, publique a versão em «Editar documento» para exigir reaceite.`;
    }
    return "Preencha os dados, configure a notificação se quiser e escolha salvar como rascunho ou publicar.";
  }, [
    isEdit,
    isBatch,
    isInternalAgendaAttach,
    isLegalPolicyAttach,
    legalPolicyAttach,
    editing?.status,
    allowStatusOverride,
  ]);

  const onPickFiles = (list: FileList | null) => {
    setFileError(null);
    if (!list || list.length === 0) {
      setFiles([]);
      setBatchItems([]);
      return;
    }
    if (isBatch || isInternalAgendaAttach) {
      const picked = Array.from(list);
      if (isInternalAgendaAttach) {
        setFiles(picked);
        return;
      }
      setBatchItems(
        picked.map((file, index) => ({
          key: `${file.name}-${file.size}-${index}`,
          file,
          filename: file.name,
          title: titleFromFilename(file.name),
        })),
      );
      return;
    }
    setFiles([list[0]]);
  };

  const updateBatchItem = (
    key: string,
    patch: Partial<Pick<BatchFileItem, "filename" | "title">>,
  ) => {
    setBatchItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  };

  const persistDraft = async (values: DocumentFormValues) => {
    setFileError(null);
    setSubmitError(null);

    if (
      !isEdit &&
      (isBatch ? batchItems.length === 0 : files.length === 0)
    ) {
      setFileError("Selecione pelo menos um arquivo.");
      return;
    }

    const categoryId = Number(values.categoryId);
    if (!Number.isFinite(categoryId) || categoryId <= 0) {
      return;
    }

    if (isBatch) {
      for (const item of batchItems) {
        const parsed = documentBatchItemSchema.safeParse({
          filename: item.filename,
          title: item.title,
        });
        if (!parsed.success) {
          setFileError(
            parsed.error.issues[0]?.message ?? "Revise nome e título dos arquivos.",
          );
          return;
        }
        if (!isAllowedDocumentFilename(parsed.data.filename)) {
          setFileError(
            `O arquivo “${parsed.data.filename}” precisa terminar em .pdf, imagem ou .docx/.odt.`,
          );
          return;
        }
      }
    }

    const agendaId = resolveAgendaItemId(values);

    setSaving(true);
    try {
      if (isEdit && editing) {
        await saveDocument(values, editing, {
          internalAgendaItemId: agendaId,
        });
        const replacement = files[0];
        if (replacement) {
          await replaceDocumentFile(editing.id, replacement);
        }
      } else if (isBatch) {
        const entries = batchItems.map((item) => {
          const filename = item.filename.trim();
          const file = fileWithName(item.file, filename);
          const title =
            item.title.trim() || titleFromFilename(filename);
          return { file, title };
        });
        await uploadDocumentsBatch(entries, categoryId, {
          description: values.description,
          notes: values.notes,
          ...(agendaId ? { internalAgendaItemId: agendaId } : {}),
        });
      } else if (isInternalAgendaAttach) {
        const baseTitle = values.title.trim();
        for (const file of files) {
          await uploadDocument(file, categoryId, {
            title: baseTitle || titleFromFilename(file.name),
            description: values.description,
            notes: values.notes,
            ...(agendaId ? { internalAgendaItemId: agendaId } : {}),
          });
        }
      } else {
        const file = files[0];
        const record = await uploadDocument(file, categoryId, {
          title: values.title.trim() || titleFromFilename(file.name),
          description: values.description,
          notes: values.notes,
          ...(agendaId ? { internalAgendaItemId: agendaId } : {}),
        });
        await linkLegalPolicyDocument(record);
      }
      await onSaved();
    } catch (caught) {
      setSubmitError(
        userFacingError(caught, "Não foi possível salvar o documento."),
      );
    } finally {
      setSaving(false);
    }
  };

  const uploadInternalAgendaDrafts = async (
    values: DocumentFormValues,
  ): Promise<DocumentRecord[]> => {
    const categoryId = Number(values.categoryId);
    const baseTitle = values.title.trim();
    const agendaId = resolveAgendaItemId(values);
    const uploaded: DocumentRecord[] = [];
    for (const file of files) {
      uploaded.push(
        await uploadDocument(file, categoryId, {
          title: baseTitle || titleFromFilename(file.name),
          description: values.description,
          notes: values.notes,
          ...(agendaId ? { internalAgendaItemId: agendaId } : {}),
        }),
      );
    }
    return uploaded;
  };

  const saveAndPublish = async () => {
    setFileError(null);
    setSubmitError(null);
    const metadataValid = await form.trigger();
    const publishValid = await publishForm.trigger();
    if (!metadataValid) {
      setActiveTab("document");
      return;
    }
    if (!publishValid) {
      setActiveTab("notification");
      return;
    }

  if (
      !isInternalAgendaAttach &&
      !isEdit &&
      pendingRecords.length === 0 &&
      files.length === 0
    ) {
      setFileError("Selecione um arquivo para publicar.");
      setActiveTab("document");
      return;
    }
    if (isEdit && editing && !editing.hasFile && files.length === 0) {
      setFileError("Anexe um arquivo antes de publicar.");
      setActiveTab("document");
      return;
    }

    const values = form.getValues();
    const categoryId = Number(values.categoryId);
    if (!Number.isFinite(categoryId) || categoryId <= 0) {
      return;
    }

    const agendaId = resolveAgendaItemId(values);

    setSaving(true);
    try {
      let targets: DocumentRecord[] = [...pendingRecords];
      if (targets.length === 0) {
        let record = editing;
        if (isEdit && editing) {
          record = await saveDocument(values, editing, {
            internalAgendaItemId: agendaId,
          });
          const replacement = files[0];
          if (replacement) {
            record = await replaceDocumentFile(editing.id, replacement);
          }
        } else if (!isInternalAgendaAttach) {
          const file = files[0];
          record = await uploadDocument(file, categoryId, {
            title: values.title.trim() || titleFromFilename(file.name),
            description: values.description,
            notes: values.notes,
            ...(agendaId ? { internalAgendaItemId: agendaId } : {}),
          });
        }
        if (!record) {
          throw new Error("Documento não encontrado após salvar.");
        }
        targets = [record];
      }
      const payload = toDocumentPublishPayload(publishForm.getValues());
      for (const target of targets) {
        await publishDocument(target.id, payload);
      }
      await onSaved();
    } catch (caught) {
      setSubmitError(
        userFacingError(caught, "Não foi possível salvar e publicar o documento."),
      );
    } finally {
      setSaving(false);
    }
  };

  const saveNotificationDraft = async () => {
    setSubmitError(null);
    const metadataValid = isEdit ? await form.trigger() : true;
    const publishValid = await publishForm.trigger();
    if (!metadataValid) {
      setActiveTab("document");
      return;
    }
    if (!publishValid) return;
    setSaving(true);
    try {
      let targets: DocumentRecord[] =
        pendingRecords.length > 0
          ? pendingRecords
          : editing
            ? [editing]
            : [];
      if (isEdit && editing) {
        const values = form.getValues();
        let record = await saveDocument(values, editing, {
          internalAgendaItemId,
        });
        const replacement = files[0];
        if (replacement) {
          record = await replaceDocumentFile(editing.id, replacement);
        }
        targets = [record];
      }
      if (targets.length === 0) {
        setSubmitError("Nenhum documento para salvar.");
        return;
      }
      const payload = toDocumentPublishPayload({
        ...publishForm.getValues(),
        sendNotification: false,
      });
      for (const target of targets) {
        await updateDocumentDraftPublication(target.id, payload);
      }
      await onSaved();
    } catch (caught) {
      setSubmitError(
        userFacingError(caught, "Não foi possível salvar a notificação."),
      );
    } finally {
      setSaving(false);
    }
  };

  const saveComposeDraft = async () => {
    if (
      activeTab === "notification" &&
      (pendingRecords.length > 0 || Boolean(editing))
    ) {
      await saveNotificationDraft();
      return;
    }
    await form.handleSubmit(persistDraft)();
  };

  const goToNotificationTab = async () => {
    setSubmitError(null);
    const metadataValid = await form.trigger();
    if (!metadataValid) {
      return;
    }
    if (isInternalAgendaAttach) {
      if (files.length === 0) {
        setFileError("Selecione pelo menos um arquivo.");
        return;
      }
      setSaving(true);
      try {
        const uploaded = await uploadInternalAgendaDrafts(form.getValues());
        setPendingRecords(uploaded);
        const metadata = form.getValues();
        publishForm.reset(
          buildPublishDefaults(
            uploaded[0] ?? null,
            metadata,
            uploaded[0]?.title ?? "",
            defaultPublishAudience,
          ),
        );
        setActiveTab("notification");
      } catch (caught) {
        setSubmitError(
          userFacingError(caught, "Não foi possível enviar os arquivos."),
        );
      } finally {
        setSaving(false);
      }
      return;
    }
    setActiveTab("notification");
  };

  useEffect(() => {
    if (!showComposeTabs || activeTab !== "notification") {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      scrollFormToTop(composeTabsRef.current);
      composeTabsRef.current?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [showComposeTabs, activeTab]);

  const metadataBlock = (
    <>
      <FormStageBlock
        title={isBatch ? "Metadados compartilhados" : "Metadados"}
        surface="plain"
      >
        {!isBatch ? (
          <FormStageField<DocumentFormValues>
            name="title"
            label="Título"
            type="text"
            required={isEdit}
            maxLength={200}
            optionalMessage={
              isEdit ? undefined : "Opcional: se vazio, usamos o nome do arquivo."
            }
          />
        ) : null}
        <Controller
          name="categoryId"
          control={form.control}
          render={({ field, fieldState }) => (
            <IconSelect
              label="Categoria"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: "", label: "Selecione…", icon: "folder" },
                ...categoryOptions,
              ]}
              required
              invalid={Boolean(fieldState.error)}
              describedBy={
                fieldState.error ? `${field.name}-error` : undefined
              }
            />
          )}
        />
        {form.formState.errors.categoryId ? (
          <p
            id="categoryId-error"
            className="text-sm text-[var(--destructive)]"
            role="alert"
          >
            {form.formState.errors.categoryId.message}
          </p>
        ) : null}
        {showAgendaLinkSelect ? (
          <div className="flex flex-col gap-1.5">
            <Controller
              name="internalAgendaItemId"
              control={form.control}
              render={({ field }) => (
                <IconSelect
                  label="Evento da agenda"
                  value={field.value}
                  onChange={field.onChange}
                  options={agendaLinkOptions}
                  expandMenuToContent
                  wrapOptionLabels
                />
              )}
            />
            <p className="text-sm text-[var(--muted)]">
              Opcional. Vincula o documento a um item da agenda interna.
            </p>
          </div>
        ) : null}
        <FormStageField<DocumentFormValues>
          name="description"
          label="Descrição"
          type="textarea"
          optionalMessage="Opcional."
        />
        <FormStageField<DocumentFormValues>
          name="notes"
          label="Observações"
          type="textarea"
          optionalMessage="Opcional."
        />
      </FormStageBlock>

      <FormStageBlock
        title={isBatch ? "Arquivos do lote" : "Arquivo"}
        surface="plain"
      >
        {isEdit && editing?.hasFile && files.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            Arquivo atual:{" "}
            <strong className="text-[var(--foreground)]">
              {editing.originalFilename ?? "Anexo"}
            </strong>
            . Envie outro abaixo para substituir.
          </p>
        ) : null}
        <FormFieldValidationShell
          label={isBatch ? "Selecionar arquivos" : "Arquivo"}
          required={!isEdit}
          state={fileError ? "invalid" : "info"}
          message={fileError ?? undefined}
          labelForControl={false}
          renderControl={({ id, className, describedBy }) => (
            <input
              id={id ?? fileInputId}
              type="file"
              className={`${className ?? ""} min-h-11 w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--color-brand)] file:px-4 file:py-2 file:font-semibold file:text-white`}
              aria-describedby={describedBy}
              accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.odt,application/pdf,image/*"
              multiple={isBatch || isInternalAgendaAttach}
              onChange={(event) => onPickFiles(event.target.files)}
            />
          )}
        />
        {isBatch && batchItems.length > 0 ? (
          <ul className="space-y-3">
            {batchItems.map((item, index) => (
              <li
                key={item.key}
                className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                  Arquivo {index + 1}
                </p>
                <FormFieldValidationShell
                  label="Nome do arquivo"
                  required
                  labelForControl={false}
                  renderControl={({ id, className, describedBy }) => (
                    <input
                      id={id}
                      type="text"
                      className={`${className ?? ""} min-h-11 w-full`}
                      value={item.filename}
                      maxLength={200}
                      aria-describedby={describedBy}
                      autoComplete="off"
                      onChange={(event) =>
                        updateBatchItem(item.key, {
                          filename: event.target.value,
                        })
                      }
                    />
                  )}
                />
                <FormFieldValidationShell
                  label="Título"
                  description="Opcional: se vazio, usamos o nome do arquivo sem extensão."
                  labelForControl={false}
                  renderControl={({ id, className, describedBy }) => (
                    <input
                      id={id}
                      type="text"
                      className={`${className ?? ""} min-h-11 w-full`}
                      value={item.title}
                      maxLength={200}
                      aria-describedby={describedBy}
                      autoComplete="off"
                      onChange={(event) =>
                        updateBatchItem(item.key, {
                          title: event.target.value,
                        })
                      }
                    />
                  )}
                />
              </li>
            ))}
          </ul>
        ) : null}
        {!isBatch && files.length > 0 ? (
          <ul className="space-y-1 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-sm">
            {files.map((file) => (
              <li key={`${file.name}-${file.size}`} className="break-all">
                {file.name}
                {isInternalAgendaAttach ? (
                  <span className="text-[var(--muted)]">
                    {" "}
                    · {(file.size / 1024).toFixed(0)} KB
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </FormStageBlock>
    </>
  );

  if (bootLoading) {
    return <MusicLoader label="Carregando formulário…" />;
  }

  if (bootError) {
    return (
      <section className="mx-auto w-full max-w-3xl space-y-4">
        <p role="alert" className="text-sm text-[var(--destructive)]">
          {bootError}
        </p>
        <Link
          href={fallbackHref}
          className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--primary)] underline-offset-2 hover:underline"
        >
          ← Voltar
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-6 p-4 sm:p-6">
      <header className="space-y-3">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--primary)] underline-offset-2 hover:underline"
        >
          ← Voltar
        </button>
        <div>
          {isLegalPolicyAttach ? (
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
              Secretaria · Privacidade
            </p>
          ) : null}
          <h1
            className={`font-semibold text-[var(--foreground)] ${
              isLegalPolicyAttach
                ? "mt-1 text-3xl tracking-tight"
                : "text-2xl"
            }`}
          >
            {dialogTitle}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            {dialogDescription}
          </p>
          {isLegalPolicyAttach && legalPolicyAttach ? (
            <InfoCallout className="mt-3">
              Política <span className="font-mono font-semibold">{legalPolicyAttach.code}</span>
              {" · "}
              visibilidade pública legal. Após o envio, publique a versão para o texto aparecer no
              portal e nos aceites.
            </InfoCallout>
          ) : null}
          {isEdit && editing?.source === "generated" && documentId ? (
            <Link
              href={`/gestao/secretaria/documentos/${documentId}/editar-template`}
              className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-[var(--primary)] underline-offset-2 hover:underline"
            >
              Editar conteúdo do template (nova versão do PDF)
            </Link>
          ) : null}
        </div>
      </header>

      <FormProvider {...form}>
        <form
          className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            void saveComposeDraft();
          }}
          noValidate
        >
          {submitError ? (
            <DestructiveAlert>{submitError}</DestructiveAlert>
          ) : null}

          {showComposeTabs ? (
            <div ref={composeTabsRef} className="-mx-4 sm:-mx-6">
            <ResponsiveTabs
              label="Cadastro de documento"
              variant="embedded"
              options={documentFormTabs}
              value={activeTab}
              onChange={setActiveTab}
              className=""
            >
              {activeTab === "document" ? (
                <div
                  role="tabpanel"
                  id="document-form-panel"
                  aria-labelledby="document-form-tab"
                  className="space-y-5 p-4 sm:p-6"
                >
                  {metadataBlock}
                </div>
              ) : (
                <div
                  role="tabpanel"
                  id="document-form-notification-panel"
                  aria-labelledby="document-form-notification-tab"
                >
                  <FormProvider {...publishForm}>
                    <DocumentPublishNotificationFields
                      mode="publish"
                      documentId={editing?.id}
                    />
                  </FormProvider>
                </div>
              )}
            </ResponsiveTabs>
            </div>
          ) : (
            metadataBlock
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-outline-primary min-h-12 px-4"
              disabled={saving}
              onClick={onClose}
            >
              Cancelar
            </button>
            {showComposeTabs ? (
              <>
                <button
                  type="button"
                  className="btn-outline-primary min-h-12 px-4"
                  disabled={saving}
                  onClick={() => void saveComposeDraft()}
                >
                  {saving ? "Salvando…" : "Salvar rascunho"}
                </button>
                {activeTab === "document" ? (
                  <button
                    type="button"
                    className="btn-primary min-h-12 px-4"
                    disabled={saving}
                    onClick={() => void goToNotificationTab()}
                  >
                    {isInternalAgendaAttach
                      ? saving
                        ? "Enviando…"
                        : "Avançar"
                      : allowPublishInModal
                        ? "Publicar"
                        : "Avançar"}
                  </button>
                ) : null}
                {activeTab === "notification" && !notificationTabSaveOnly ? (
                  <button
                    type="button"
                    className="btn-primary min-h-12 px-4"
                    disabled={saving}
                    onClick={() => void saveAndPublish()}
                  >
                    {saving ? "Publicando…" : "Salvar e publicar"}
                  </button>
                ) : null}
              </>
            ) : null}
            {!showComposeTabs ? (
              <button
                type="submit"
                className="btn-primary min-h-12 px-4"
                disabled={saving}
              >
                {saving
                  ? "Salvando…"
                  : isBatch
                    ? `Enviar ${batchItems.length || ""} arquivo(s)`
                    : "Salvar"}
              </button>
            ) : null}
          </div>
        </form>
      </FormProvider>
    </section>
  );
}