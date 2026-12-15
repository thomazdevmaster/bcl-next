"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { MusicLoader } from "@/components/MusicLoader";
import {
  createDocumentTemplateFragment,
  getDocumentTemplateFragment,
  updateDocumentTemplateFragment,
} from "@/domains/documents/templateApi";
import { navigateBackOr } from "@/lib/navigateBack";
import { userFacingError } from "@/lib/userMessages";

import { DocumentTipTapEditor } from "./DocumentTipTapEditor";

const LIST_HREF = "/gestao/secretaria/documentos?aba=fragments";

const headerSchema = z.object({
  title: z.string().trim().min(2, "Informe o título do cabeçalho."),
  html: z.string().min(1, "Monte o conteúdo do cabeçalho."),
  active: z.boolean(),
});

type HeaderFormValues = z.infer<typeof headerSchema>;

export function DocumentHeaderEditor({ fragmentId }: { fragmentId?: number }) {
  const router = useRouter();
  const editing = fragmentId != null;
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<HeaderFormValues>({
    resolver: zodResolver(headerSchema),
    defaultValues: {
      title: "",
      html: "<p><strong>Banda Carmelitana Luminarense</strong></p>",
      active: true,
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (!editing || fragmentId == null) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    void getDocumentTemplateFragment(fragmentId)
      .then((fragment) => {
        if (cancelled) return;
        form.reset({
          title: fragment.title,
          html: fragment.html || "<p></p>",
          active: fragment.active,
        });
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(
            userFacingError(caught, "Não foi possível carregar o cabeçalho."),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editing, fragmentId, form]);

  const submit = async (values: HeaderFormValues) => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        kind: "header" as const,
        title: values.title,
        html: values.html,
        config: { maxHeightCm: 3 },
        active: values.active,
      };
      if (editing && fragmentId != null) {
        await updateDocumentTemplateFragment(fragmentId, payload);
      } else {
        await createDocumentTemplateFragment(payload);
      }
      router.replace(LIST_HREF);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o cabeçalho."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando cabeçalho…" />;
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <header className="space-y-3">
        <button
          type="button"
          onClick={() => navigateBackOr(router, LIST_HREF)}
          className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--primary)] underline-offset-2 hover:underline"
        >
          ← Voltar para cabeçalhos e rodapés
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--foreground)]">
            {editing ? "Editar cabeçalho" : "Novo cabeçalho"}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Crie cabeçalhos reutilizáveis com o mesmo editor do documento,
            limitados à altura máxima de 3 cm.
          </p>
        </div>
      </header>

      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}

      <FormProvider {...form}>
        <form
          className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-6"
          onSubmit={form.handleSubmit(submit)}
          noValidate
        >
          <FormStageField
            name="title"
            label="Título do cabeçalho"
            autoComplete="off"
          />
          <IconCheckbox
            checked={form.watch("active")}
            onChange={(checked) => form.setValue("active", checked)}
            label="Cabeçalho ativo"
            icon="check_circle"
          />
          <DocumentTipTapEditor
            mode="header"
            value={form.watch("html")}
            disabled={saving}
            onChange={(html) =>
              form.setValue("html", html, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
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
              {saving ? "Salvando…" : "Salvar cabeçalho"}
            </button>
          </div>
        </form>
      </FormProvider>
    </section>
  );
}
