"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";

import { FormStageField } from "@/components/forms/FormStageField";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { CardList, CardListItem } from "@/components/shared/CardList";
import { DestructiveAlert } from "@/components/shared/DestructiveAlert";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { StatusPill } from "@/components/shared/StatusPill";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { DocumentViewerDialog } from "@/components/domain/documents/DocumentViewerDialog";
import { getDocument, listDocuments } from "@/domains/documents/api";
import type { DocumentRecord } from "@/domains/documents/types";
import {
  publishLegalPortalDocument,
} from "@/domains/privacy/legalPolicyDocumentAttach";
import { isLegalPolicyDocumentPublished } from "@/domains/privacy/legalPolicyDocumentStatus";
import {
  createLegalAcceptancePolicy,
  deleteLegalAcceptancePolicy,
  listLegalAcceptancePolicies,
  updateLegalAcceptancePolicy,
} from "@/domains/privacy/api";
import {
  legalAcceptancePolicySchema,
  type LegalAcceptancePolicyFormInput,
  type LegalAcceptancePolicyFormValues,
} from "@/domains/privacy/schemas/legalPolicy.schema";
import type { LegalAcceptancePolicyRecord } from "@/domains/privacy/types";
import { legalPortalPathForDocumentCode } from "@/domains/documents/legalContent";
import {
  legalPolicyFromTemplateHref,
  legalPolicyUploadHref,
} from "@/domains/privacy/legalPolicyDocumentAttach";
import { userFacingError } from "@/lib/userMessages";

const emptyPolicy: LegalAcceptancePolicyFormValues = {
  code: "",
  title: "",
  portalPath: "",
  documentId: "",
  requiredOnSignup: false,
  active: true,
  sortOrder: 0,
};

function toFormValues(row: LegalAcceptancePolicyRecord): LegalAcceptancePolicyFormValues {
  return {
    code: row.code,
    title: row.title,
    portalPath: row.portalPath ?? "",
    documentId: row.documentId ? String(row.documentId) : "",
    requiredOnSignup: row.requiredOnSignup,
    active: row.active,
    sortOrder: row.sortOrder,
  };
}

