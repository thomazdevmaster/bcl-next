"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { MusicLoader } from "@/components/MusicLoader";
import {
  createDocumentTemplateFragment,
  getDocumentTemplateFragment,
  updateDocumentTemplateFragment,
} from "@/domains/documents/templateApi";
import {
  buildFooterSlotsPreview,
  FOOTER_PAGE_FORMAT_OPTIONS,
  FOOTER_POSITION_OPTIONS,
} from "@/domains/documents/templateVersionHelpers";
import type {
  FooterPageNumberFormat,
  FooterSlotPosition,
} from "@/domains/documents/types";
import { navigateBackOr } from "@/lib/navigateBack";
import { userFacingError } from "@/lib/userMessages";

const LIST_HREF = "/gestao/secretaria/documentos?aba=fragments";

const positionEnum = z.enum(["left", "center", "right"]);
const pageFormatEnum = z.enum([
  "pagina_of_total",
  "pag_of_total",
  "slash",
  "p_short",
  "number_only",
]);

const footerSchema = z.object({
  title: z.string().trim().min(2, "Informe o título do rodapé."),
  text: z
    .string()
    .trim()
    .max(160, "Mantenha o texto curto para caber em uma linha."),
  textPosition: positionEnum,
  showTimestamp: z.boolean(),
  timestampPosition: positionEnum,
  showPageNumber: z.boolean(),
  pageNumberPosition: positionEnum,
  pageNumberFormat: pageFormatEnum,
  active: z.boolean(),
});

type FooterFormValues = z.infer<typeof footerSchema>;

