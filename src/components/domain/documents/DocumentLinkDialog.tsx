"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { FormStageField } from "@/components/forms/FormStageField";
import { DestructiveAlert } from "@/components/shared/DestructiveAlert";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  documentLinkSchema,
  type DocumentLinkFormInput,
  type DocumentLinkFormValues,
} from "@/domains/documents/schemas/documentLink.schema";

type DocumentLinkDialogProps = {
  open: boolean;
  editing: boolean;
  defaultText: string;
  defaultHref: string;
  onClose: () => void;
  onSubmit: (values: DocumentLinkFormValues) => void;
  onRemove?: () => void;
};

const emptyValues: DocumentLinkFormValues = {
  text: "",
  href: "",
};

export function DocumentLinkDialog({
  open,
  editing,
  defaultText,
  defaultHref,
  onClose,
  onSubmit,
  onRemove,
}: DocumentLinkDialogProps) {
  const form = useForm<DocumentLinkFormInput, unknown, DocumentLinkFormValues>({
    resolver: zodResolver(documentLinkSchema),
    defaultValues: emptyValues,
    mode: "onTouched",
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      text: defaultText,
      href: defaultHref,
    });
    if (editing) {
      void form.trigger();
    }
  }, [open, editing, defaultText, defaultHref, form]);

  return (
    <EntityDialog
      open={open}
      size="sm"
      title={editing ? "Editar link" : "Inserir link"}
      description="O documento mostra só o texto visível. O endereço fica no link, como em [clique aqui](google.com)."
      onClose={onClose}
    >
      <FormProvider {...form}>
        <form
          className="space-y-4 px-4 pb-6 pt-2 sm:px-6"
          noValidate
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FormStageField
            name="text"
            label="Texto visível"
            placeholder="clique aqui"
            autoComplete="off"
            validatedOnOpen={editing}
            infoMessage="Este é o texto que aparece no documento."
          />
          <FormStageField
            name="href"
            label="Endereço"
            placeholder="google.com"
            autoComplete="off"
            inputMode="url"
            validatedOnOpen={editing}
            infoMessage="Pode ser google.com, https://…, /privacidade ou um e-mail. O endereço não é exibido e o link abre em nova guia."
          />
          {form.formState.errors.root ? (
            <DestructiveAlert>{form.formState.errors.root.message}</DestructiveAlert>
          ) : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {editing && onRemove ? (
              <button
                type="button"
                className="min-h-11 rounded-xl border border-[color-mix(in_srgb,var(--destructive)_40%,var(--border))] px-4 text-sm font-medium text-[var(--destructive)] sm:mr-auto"
                onClick={onRemove}
              >
                Remover link
              </button>
            ) : null}
            <button
              type="button"
              className="btn-secondary min-h-11 px-4"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary min-h-11 px-4">
              {editing ? "Salvar link" : "Inserir link"}
            </button>
          </div>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}