export function LegalAcceptancePoliciesPanel() {
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, "privacy", "create", permissions);
  const canUpdate = can(roles, "privacy", "update", permissions);
  const canDelete = can(roles, "privacy", "delete", permissions);

  const [policies, setPolicies] = useState<LegalAcceptancePolicyRecord[]>([]);
  const [legalDocuments, setLegalDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<LegalAcceptancePolicyRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<LegalAcceptancePolicyRecord | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [linking, setLinking] = useState<LegalAcceptancePolicyRecord | null>(null);
  const [linkDocumentId, setLinkDocumentId] = useState("");
  const [linkSaving, setLinkSaving] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [viewingDocument, setViewingDocument] = useState<DocumentRecord | null>(null);
  const [viewLoadingId, setViewLoadingId] = useState<number | null>(null);
  const [publishingPolicy, setPublishingPolicy] =
    useState<LegalAcceptancePolicyRecord | null>(null);
  const [publishPending, setPublishPending] = useState(false);

  const form = useForm<
    LegalAcceptancePolicyFormInput,
    unknown,
    LegalAcceptancePolicyFormValues
  >({
    resolver: zodResolver(legalAcceptancePolicySchema),
    defaultValues: emptyPolicy,
    mode: "onTouched",
  });

  const documentOptions = useMemo(
    () =>
      [
        { value: "", label: "Selecione…", icon: "description" },
        ...legalDocuments.map((doc) => ({
          value: String(doc.id),
          label: doc.documentCode
            ? `${doc.title} (${doc.documentCode})`
            : doc.title,
          icon: "policy" as const,
        })),
      ],
    [legalDocuments],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [policyRows, docs] = await Promise.all([
        listLegalAcceptancePolicies(),
        listDocuments({ visibility: "public_legal" }),
      ]);
      setPolicies(policyRows);
      setLegalDocuments(docs);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar as políticas."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    form.reset(emptyPolicy);
    setSaveError(null);
    setDialogOpen(true);
  };

  const openEdit = (row: LegalAcceptancePolicyRecord) => {
    setEditing(row);
    form.reset(toFormValues(row));
    setSaveError(null);
    setDialogOpen(true);
    void form.trigger();
  };

  const closeDialog = () => {
    if (saving) return;
    setDialogOpen(false);
    setEditing(null);
    setSaveError(null);
    form.reset(emptyPolicy);
  };

  const onSubmit = async (values: LegalAcceptancePolicyFormValues) => {
    setSaving(true);
    setSaveError(null);
    const payload = {
      code: values.code.toUpperCase(),
      title: values.title,
      portalPath: values.portalPath.trim() || undefined,
      documentId: values.documentId ? Number(values.documentId) : null,
      requiredOnSignup: values.requiredOnSignup,
      active: values.active,
      sortOrder: values.sortOrder,
    };
    try {
      const saved = editing
        ? await updateLegalAcceptancePolicy(editing.id, payload)
        : await createLegalAcceptancePolicy(payload);
      setPolicies((current) =>
        editing
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [...current, saved].sort((a, b) => a.sortOrder - b.sortOrder),
      );
      closeDialog();
    } catch (caught) {
      setSaveError(userFacingError(caught, "Não foi possível salvar a política."));
    } finally {
      setSaving(false);
    }
  };

  const openLinkDialog = (row: LegalAcceptancePolicyRecord) => {
    setLinking(row);
    setLinkDocumentId(row.documentId ? String(row.documentId) : "");
    setLinkError(null);
  };

  const closeLinkDialog = () => {
    if (linkSaving) return;
    setLinking(null);
    setLinkDocumentId("");
    setLinkError(null);
  };

  const confirmLink = async () => {
    if (!linking || !linkDocumentId) {
      setLinkError("Selecione um documento jurídico público.");
      return;
    }
    setLinkSaving(true);
    setLinkError(null);
    try {
      const saved = await updateLegalAcceptancePolicy(linking.id, {
        documentId: Number(linkDocumentId),
      });
      setPolicies((current) =>
        current.map((item) => (item.id === saved.id ? saved : item)),
      );
      closeLinkDialog();
    } catch (caught) {
      setLinkError(
        userFacingError(caught, "Não foi possível vincular o documento."),
      );
    } finally {
      setLinkSaving(false);
    }
  };

  const openDocumentPreview = async (documentId: number) => {
    setViewLoadingId(documentId);
    setError(null);
    try {
      const record = await getDocument(documentId);
      if (!record.hasFile) {
        setError(
          "Este documento ainda não tem arquivo para visualizar. Abra «Editar documento» e conclua o envio.",
        );
        return;
      }
      setViewingDocument(record);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível abrir o documento."));
    } finally {
      setViewLoadingId(null);
    }
  };

  const confirmPublish = async () => {
    if (!publishingPolicy?.documentId) return;
    setPublishPending(true);
    setError(null);
    try {
      await publishLegalPortalDocument(publishingPolicy.documentId);
      await load();
      setPublishingPolicy(null);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível publicar o documento no portal."),
      );
    } finally {
      setPublishPending(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await deleteLegalAcceptancePolicy(deleting.id);
      setPolicies((current) => current.filter((item) => item.id !== deleting.id));
      setDeleting(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível excluir a política."));
    } finally {
      setDeletePending(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando políticas de aceite…" />;
  }

  return (
    <div className="space-y-4">
      {error ? <DestructiveAlert>{error}</DestructiveAlert> : null}
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:flex-row sm:items-start sm:justify-between sm:p-5">
        <p className="flex-1 text-sm leading-6 text-[var(--muted)]">
          Vincule um documento já criado no portal, envie um arquivo (PDF/DOCX), gere a partir
          de um template publicado ou crie o template em Documentos e depois volte aqui.
          Só as políticas com aceite obrigatório aparecem no cadastro e no reaceite após o
          login. Documentos do rodapé podem ficar publicados sem essa marca.
        </p>
        {canCreate ? (
          <button type="button" className="btn-primary min-h-11 shrink-0 px-4" onClick={openCreate}>
            Nova política
          </button>
        ) : null}
      </div>
      {policies.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-6 text-center text-sm text-[var(--muted)]">
          Nenhuma política cadastrada.
        </p>
      ) : (
        <CardList>
          {policies.map((row) => {
            const documentPublished = isLegalPolicyDocumentPublished(row);
            return (
            <CardListItem key={row.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-mono text-xs text-[var(--muted)]">{row.code}</p>
                  <p className="text-base font-semibold text-[var(--foreground)]">{row.title}</p>
                  <p className="text-sm text-[var(--muted)]">
                    {row.linkedDocumentTitle?.trim()
                      ? `Documento: ${row.linkedDocumentTitle}`
                      : "Sem documento vinculado"}
                    {row.publishedVersionCode
                      ? documentPublished
                        ? ` · versão publicada ${row.publishedVersionCode}`
                        : " · rascunho (ainda não aparece na página pública)"
                      : ""}
                    {documentPublished ? (
                      <>
                        {" "}
                        · rodapé:{" "}
                        <span className="font-mono text-[var(--foreground)]">
                          {row.portalPath?.trim() ||
                            legalPortalPathForDocumentCode(row.code) ||
                            "—"}
                        </span>
                      </>
                    ) : null}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {row.documentId && !documentPublished ? (
                    <StatusPill tone="warning">Aguardando publicação</StatusPill>
                  ) : null}
                  {row.requiredOnSignup ? (
                    <StatusPill tone="brand">Aceite obrigatório</StatusPill>
                  ) : (
                    <StatusPill tone="neutral">Sem aceite obrigatório</StatusPill>
                  )}
                  <StatusPill tone={row.active ? "success" : "neutral"}>
                    {row.active ? "Ativa" : "Inativa"}
                  </StatusPill>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {documentPublished &&
                (row.portalPath?.trim() ||
                  legalPortalPathForDocumentCode(row.code)) ? (
                  <Link
                    href={
                      row.portalPath?.trim() ||
                      legalPortalPathForDocumentCode(row.code)!
                    }
                    className="btn-secondary min-h-11 px-3 text-sm"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ver página pública
                  </Link>
                ) : null}
                {row.documentId ? (
                  <>
                    <button
                      type="button"
                      className="btn-secondary min-h-11 px-3 text-sm"
                      disabled={viewLoadingId === row.documentId}
                      onClick={() => void openDocumentPreview(row.documentId!)}
                    >
                      {viewLoadingId === row.documentId
                        ? "Abrindo…"
                        : "Visualizar PDF"}
                    </button>
                    {canUpdate && !documentPublished ? (
                      <button
                        type="button"
                        className="btn-primary min-h-11 px-3 text-sm"
                        onClick={() => setPublishingPolicy(row)}
                      >
                        Publicar no portal
                      </button>
                    ) : null}
                    <Link
                      href={`/gestao/secretaria/documentos/${row.documentId}/editar`}
                      className="btn-secondary min-h-11 px-3 text-sm"
                    >
                      Editar documento
                    </Link>
                    {row.linkedDocumentSource === "generated" ? (
                      <Link
                        href={`/gestao/secretaria/documentos/${row.documentId}/editar-template`}
                        className="btn-secondary min-h-11 px-3 text-sm"
                      >
                        Editar do template
                      </Link>
                    ) : null}
                  </>
                ) : canUpdate ? (
                  <>
                    <button
                      type="button"
                      className="btn-secondary min-h-11 px-3 text-sm"
                      onClick={() => openLinkDialog(row)}
                    >
                      Vincular existente
                    </button>
                    <Link
                      href={legalPolicyUploadHref({
                        policyId: row.id,
                        code: row.code,
                        title: row.title,
                      })}
                      className="btn-secondary min-h-11 px-3 text-sm"
                    >
                      Enviar arquivo
                    </Link>
                    <Link
                      href={legalPolicyFromTemplateHref({
                        policyId: row.id,
                        code: row.code,
                        title: row.title,
                      })}
                      className="btn-secondary min-h-11 px-3 text-sm"
                    >
                      Gerar de template
                    </Link>
                    <Link
                      href="/gestao/secretaria/documentos?aba=templates"
                      className="btn-secondary min-h-11 px-3 text-sm"
                    >
                      Templates de documentos
                    </Link>
                  </>
                ) : null}
                {row.documentId && canUpdate ? (
                  <button
                    type="button"
                    className="btn-secondary min-h-11 px-3 text-sm"
                    onClick={() => openLinkDialog(row)}
                  >
                    Trocar vínculo
                  </button>
                ) : null}
                {canUpdate ? (
                  <button
                    type="button"
                    className="btn-secondary min-h-11 px-3 text-sm"
                    onClick={() => openEdit(row)}
                  >
                    Editar política
                  </button>
                ) : null}
                {canDelete ? (
                  <button
                    type="button"
                    className="min-h-11 rounded-xl border border-[color-mix(in_srgb,var(--destructive)_40%,var(--border))] px-3 text-sm font-medium text-[var(--destructive)] transition hover:bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))]"
                    onClick={() => setDeleting(row)}
                  >
                    Excluir
                  </button>
                ) : null}
              </div>
            </CardListItem>
          );
          })}
        </CardList>
      )}

      <EntityDialog
        open={dialogOpen}
        title={editing ? "Editar política de aceite" : "Nova política de aceite"}
        onClose={closeDialog}
      >
        <FormProvider {...form}>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
          >
            <FormStageField
              name="code"
              label="Código"
              disabled={Boolean(editing)}
              autoComplete="off"
            />
            <FormStageField name="title" label="Título no cadastro" />
            <FormStageField
              name="portalPath"
              label="Caminho da página pública"
              optionalMessage="Ex.: /termos ou /privacidade"
            />
            <Controller
              name="documentId"
              control={form.control}
              render={({ field, fieldState }) => (
                <IconSelect
                  label="Documento jurídico vinculado"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  options={documentOptions}
                  invalid={Boolean(fieldState.error)}
                  describedBy={
                    fieldState.error ? `${field.name}-error` : undefined
                  }
                />
              )}
            />
            {form.formState.errors.documentId ? (
              <p
                id="documentId-error"
                className="text-sm text-[var(--destructive)]"
                role="alert"
              >
                {form.formState.errors.documentId.message}
              </p>
            ) : null}
            <p className="text-sm text-[var(--muted)]">
              Somente documentos com visibilidade pública legal.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Controller
                name="requiredOnSignup"
                control={form.control}
                render={({ field, fieldState }) => (
                  <FormFieldValidationShell
                    label="Aceite obrigatório"
                    name={field.name}
                    description="No cadastro e no reaceite após o login. Deixe desligado para políticas só de publicação no rodapé."
                    state={
                      fieldState.invalid
                        ? "invalid"
                        : fieldState.isTouched || Boolean(editing)
                          ? "valid"
                          : "info"
                    }
                    message={fieldState.error?.message}
                    labelForControl={false}
                    labelClassName="sr-only"
                    renderControl={({ id, describedBy, invalid }) => (
                      <IconCheckbox
                        id={id}
                        name={field.name}
                        inputRef={field.ref}
                        label="Aceite obrigatório"
                        icon="how_to_reg"
                        checked={Boolean(field.value)}
                        aria-describedby={describedBy}
                        aria-invalid={invalid || undefined}
                        onBlur={field.onBlur}
                        onChange={(checked) => {
                          field.onChange(checked);
                        }}
                      />
                    )}
                  />
                )}
              />
              <Controller
                name="active"
                control={form.control}
                render={({ field, fieldState }) => (
                  <FormFieldValidationShell
                    label="Política ativa"
                    name={field.name}
                    state={
                      fieldState.invalid
                        ? "invalid"
                        : fieldState.isTouched || Boolean(editing)
                          ? "valid"
                          : "info"
                    }
                    message={fieldState.error?.message}
                    labelForControl={false}
                    labelClassName="sr-only"
                    renderControl={({ id, describedBy, invalid }) => (
                      <IconCheckbox
                        id={id}
                        name={field.name}
                        inputRef={field.ref}
                        label="Política ativa"
                        icon="toggle_on"
                        checked={Boolean(field.value)}
                        aria-describedby={describedBy}
                        aria-invalid={invalid || undefined}
                        onBlur={field.onBlur}
                        onChange={(checked) => {
                          field.onChange(checked);
                        }}
                      />
                    )}
                  />
                )}
              />
            </div>
            <FormStageField
              name="sortOrder"
              label="Ordem de exibição"
              type="number"
              inputMode="numeric"
            />
            {saveError ? <DestructiveAlert>{saveError}</DestructiveAlert> : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn-secondary min-h-11 px-4"
                onClick={closeDialog}
                disabled={saving}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-primary min-h-11 px-4" disabled={saving}>
                {saving ? "Salvando…" : "Salvar"}
              </button>
            </div>
          </form>
        </FormProvider>
      </EntityDialog>

      <EntityDialog
        open={Boolean(linking)}
        title={
          linking?.documentId
            ? "Trocar documento vinculado"
            : "Vincular documento jurídico"
        }
        onClose={closeLinkDialog}
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--muted)]">
            Escolha um documento com visibilidade «público legal» já cadastrado em Secretaria →
            Documentos (upload ou gerado por template). O código do documento deve coincidir com{" "}
            <span className="font-mono">{linking?.code}</span> ou ficar vazio para ser preenchido
            automaticamente.
          </p>
          <IconSelect
            label="Documento"
            value={linkDocumentId}
            onChange={setLinkDocumentId}
            options={documentOptions}
          />
          {linkError ? <DestructiveAlert>{linkError}</DestructiveAlert> : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-secondary min-h-11 px-4"
              onClick={closeLinkDialog}
              disabled={linkSaving}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-primary min-h-11 px-4"
              onClick={() => void confirmLink()}
              disabled={linkSaving}
            >
              {linkSaving ? "Vinculando…" : "Vincular"}
            </button>
          </div>
        </div>
      </EntityDialog>

      <DocumentViewerDialog
        record={viewingDocument}
        onClose={() => setViewingDocument(null)}
      />

      <ConfirmationDialog
        open={Boolean(publishingPolicy)}
        title="Publicar documento legal?"
        description={`O PDF ficará acessível no rodapé (${publishingPolicy?.portalPath?.trim() || (publishingPolicy ? legalPortalPathForDocumentCode(publishingPolicy.code) : undefined) || "página pública"}) e na política de aceite. Não envia notificação em massa.`}
        confirmLabel="Publicar"
        busy={publishPending}
        onConfirm={() => void confirmPublish()}
        onClose={() => setPublishingPolicy(null)}
      />

      <ConfirmationDialog
        open={Boolean(deleting)}
        title="Excluir política?"
        description="Usuários deixarão de ver este aceite. Aceites já registrados permanecem no histórico."
        confirmLabel="Excluir"
        danger
        busy={deletePending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}