export function DocumentFooterEditor({ fragmentId }: { fragmentId?: number }) {
  const router = useRouter();
  const editing = fragmentId != null;
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FooterFormValues>({
    resolver: zodResolver(footerSchema),
    defaultValues: {
      title: "",
      text: "Banda Carmelitana Luminarense · CNPJ 20.408.324/0001-70",
      textPosition: "left",
      showTimestamp: true,
      timestampPosition: "center",
      showPageNumber: true,
      pageNumberPosition: "right",
      pageNumberFormat: "pagina_of_total",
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
        const cfg = fragment.config ?? {};
        form.reset({
          title: fragment.title,
          text: typeof cfg.text === "string" ? cfg.text : "",
          textPosition:
            cfg.textPosition === "center" || cfg.textPosition === "right"
              ? cfg.textPosition
              : "left",
          showTimestamp: Boolean(cfg.showTimestamp),
          timestampPosition:
            cfg.timestampPosition === "left" ||
            cfg.timestampPosition === "right"
              ? cfg.timestampPosition
              : "center",
          showPageNumber:
            typeof cfg.showPageNumber === "boolean" ? cfg.showPageNumber : true,
          pageNumberPosition:
            cfg.pageNumberPosition === "left" ||
            cfg.pageNumberPosition === "center"
              ? cfg.pageNumberPosition
              : "right",
          pageNumberFormat:
            cfg.pageNumberFormat === "pag_of_total" ||
            cfg.pageNumberFormat === "slash" ||
            cfg.pageNumberFormat === "p_short" ||
            cfg.pageNumberFormat === "number_only"
              ? cfg.pageNumberFormat
              : "pagina_of_total",
          active: fragment.active,
        });
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(
            userFacingError(caught, "Não foi possível carregar o rodapé."),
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

  const watched = form.watch();
  const previewSlots = buildFooterSlotsPreview({
    text: watched.text,
    textPosition: watched.textPosition,
    showTimestamp: watched.showTimestamp,
    timestampPosition: watched.timestampPosition,
    showPageNumber: watched.showPageNumber,
    pageNumberPosition: watched.pageNumberPosition,
    pageNumberFormat: watched.pageNumberFormat,
  });

  const submit = async (values: FooterFormValues) => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        kind: "footer" as const,
        title: values.title,
        html: values.text ? `<p>${values.text}</p>` : "",
        config: {
          text: values.text,
          textPosition: values.textPosition,
          showTimestamp: values.showTimestamp,
          timestampPosition: values.timestampPosition,
          showPageNumber: values.showPageNumber,
          pageNumberPosition: values.pageNumberPosition,
          pageNumberFormat: values.pageNumberFormat,
        },
        active: values.active,
      };
      if (editing && fragmentId != null) {
        await updateDocumentTemplateFragment(fragmentId, payload);
      } else {
        await createDocumentTemplateFragment(payload);
      }
      router.replace(LIST_HREF);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o rodapé."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando rodapé…" />;
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-6">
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
            {editing ? "Editar rodapé" : "Novo rodapé"}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Rodapé reutilizável em uma única linha com texto, timestamp,
            formato da página e posição (início, meio ou fim).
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
            label="Título do rodapé"
            autoComplete="off"
          />

          <div className="grid gap-3 sm:grid-cols-[1fr_11rem] sm:items-end">
            <FormStageField
              name="text"
              label="Texto do rodapé (uma linha)"
              optionalMessage="Opcional"
            />
            <IconSelect
              id="footer-text-position"
              label="Posição do texto"
              value={watched.textPosition}
              onChange={(value) =>
                form.setValue("textPosition", value as FooterSlotPosition)
              }
              options={FOOTER_POSITION_OPTIONS}
            />
          </div>

          <div className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 sm:grid-cols-[1fr_11rem] sm:items-center">
            <IconCheckbox
              checked={watched.showTimestamp}
              onChange={(checked) => form.setValue("showTimestamp", checked)}
              label="Incluir data e hora (timestamp)"
              icon="schedule"
            />
            {watched.showTimestamp ? (
              <IconSelect
                id="footer-timestamp-position"
                label="Posição do timestamp"
                value={watched.timestampPosition}
                onChange={(value) =>
                  form.setValue(
                    "timestampPosition",
                    value as FooterSlotPosition,
                  )
                }
                options={FOOTER_POSITION_OPTIONS}
              />
            ) : null}
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
            <IconCheckbox
              checked={watched.showPageNumber}
              onChange={(checked) => form.setValue("showPageNumber", checked)}
              label="Incluir numeração de página"
              icon="format_list_numbered"
            />
            {watched.showPageNumber ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <IconSelect
                  id="footer-page-format"
                  label="Formato da página"
                  value={watched.pageNumberFormat}
                  onChange={(value) =>
                    form.setValue(
                      "pageNumberFormat",
                      value as FooterPageNumberFormat,
                    )
                  }
                  options={FOOTER_PAGE_FORMAT_OPTIONS}
                />
                <IconSelect
                  id="footer-page-position"
                  label="Posição da página"
                  value={watched.pageNumberPosition}
                  onChange={(value) =>
                    form.setValue(
                      "pageNumberPosition",
                      value as FooterSlotPosition,
                    )
                  }
                  options={FOOTER_POSITION_OPTIONS}
                />
              </div>
            ) : null}
          </div>

          <IconCheckbox
            checked={watched.active}
            onChange={(checked) => form.setValue("active", checked)}
            label="Rodapé ativo"
            icon="check_circle"
          />

          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              Prévia (1 linha — Início · Meio · Fim)
            </p>
            <div className="grid grid-cols-3 items-center gap-2 overflow-hidden rounded-xl border border-dashed border-[var(--border)] bg-white px-4 py-2.5 text-xs text-neutral-600">
              <span className="truncate whitespace-nowrap text-left">
                {previewSlots.left}
              </span>
              <span className="truncate whitespace-nowrap text-center">
                {previewSlots.center}
              </span>
              <span className="truncate whitespace-nowrap text-right">
                {previewSlots.right}
              </span>
            </div>
          </div>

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
              {saving ? "Salvando…" : "Salvar rodapé"}
            </button>
          </div>
        </form>
      </FormProvider>
    </section>
  );
}
