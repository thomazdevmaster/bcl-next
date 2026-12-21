"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { createPollEvent } from "@/domains/polls/eventApi";
import { listInternalAgendaItems } from "@/domains/internalAgenda/api";
import {
  pollEventMetaDefaultValues,
  pollEventMetaSchema,
  type PollEventMetaFormValues,
} from "@/domains/polls/schemas/pollEventMeta.schema";
import { userFacingError } from "@/lib/userMessages";

export default function NovaEnquetePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [agendaLink, setAgendaLink] = useState("");
  const [agendaItems, setAgendaItems] = useState<
    Awaited<ReturnType<typeof listInternalAgendaItems>>
  >([]);

  const form = useForm<PollEventMetaFormValues>({
    resolver: zodResolver(pollEventMetaSchema),
    defaultValues: pollEventMetaDefaultValues,
  });

  useEffect(() => {
    void listInternalAgendaItems()
      .then(setAgendaItems)
      .catch(() => setAgendaItems([]));
  }, []);

  const agendaOptions = useMemo(
    () =>
      agendaItems.map((item) => ({
        value: String(item.id),
        label: item.title?.trim() || `Item #${item.id}`,
        icon: "event" as const,
      })),
    [agendaItems],
  );

  const submit = form.handleSubmit(async (values) => {
    setSaving(true);
    setError(null);
    try {
      const agendaId =
        agendaLink.trim() === ""
          ? null
          : Number(agendaLink);
      const created = await createPollEvent({
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        responseRequired: values.responseRequired,
        allowVoteChange: values.allowVoteChange,
        internalAgendaItemId:
          agendaId != null && Number.isFinite(agendaId) ? agendaId : null,
      });
      router.replace(`/gestao/secretaria/enquetes/eventos/${created.id}`);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível criar a enquete."));
      setSaving(false);
    }
  });

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4 pb-10 sm:p-6">
      <Link
        href="/gestao/secretaria/enquetes"
        className="text-sm text-[var(--primary)] underline-offset-2 hover:underline"
      >
        ← Enquetes
      </Link>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Nova enquete</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Defina os dados da enquete. Em seguida você poderá adicionar perguntas,
          audiência e publicar.
        </p>
      </header>
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      <FormProvider {...form}>
        <form className="space-y-4 rounded-xl border border-[var(--border)] p-4" onSubmit={(e) => void submit(e)}>
          <FormStageField name="title" label="Título" type="text" />
          <FormStageField name="description" label="Descrição" type="textarea" />
          <div>
            <IconSelect
              id="poll-agenda-link"
              label="Vincular a evento da agenda (opcional)"
              value={agendaLink}
              onChange={setAgendaLink}
              options={[
                { value: "", label: "Selecione…", icon: "event" },
                ...agendaOptions,
              ]}
            />
          </div>
          <IconCheckbox
            name="nova-response-required"
            label="Participação obrigatória"
            icon="how_to_vote"
            checked={form.watch("responseRequired")}
            onChange={(value) =>
              form.setValue("responseRequired", value, { shouldTouch: true })
            }
          />
          <IconCheckbox
            name="nova-allow-vote-change"
            label="Permitir alterar voto após envio"
            icon="sync"
            checked={form.watch("allowVoteChange")}
            onChange={(value) =>
              form.setValue("allowVoteChange", value, { shouldTouch: true })
            }
          />
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 w-full rounded-xl bg-[var(--primary)] px-4 font-semibold text-[var(--primary-foreground)] disabled:opacity-60 sm:w-auto"
          >
            {saving ? "Criando…" : "Continuar"}
          </button>
        </form>
      </FormProvider>
    </main>
  );
}