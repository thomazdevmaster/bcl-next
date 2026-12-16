"use client";

import { useMemo, useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { DocumentTipTapEditor } from "@/components/domain/documents/DocumentTipTapEditor";
import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import {
  downloadEnrollmentDocumentsZip,
  generateEnrollmentDocument,
  previewEnrollmentDocument,
  printEnrollmentDocuments,
  regenerateEnrollmentDocument,
  uploadSignedEnrollmentDocument,
} from "@/domains/enrollments/api";
import type {
  EnrollmentDraftPayload,
  EnrollmentGeneratedDocument,
  EnrollmentRequiredDocument,
} from "@/domains/enrollments/types";
import { isPersonUnderage } from "@/domains/people/types";
import { userFacingError } from "@/lib/userMessages";

import { EnrollmentPreviewDialog } from "./EnrollmentPreviewDialog";
import {
  downloadEnrollmentFile,
  enrollmentDownloadFilename,
  fetchEnrollmentBlob,
  printPdfBlob,
  triggerBlobDownload,
} from "./enrollmentDownload";

type Props = {
  enrollmentId: number | null;
  documents: EnrollmentRequiredDocument[];
  generated: EnrollmentGeneratedDocument[];
  readOnly?: boolean;
  onGenerated: (document: EnrollmentGeneratedDocument) => void;
  onEnsureSaved: () => Promise<number>;
};

const actionClass =
  "inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60";

function situationLabel(already?: EnrollmentGeneratedDocument): string {
  if (!already) return "Pendente";
  if (already.signed) return "Assinado";
  return "Gerado";
}

export function enrollmentDocumentsReadyToComplete(
  documents: readonly EnrollmentRequiredDocument[],
  generated: readonly EnrollmentGeneratedDocument[],
  selectedIds: readonly number[],
  birthDate: string,
): { ready: boolean; reason: string | null } {
  const minor = Boolean(birthDate && isPersonUnderage(birthDate));
  const generatedById = new Map(
    generated.map((item) => [item.requiredDocumentId, item]),
  );
  for (const document of documents) {
    if (!document.active || (document.minorOnly && !minor)) continue;
    if (!selectedIds.includes(document.id)) continue;
    const already = generatedById.get(document.id);
    if (!already) {
      return {
        ready: false,
        reason: `Gere o documento ${document.name} antes de efetivar.`,
      };
    }
    if (document.signatureRequired && !already.signed) {
      return {
        ready: false,
        reason: `Envie o documento assinado: ${document.name}.`,
      };
    }
  }
  return { ready: true, reason: null };
}

export function EnrollmentDocumentsStep({
  enrollmentId,
  documents,
  generated,
  readOnly = false,
  onGenerated,
  onEnsureSaved,
}: Props) {
  const { control, getValues, setValue, watch } =
    useFormContext<EnrollmentDraftPayload>();
  const birthDate = watch("birthDate");
  const minor = Boolean(birthDate && isPersonUnderage(birthDate));
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | "bulk" | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    html: string;
    pdfBase64?: string;
    blob?: Blob | null;
    contentType?: string;
  } | null>(null);
  const [editing, setEditing] = useState<EnrollmentRequiredDocument | null>(
    null,
  );
  const [editorHtml, setEditorHtml] = useState("");
  const [templateHtml, setTemplateHtml] = useState("");
  const [bulkSelectedIds, setBulkSelectedIds] = useState<number[]>([]);
  const [signedTarget, setSignedTarget] =
    useState<EnrollmentRequiredDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const signedFileRef = useRef<File | null>(null);
  const [signedFileName, setSignedFileName] = useState("");

  const visible = documents.filter(
    (document) => document.active && (!document.minorOnly || minor),
  );
  const generatedByRequired = useMemo(() => {
    const map = new Map<number, EnrollmentGeneratedDocument>();
    for (const item of generated) {
      map.set(item.requiredDocumentId, item);
    }
    return map;
  }, [generated]);
  const generatedVisibleIds = visible
    .filter((document) => generatedByRequired.has(document.id))
    .map((document) => document.id);
  const selectedGeneratedIds = bulkSelectedIds.filter((id) =>
    generatedVisibleIds.includes(id),
  );
  const allGeneratedSelected =
    generatedVisibleIds.length > 0 &&
    generatedVisibleIds.every((id) => bulkSelectedIds.includes(id));

  async function resolveId(): Promise<number> {
    if (enrollmentId != null) return enrollmentId;
    return onEnsureSaved();
  }

  async function handlePreview(document: EnrollmentRequiredDocument) {
    setError(null);
    setBusyId(document.id);
    try {
      const already = generatedByRequired.get(document.id);
      if (already) {
        const blob = await fetchEnrollmentBlob(already.fileUrl);
        setPreview({
          title: document.name,
          html: "",
          blob,
          contentType: already.contentType || blob.type,
        });
        return;
      }
      const id = await resolveId();
      const bodyHtml = getValues("documentBodyHtml")[String(document.id)];
      const result = await previewEnrollmentDocument(id, {
        requiredDocumentId: document.id,
        bodyHtml,
      });
      setPreview({
        title: document.name,
        html: result.html,
        pdfBase64: result.pdfBase64,
      });
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível abrir a prévia."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleEdit(document: EnrollmentRequiredDocument) {
    setError(null);
    setBusyId(document.id);
    try {
      const id = await resolveId();
      const current = getValues("documentBodyHtml")[String(document.id)];
      const result = await previewEnrollmentDocument(id, {
        requiredDocumentId: document.id,
        bodyHtml: current,
      });
      setTemplateHtml(result.templateBodyHtml);
      setEditorHtml(current || result.bodyHtml);
      setEditing(document);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível editar o documento."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleGenerate(document: EnrollmentRequiredDocument) {
    setError(null);
    setBusyId(document.id);
    try {
      const id = await resolveId();
      const bodyHtml = getValues("documentBodyHtml")[String(document.id)];
      const generatedDocument = await generateEnrollmentDocument(id, {
        requiredDocumentId: document.id,
        bodyHtml,
      });
      onGenerated(generatedDocument);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível gerar o documento."));
    } finally {
      setBusyId(null);
    }
  }

  async function persistEditor(): Promise<void> {
    if (!editing) return;
    setValue(
      "documentBodyHtml",
      {
        ...getValues("documentBodyHtml"),
        [String(editing.id)]: editorHtml,
      },
      { shouldDirty: true },
    );
    const already = generatedByRequired.get(editing.id);
    if (!already) {
      setEditing(null);
      return;
    }
    setError(null);
    setBusyId(editing.id);
    try {
      const id = await resolveId();
      const generatedDocument = await regenerateEnrollmentDocument(id, {
        requiredDocumentId: editing.id,
        bodyHtml: editorHtml,
      });
      onGenerated(generatedDocument);
      setEditing(null);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível gerar a nova versão."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleSignedUpload() {
    if (!signedTarget || !signedFileRef.current) return;
    setError(null);
    setBusyId(signedTarget.id);
    try {
      const id = await resolveId();
      const generatedDocument = await uploadSignedEnrollmentDocument(
        id,
        signedTarget.id,
        signedFileRef.current,
      );
      onGenerated(generatedDocument);
      setSignedTarget(null);
      signedFileRef.current = null;
      setSignedFileName("");
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível enviar o documento assinado."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDownload(document: EnrollmentRequiredDocument) {
    const already = generatedByRequired.get(document.id);
    if (!already) return;
    setError(null);
    try {
      await downloadEnrollmentFile(
        already.fileUrl,
        already.filename || already.name || document.name,
        already.contentType,
      );
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível baixar o documento."));
    }
  }

  async function handlePrint(document: EnrollmentRequiredDocument) {
    setError(null);
    setBusyId(document.id);
    try {
      const id = await resolveId();
      const blob = await printEnrollmentDocuments(id, [document.id]);
      printPdfBlob(blob);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível imprimir o documento."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleBulkDownload() {
    if (selectedGeneratedIds.length === 0) return;
    setError(null);
    setBusyId("bulk");
    try {
      const id = await resolveId();
      const blob = await downloadEnrollmentDocumentsZip(id, selectedGeneratedIds);
      triggerBlobDownload(
        blob,
        enrollmentDownloadFilename("documentos-matricula", "application/zip"),
      );
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível baixar os documentos selecionados."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleBulkPrint() {
    if (selectedGeneratedIds.length === 0) return;
    setError(null);
    setBusyId("bulk");
    try {
      const id = await resolveId();
      const blob = await printEnrollmentDocuments(id, selectedGeneratedIds);
      printPdfBlob(blob);
    } catch (caught) {
      setError(
        userFacingError(
          caught,
          "Não foi possível imprimir os documentos selecionados.",
        ),
      );
    } finally {
      setBusyId(null);
    }
  }

  function toggleBulk(id: number, checked: boolean) {
    setBulkSelectedIds((current) =>
      checked ? [...current.filter((value) => value !== id), id] : current.filter((value) => value !== id),
    );
  }

  return (
    <FormStageBlock
      title="Documentos"
      description="Visualize, ajuste o texto e gere os documentos da matrícula. Os arquivos ficam salvos em Documentos."
    >
      {error ? (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <Controller
        name="selectedDocumentIds"
        control={control}
        render={({ field, fieldState }) => (
          <div className="grid gap-4">
            {selectedGeneratedIds.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={actionClass}
                  disabled={busyId === "bulk"}
                  onClick={() => void handleBulkDownload()}
                >
                  Baixar todos selecionados
                </button>
                <button
                  type="button"
                  className={actionClass}
                  disabled={busyId === "bulk"}
                  onClick={() => void handleBulkPrint()}
                >
                  Imprimir todos selecionados
                </button>
              </div>
            ) : null}
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
              <table className="min-w-[56rem] w-full text-left text-sm">
                <thead className="bg-[var(--accent)]">
                  <tr>
                    <th className="px-3 py-3 font-semibold">
                      <IconCheckbox
                        hideLabel
                        checked={allGeneratedSelected}
                        disabled={generatedVisibleIds.length === 0}
                        label="Selecionar todos os documentos gerados"
                        onChange={(checked) =>
                          setBulkSelectedIds(checked ? generatedVisibleIds : [])
                        }
                      />
                    </th>
                    <th className="px-3 py-3 font-semibold">Documento</th>
                    <th className="px-3 py-3 font-semibold">Obrigatório</th>
                    <th className="px-3 py-3 font-semibold">Situação</th>
                    <th className="px-3 py-3 font-semibold">Versão</th>
                    <th className="px-3 py-3 font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 ? (
                    <tr>
                      <td className="px-3 py-6 text-[var(--muted)]" colSpan={6}>
                        Nenhum documento disponível nesta matrícula.
                      </td>
                    </tr>
                  ) : (
                    visible.map((document) => {
                      const included = field.value.includes(document.id);
                      const already = generatedByRequired.get(document.id);
                      const canSelect = Boolean(already);
                      return (
                        <tr
                          key={document.id}
                          className="border-t border-[var(--border)] align-top"
                        >
                          <td className="px-3 py-3">
                            <IconCheckbox
                              hideLabel
                              checked={bulkSelectedIds.includes(document.id)}
                              disabled={!canSelect}
                              label={`Selecionar ${document.name}`}
                              onChange={(checked) =>
                                toggleBulk(document.id, checked)
                              }
                            />
                          </td>
                          <td className="min-w-[16rem] px-3 py-3">
                            <p className="font-semibold text-[var(--foreground)]">
                              {document.name}
                            </p>
                            <div className="mt-2">
                              <IconCheckbox
                                checked={included}
                                icon="description"
                                label={`Incluir ${document.name} na matrícula`}
                                disabled={readOnly}
                                onChange={(checked) => {
                                  field.onChange(
                                    checked
                                      ? [...field.value, document.id]
                                      : field.value.filter(
                                          (id) => id !== document.id,
                                        ),
                                  );
                                }}
                              />
                            </div>
                            {document.required && !included ? (
                              <p role="alert" className="mt-2 text-sm text-red-700">
                                Marque este documento obrigatório.
                              </p>
                            ) : null}
                            {document.templateId == null ? (
                              <p className="mt-2 text-sm text-[var(--muted)]">
                                Vincule um template na aba Documentos obrigatórios
                                antes de gerar.
                              </p>
                            ) : document.description ? (
                              <p className="mt-2 text-sm text-[var(--muted)]">
                                {document.description}
                              </p>
                            ) : null}
                          </td>
                          <td className="px-3 py-3">
                            {document.required ? "Sim" : "Não"}
                          </td>
                          <td className="px-3 py-3">{situationLabel(already)}</td>
                          <td className="px-3 py-3">
                            {already?.versionCode ?? "—"}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex min-w-[16rem] flex-wrap gap-2">
                              <button
                                type="button"
                                className={actionClass}
                                disabled={
                                  busyId === document.id ||
                                  (!already && document.templateId == null)
                                }
                                onClick={() => void handlePreview(document)}
                              >
                                Visualizar
                              </button>
                              {!already && !readOnly ? (
                                <button
                                  type="button"
                                  className={actionClass}
                                  disabled={
                                    busyId === document.id ||
                                    document.templateId == null
                                  }
                                  onClick={() => void handleEdit(document)}
                                >
                                  Editar texto
                                </button>
                              ) : null}
                              {!already ? (
                                !readOnly ? (
                                  <button
                                    type="button"
                                    className="btn-primary inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                                    disabled={
                                      busyId === document.id ||
                                      document.templateId == null ||
                                      !included
                                    }
                                    onClick={() => void handleGenerate(document)}
                                  >
                                    Gerar documento
                                  </button>
                                ) : null
                              ) : (
                                <>
                                  {document.signatureRequired && !readOnly ? (
                                    <button
                                      type="button"
                                      className={actionClass}
                                      disabled={busyId === document.id}
                                      onClick={() => {
                                        signedFileRef.current = null;
                                        setSignedFileName("");
                                        setSignedTarget(document);
                                      }}
                                    >
                                      Enviar documento assinado
                                    </button>
                                  ) : null}
                                  {!readOnly ? (
                                    <button
                                      type="button"
                                      className={actionClass}
                                      disabled={busyId === document.id}
                                      onClick={() => void handleEdit(document)}
                                    >
                                      Editar
                                    </button>
                                  ) : null}
                                  <button
                                    type="button"
                                    className={actionClass}
                                    disabled={busyId === document.id}
                                    onClick={() => void handleDownload(document)}
                                  >
                                    Baixar
                                  </button>
                                  <button
                                    type="button"
                                    className={actionClass}
                                    disabled={busyId === document.id}
                                    onClick={() => void handlePrint(document)}
                                  >
                                    Imprimir
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {fieldState.error?.message ? (
              <p role="alert" className="text-sm text-red-700">
                {fieldState.error.message}
              </p>
            ) : null}
          </div>
        )}
      />
      <EnrollmentPreviewDialog
        open={preview != null}
        title={preview?.title ?? "Prévia"}
        html={preview?.html ?? ""}
        pdfBase64={preview?.pdfBase64}
        blob={preview?.blob}
        contentType={preview?.contentType}
        onClose={() => setPreview(null)}
      />
      <EntityDialog
        open={editing != null}
        title={editing ? `Editar ${editing.name}` : "Editar documento"}
        size="xl"
        placement="viewport-85"
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <div className="grid gap-4">
            <DocumentTipTapEditor value={editorHtml} onChange={setEditorHtml} />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={actionClass}
                onClick={() => setEditorHtml(templateHtml)}
              >
                Restaurar do template
              </button>
              <button
                type="button"
                className="btn-primary inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                disabled={busyId === editing.id}
                onClick={() => void persistEditor()}
              >
                {generatedByRequired.has(editing.id)
                  ? "Salvar e gerar nova versão"
                  : "Aplicar texto"}
              </button>
            </div>
          </div>
        ) : null}
      </EntityDialog>
      <EntityDialog
        open={signedTarget != null}
        title={
          signedTarget
            ? `Enviar documento assinado: ${signedTarget.name}`
            : "Enviar documento assinado"
        }
        onClose={() => setSignedTarget(null)}
      >
        <div className="grid gap-4">
          <p className="text-sm text-[var(--muted)]">
            Envie a imagem ou o PDF do documento assinado pela pessoa.
          </p>
          <label className="grid gap-2 text-sm font-semibold">
            Arquivo assinado
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
              className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                signedFileRef.current = file;
                setSignedFileName(file?.name ?? "");
              }}
            />
          </label>
          {signedFileName ? (
            <p className="text-sm">{signedFileName}</p>
          ) : null}
          <button
            type="button"
            className="btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!signedFileName || busyId === signedTarget?.id}
            onClick={() => void handleSignedUpload()}
          >
            Enviar arquivo
          </button>
        </div>
      </EntityDialog>
    </FormStageBlock>
  );
}
