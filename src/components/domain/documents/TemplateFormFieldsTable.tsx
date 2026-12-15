"use client";

import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import {
  DEFAULT_FIELD_MAX_LENGTH,
  TEMPLATE_FIELD_TYPE_OPTIONS,
  TEMPLATE_SUBFIELD_TYPE_OPTIONS,
} from "@/domains/documents/templateVersionHelpers";
import type {
  TemplateFormField,
  TemplateFormFieldType,
} from "@/domains/documents/types";

type TemplateFormFieldsTableProps = {
  fields: TemplateFormField[];
  onChange: (next: TemplateFormField[]) => void;
  onAddPresetSignersList?: () => void;
  disabled?: boolean;
};

export function TemplateFormFieldsTable({
  fields,
  onChange,
  onAddPresetSignersList,
  disabled = false,
}: TemplateFormFieldsTableProps) {
  const updateField = (
    index: number,
    patch: Partial<TemplateFormField>,
  ) => {
    const next = fields.map((field, idx) => {
      if (idx !== index) return field;
      const merged: TemplateFormField = { ...field, ...patch };
      if (patch.type === "list" && !merged.itemFields) {
        merged.itemFields = [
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
        ];
      }
      return merged;
    });
    onChange(next);
  };

  const removeField = (index: number) => {
    onChange(fields.filter((_, idx) => idx !== index));
  };

  const updateSubField = (
    parentIndex: number,
    subIndex: number,
    patch: Partial<TemplateFormField>,
  ) => {
    const parent = fields[parentIndex];
    if (!parent) return;
    const subFields = (parent.itemFields ?? []).map((sub, idx) =>
      idx === subIndex ? { ...sub, ...patch } : sub,
    );
    updateField(parentIndex, { itemFields: subFields });
  };

  const addSubField = (parentIndex: number) => {
    const parent = fields[parentIndex];
    if (!parent) return;
    const current = parent.itemFields ?? [];
    const nextKey = `campo_${current.length + 1}`;
    updateField(parentIndex, {
      itemFields: [
        ...current,
        {
          key: nextKey,
          label: `Campo ${current.length + 1}`,
          type: "text",
          maxLength: DEFAULT_FIELD_MAX_LENGTH,
          required: false,
        },
      ],
    });
  };

  const removeSubField = (parentIndex: number, subIndex: number) => {
    const parent = fields[parentIndex];
    if (!parent) return;
    updateField(parentIndex, {
      itemFields: (parent.itemFields ?? []).filter((_, idx) => idx !== subIndex),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--muted)]">
          As variáveis encontradas no editor aparecem automaticamente na tabela
          abaixo. Defina o rótulo, tipo de dado, tamanho máximo (padrão 44) e
          obrigatoriedade.
        </p>
        {onAddPresetSignersList ? (
          <button
            type="button"
            disabled={disabled}
            className="btn-outline-primary inline-flex min-h-11 items-center gap-1.5 px-3 text-sm"
            onClick={onAddPresetSignersList}
          >
            <span className="material-icons text-[18px]" aria-hidden>
              playlist_add
            </span>
            Adicionar lista de assinantes
          </button>
        ) : null}
      </div>

      {fields.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
          Nenhuma variável detectada no editor ainda. Insira{" "}
          <code>{`{{nome}}`}</code> ou um bloco de lista{" "}
          <code>{`{{#each assinantes}}...{{/each}}`}</code> na aba{" "}
          <strong>Editor</strong> para configurar os campos aqui.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--muted)]/15 text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="px-3 py-3">Variável</th>
                <th className="px-3 py-3">Label</th>
                <th className="px-3 py-3">Tipo de dado</th>
                <th className="w-28 px-3 py-3">Tamanho</th>
                <th className="w-36 px-3 py-3">Obrigatório</th>
                <th className="w-16 px-3 py-3 text-center">Remover</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {fields.map((field, index) => (
                <FieldRowGroup
                  key={field.key}
                  field={field}
                  index={index}
                  disabled={disabled}
                  onUpdate={(patch) => updateField(index, patch)}
                  onRemove={() => removeField(index)}
                  onUpdateSub={(subIdx, patch) =>
                    updateSubField(index, subIdx, patch)
                  }
                  onAddSub={() => addSubField(index)}
                  onRemoveSub={(subIdx) => removeSubField(index, subIdx)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FieldRowGroup({
  field,
  index,
  disabled,
  onUpdate,
  onRemove,
  onUpdateSub,
  onAddSub,
  onRemoveSub,
}: {
  field: TemplateFormField;
  index: number;
  disabled: boolean;
  onUpdate: (patch: Partial<TemplateFormField>) => void;
  onRemove: () => void;
  onUpdateSub: (subIndex: number, patch: Partial<TemplateFormField>) => void;
  onAddSub: () => void;
  onRemoveSub: (subIndex: number) => void;
}) {
  const isList = field.type === "list";

  return (
    <>
      <tr className="align-top">
        <td className="px-3 py-3">
          <code className="inline-block rounded-md bg-[var(--muted)]/15 px-2 py-1 font-mono text-xs text-[var(--foreground)]">
            {isList ? `{{#each ${field.key}}}` : `{{${field.key}}}`}
          </code>
        </td>
        <td className="min-w-[12rem] px-3 py-2">
          <input
            type="text"
            value={field.label}
            disabled={disabled}
            aria-label={`Label da variável ${field.key}`}
            onChange={(event) => onUpdate({ label: event.target.value })}
            className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
          />
        </td>
        <td className="min-w-[13rem] px-3 py-2">
          <IconSelect
            id={`field-type-${index}`}
            label={`Tipo de dado de ${field.key}`}
            value={field.type}
            disabled={disabled}
            onChange={(value) =>
              onUpdate({ type: value as TemplateFormFieldType })
            }
            options={TEMPLATE_FIELD_TYPE_OPTIONS}
            triggerClassName="rounded-lg"
          />
        </td>
        <td className="px-3 py-2">
          {isList || field.type === "boolean" || field.type === "date" ? (
            <span className="inline-flex min-h-11 items-center text-xs text-[var(--muted)]">
              —
            </span>
          ) : (
            <input
              type="number"
              min={1}
              max={2000}
              value={field.maxLength}
              disabled={disabled}
              aria-label={`Tamanho máximo de ${field.key}`}
              onChange={(event) => {
                const parsed = Number(event.target.value);
                onUpdate({
                  maxLength:
                    Number.isFinite(parsed) && parsed > 0
                      ? parsed
                      : DEFAULT_FIELD_MAX_LENGTH,
                });
              }}
              className="min-h-11 w-24 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
            />
          )}
        </td>
        <td className="px-3 py-2">
          <IconCheckbox
            checked={field.required}
            disabled={disabled}
            onChange={(checked) => onUpdate({ required: checked })}
            label="Obrigatório"
          />
        </td>
        <td className="px-3 py-2 text-center">
          <button
            type="button"
            disabled={disabled}
            aria-label={`Remover campo ${field.key}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-red-500/10 hover:text-red-600"
            onClick={onRemove}
          >
            <span className="material-icons text-[20px]" aria-hidden>
              delete_outline
            </span>
          </button>
        </td>
      </tr>

      {isList ? (
        <tr className="bg-[var(--muted)]/5">
          <td colSpan={6} className="px-4 py-4">
            <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]">
                    Colunas da lista “{field.label || field.key}”
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    No documento, cada item repete os campos abaixo (ex.: 10
                    assinantes com nome, cargo e CPF).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    Mín. itens
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={field.minItems ?? ""}
                      disabled={disabled}
                      placeholder="0"
                      onChange={(event) => {
                        const raw = event.target.value.trim();
                        onUpdate({
                          minItems: raw ? Math.max(0, Number(raw)) : undefined,
                        });
                      }}
                      className="min-h-9 w-16 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-sm text-[var(--foreground)]"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    Máx. itens
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={field.maxItems ?? ""}
                      disabled={disabled}
                      placeholder="Livre"
                      onChange={(event) => {
                        const raw = event.target.value.trim();
                        onUpdate({
                          maxItems: raw ? Math.max(1, Number(raw)) : undefined,
                        });
                      }}
                      className="min-h-9 w-20 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-sm text-[var(--foreground)]"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={disabled}
                    className="btn-outline-primary min-h-9 px-3 text-xs"
                    onClick={onAddSub}
                  >
                    + Adicionar coluna
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                    <tr>
                      <th className="px-2 py-2">Chave</th>
                      <th className="px-2 py-2">Label</th>
                      <th className="px-2 py-2">Tipo</th>
                      <th className="w-24 px-2 py-2">Tamanho</th>
                      <th className="w-32 px-2 py-2">Obrigatório</th>
                      <th className="w-12 px-2 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {(field.itemFields ?? []).map((sub, subIdx) => (
                      <tr key={`${field.key}-${subIdx}`}>
                        <td className="px-2 py-2">
                          <input
                            type="text"
                            value={sub.key}
                            disabled={disabled}
                            aria-label={`Chave da coluna ${subIdx + 1}`}
                            onChange={(event) =>
                              onUpdateSub(subIdx, {
                                key: event.target.value.replace(/\s+/g, "_"),
                              })
                            }
                            className="min-h-10 w-32 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 font-mono text-xs"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="text"
                            value={sub.label}
                            disabled={disabled}
                            aria-label={`Label da coluna ${sub.key}`}
                            onChange={(event) =>
                              onUpdateSub(subIdx, { label: event.target.value })
                            }
                            className="min-h-10 w-40 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-xs"
                          />
                        </td>
                        <td className="min-w-[11rem] px-2 py-2">
                          <IconSelect
                            id={`sub-type-${index}-${subIdx}`}
                            label={`Tipo da coluna ${sub.key}`}
                            value={sub.type}
                            disabled={disabled}
                            onChange={(value) =>
                              onUpdateSub(subIdx, {
                                type: value as TemplateFormFieldType,
                              })
                            }
                            options={TEMPLATE_SUBFIELD_TYPE_OPTIONS}
                            triggerClassName="rounded-lg"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min={1}
                            max={2000}
                            value={sub.maxLength}
                            disabled={disabled}
                            aria-label={`Tamanho da coluna ${sub.key}`}
                            onChange={(event) => {
                              const parsed = Number(event.target.value);
                              onUpdateSub(subIdx, {
                                maxLength:
                                  Number.isFinite(parsed) && parsed > 0
                                    ? parsed
                                    : DEFAULT_FIELD_MAX_LENGTH,
                              });
                            }}
                            className="min-h-10 w-20 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-xs"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <IconCheckbox
                            checked={sub.required}
                            disabled={disabled}
                            onChange={(checked) =>
                              onUpdateSub(subIdx, { required: checked })
                            }
                            label="Obrigatório"
                          />
                        </td>
                        <td className="px-2 py-2 text-center">
                          <button
                            type="button"
                            disabled={disabled}
                            aria-label={`Remover coluna ${sub.key}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-red-500/10 hover:text-red-600"
                            onClick={() => onRemoveSub(subIdx)}
                          >
                            <span
                              className="material-icons text-[18px]"
                              aria-hidden
                            >
                              close
                            </span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
