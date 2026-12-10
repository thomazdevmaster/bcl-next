"use client";

import { useRouter } from "next/navigation";
import { useController, useFormContext } from "react-hook-form";

import { FormStageAssetField } from "@/components/forms/FormStageAssetField";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormStagePresenceField } from "@/components/forms/FormStagePresenceField";
import { FormStageVisibilityField } from "@/components/forms/FormStageVisibilityField";
import { IconSelect } from "@/components/shared/IconSelect";
import type { InternalAgendaItemFormValues } from "@/domains/internalAgenda/schemas/item.schema";
import { FormFieldStatusMessage } from "@/components/forms/validations/FormFieldStatusMessage";

type CategoryOption = {
  value: string;
  label: string;
  icon: string;
  presenceRequired: boolean;
};

type Props = {
  canUpdate: boolean;
  saving: boolean;
  categoryOptions: CategoryOption[];
  onCancel: () => void;
  onSaveDraftClose: () => Promise<void>;
  onAdvance: () => Promise<void>;
  /** Modo visualização: rodapé fica no workspace (Fechar). */
  hideReturnToList?: boolean;
};

export function InternalAgendaDadosTab({
  canUpdate,
  saving,
  categoryOptions,
  onCancel,
  onSaveDraftClose,
  onAdvance,
  hideReturnToList = false,
}: Props) {
  const router = useRouter();
  const { control, setValue } = useFormContext<InternalAgendaItemFormValues>();
  const categoryField = useController({
    control,
    name: "categoryId",
  });
  const readOnly = !canUpdate;

  return (
    <div className="space-y-5">
      <FormStageField
        name="title"
        label="Título"
        required
        readOnly={readOnly}
        disabled={readOnly}
      />
      <FormStageField
        name="description"
        label="Descrição"
        type="textarea"
        required={false}
        optionalMessage="Opcional."
        readOnly={readOnly}
        disabled={readOnly}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-1 lg:col-span-1">
          <IconSelect
            label="Tipo de evento"
            value={categoryField.field.value}
            onChange={(value) => {
              categoryField.field.onChange(value);
              categoryField.field.onBlur();
              const category = categoryOptions.find((row) => row.value === value);
              if (category) {
                setValue("presenceRequired", category.presenceRequired, {
                  shouldValidate: true,
                });
              }
            }}
            options={categoryOptions}
            emptyLabel="Selecione…"
            required
            disabled={readOnly}
            invalid={Boolean(categoryField.fieldState.error)}
            describedBy={
              categoryField.fieldState.error
                ? "internal-agenda-category-error"
                : undefined
            }
          />
          {categoryField.fieldState.error ? (
            <FormFieldStatusMessage
              id="internal-agenda-category-error"
              state="invalid"
              message={categoryField.fieldState.error.message}
            />
          ) : null}
        </div>
        <FormStageVisibilityField<InternalAgendaItemFormValues>
          name="visibility"
          disabled={readOnly}
          infoMessage="Pública aparece na agenda do site após publicação."
        />
        <FormStagePresenceField<InternalAgendaItemFormValues>
          name="presenceRequired"
          disabled={readOnly}
          infoMessage="Padrão do tipo de evento; pode ser ajustado para este item."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormStageField
          name="startsAt"
          label="Início"
          type="datetime-local"
          calendarVariant="date-time"
          required
          readOnly={readOnly}
          disabled={readOnly}
        />
        <FormStageField
          name="endsAt"
          label="Fim"
          type="datetime-local"
          calendarVariant="date-time"
          required={false}
          optionalMessage="Opcional."
          readOnly={readOnly}
          disabled={readOnly}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormStageField
          name="venue"
          label="Local"
          required={false}
          optionalMessage="Opcional."
          readOnly={readOnly}
          disabled={readOnly}
        />
        <FormStageField
          name="videoUrl"
          label="Link de videoconferência"
          required={false}
          optionalMessage="Opcional."
          readOnly={readOnly}
          disabled={readOnly}
        />
      </div>

      <FormStageAssetField
        name="coverUrl"
        label="Capa"
        accept="image/*"
        layout="fileFirst"
        placeholder="URL da imagem de capa"
        optionalMessage="Opcional."
        className="sm:col-span-2"
        disabled={readOnly}
      />

      {canUpdate ? (
        <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--accent)] disabled:opacity-60"
            disabled={saving}
            onClick={() => {
              onCancel();
              router.push("/gestao/secretaria/agenda-interna");
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-outline-primary inline-flex min-h-11 items-center justify-center px-4 text-sm font-semibold disabled:opacity-60"
            disabled={saving}
            onClick={() => void onSaveDraftClose()}
          >
            {saving ? "Salvando…" : "Salvar rascunho e fechar"}
          </button>
          <button
            type="button"
            className="btn-primary inline-flex min-h-11 items-center justify-center px-5 text-sm font-semibold disabled:opacity-60"
            disabled={saving}
            onClick={() => void onAdvance()}
          >
            {saving ? "Salvando…" : "Avançar"}
          </button>
        </div>
      ) : hideReturnToList ? null : (
        <div className="flex justify-end border-t border-[var(--border)] pt-5">
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--accent)]"
            onClick={() => router.push("/gestao/secretaria/agenda-interna")}
          >
            Voltar à lista
          </button>
        </div>
      )}
    </div>
  );
}