"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageField } from "@/components/forms/FormStageField";
import { MusicLoader } from "@/components/MusicLoader";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { useAuth } from "@/contexts/AuthContext";
import { can, RESOURCES } from "@/core/auth/permissions";
import {
  createDocumentGlobalVariable,
  deleteDocumentGlobalVariable,
  listDocumentGlobalVariables,
  updateDocumentGlobalVariable,
} from "@/domains/documents/globalVariableApi";
import type { DocumentGlobalVariable } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

const variableSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1, "Informe a chave da variável.")
    .max(120, "Máximo de 120 caracteres.")
    .regex(
      /^[a-zA-Z][a-zA-Z0-9._-]{0,119}$/,
      "Use letras, números, ponto, traço ou sublinhado (ex.: instituicao.nome, localDate).",
    ),
  value: z.string(),
  description: z.string().max(255, "Máximo de 255 caracteres."),
});

type VariableFormValues = z.infer<typeof variableSchema>;

export function DocumentGlobalVariablesPanel() {
  const { roles, permissions } = useAuth();
  const canCreate = can(roles, RESOURCES.DOCUMENT_TEMPLATES, "create", permissions);
  const canUpdate = can(roles, RESOURCES.DOCUMENT_TEMPLATES, "update", permissions);
  const canDelete = can(roles, RESOURCES.DOCUMENT_TEMPLATES, "delete", permissions);

  const [rows, setRows] = useState<DocumentGlobalVariable[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<DocumentGlobalVariable | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<DocumentGlobalVariable | null>(null);

  const form = useForm<VariableFormValues>({
    resolver: zodResolver(variableSchema),
    defaultValues: { key: "", value: "", description: "" },
    mode: "onTouched",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listDocumentGlobalVariables();
      setRows(data);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar as variáveis globais."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(
      (item) =>
        item.key.toLowerCase().includes(term) ||
        item.value.toLowerCase().includes(term) ||
        item.resolvedValue.toLowerCase().includes(term) ||
        (item.description ?? "").toLowerCase().includes(term),
    );
  }, [rows, search]);

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    form.reset({ key: "", value: "", description: "" });
    setDialogOpen(true);
  };

  const openEdit = (item: DocumentGlobalVariable) => {
    setEditing(item);
    setFormError(null);
    form.reset({
      key: item.key,
      value: item.value,
      description: item.description ?? "",
    });
    void form.trigger();
    setDialogOpen(true);
  };

  const submitForm = async (values: VariableFormValues) => {
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        key: values.key.trim(),
        value: values.value,
        description: values.description.trim() || null,
      };
      if (editing) {
        await updateDocumentGlobalVariable(editing.id, payload);
      } else {
        await createDocumentGlobalVariable(payload);
      }
      setDialogOpen(false);
      await load();
    } catch (caught) {
      setFormError(
        userFacingError(caught, "Não foi possível salvar a variável global."),
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteDocumentGlobalVariable(deleting.id);
      setDeleting(null);
      await load();
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível excluir a variável global."),
      );
      setDeleting(null);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando variáveis globais…" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">
            Variáveis disponíveis automaticamente em todos os templates e
            documentos gerados via{" "}
            <code className="rounded bg-[var(--background)] px-1 text-xs">
              {"{{chave}}"}
            </code>
            . Use{" "}
            <code className="rounded bg-[var(--background)] px-1 text-xs">
              {"{now:dd/MM/yyyy HH:mm:ss}"}
            </code>{" "}
            para data/hora real e{" "}
            <code className="rounded bg-[var(--background)] px-1 text-xs">
              {"{{outraVariavel}}"}
            </code>{" "}
            para compor valores.
          </p>
        </div>
        {canCreate ? (
          <button
            type="button"
            onClick={openCreate}
            className="btn-primary inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 px-4 text-sm"
          >
            <span className="material-icons text-[18px]" aria-hidden>
              add
            </span>
            Nova variável
          </button>
        ) : null}
      </div>

      <div className="max-w-md">
        <label className="block text-xs font-medium text-[var(--muted)]">
          Buscar variável
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filtrar por chave, valor ou descrição…"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)]"
          />
        </label>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}

      {filteredRows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
          Nenhuma variável global encontrada.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--background)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <th className="px-4 py-3 font-semibold">Variável</th>
                <th className="px-4 py-3 font-semibold">Valor configurado</th>
                <th className="px-4 py-3 font-semibold">Prévia resolvida</th>
                {canUpdate || canDelete ? (
                  <th className="px-4 py-3 text-right font-semibold">Ações</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredRows.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="px-4 py-3">
                    <code className="rounded bg-[var(--background)] px-1.5 py-0.5 text-xs font-semibold text-[var(--foreground)]">
                      {`{{${item.key}}}`}
                    </code>
                    {item.description ? (
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {item.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--foreground)]">
                    {item.value || "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--muted)]">
                    {item.resolvedValue || "—"}
                  </td>
                  {canUpdate || canDelete ? (
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {canUpdate ? (
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label={`Editar variável ${item.key}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-[var(--primary)] hover:bg-[var(--app-bar-hover-bg)]"
                          >
                            <span
                              className="material-icons text-[20px]"
                              aria-hidden
                            >
                              edit
                            </span>
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => setDeleting(item)}
                            aria-label={`Excluir variável ${item.key}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-red-600 hover:bg-red-500/10"
                          >
                            <span
                              className="material-icons text-[20px]"
                              aria-hidden
                            >
                              delete_outline
                            </span>
                          </button>
                        ) : null}
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EntityDialog
        open={dialogOpen}
        title={editing ? "Editar variável global" : "Nova variável global"}
        description="Defina a chave e o valor. Tokens {now:dd/MM/yyyy HH:mm:ss} e referências {{chave}} são resolvidos na geração do documento."
        onClose={() => {
          if (!saving) setDialogOpen(false);
        }}
      >
        <FormProvider {...form}>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit(submitForm)}
            noValidate
          >
            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
              >
                {formError}
              </p>
            ) : null}
            <FormStageField
              name="key"
              label="Chave da variável"
              infoMessage="Ex.: local, date, localDate, instituicao.razaoSocial"
            />
            <FormStageField
              name="value"
              label="Valor"
              infoMessage="Ex.: Luminárias - MG, {now:dd/MM/yyyy HH:mm:ss} ou {{local}}, {{date}}"
            />
            <FormStageField
              name="description"
              label="Descrição"
              optionalMessage="Opcional"
            />
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => setDialogOpen(false)}
                className="btn-outline-primary min-h-11 px-4"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary min-h-11 px-5"
              >
                {saving ? "Salvando…" : "Salvar"}
              </button>
            </div>
          </form>
        </FormProvider>
      </EntityDialog>

      <EntityDialog
        open={deleting != null}
        title="Excluir variável global?"
        description={
          deleting
            ? `Tem certeza que deseja excluir "{{${deleting.key}}}"? Templates que usarem esta chave passarão a renderizá-la vazia.`
            : ""
        }
        onClose={() => setDeleting(null)}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="btn-outline-primary min-h-11 px-4"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void confirmDelete()}
            className="min-h-11 rounded-xl bg-red-600 px-5 text-sm font-medium text-white hover:bg-red-700"
          >
            Excluir
          </button>
        </div>
      </EntityDialog>
    </div>
  );
}
