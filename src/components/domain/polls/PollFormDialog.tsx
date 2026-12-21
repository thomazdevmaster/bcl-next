"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useFieldArray, useForm } from "react-hook-form";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { FormStageActions } from "@/components/forms/FormStageActions";
import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormStageProgress } from "@/components/forms/FormStageProgress";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import {
  createInternalAgendaPollEvent,
  listInternalAgendaItems,
} from "@/domains/internalAgenda/api";
import {
  internalAgendaLinkSelectOptions,
  parseOptionalAgendaItemId,
} from "@/domains/internalAgenda/agendaLinkOptions";
import type { InternalAgendaItemSummary } from "@/domains/internalAgenda/types";
import { updatePoll } from "@/domains/polls/api";
import { addPollEventQuestion } from "@/domains/polls/eventApi";
import {
  POLL_OTHER_DEFAULT_LABEL,
} from "@/domains/polls/pollOptionKind";
import {
  pollDraftCanAddOtherOption,
  pollDraftDefaultValues,
  pollDraftSchema,
  pollRecordToDraftForm,
  type PollDraftFormValues,
} from "@/domains/polls/schemas/pollDraft.schema";
import { PollOptionMediaField } from "@/components/domain/polls/PollOptionMediaField";
import type { PollRecord } from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

const STAGES = [
  { id: "config", title: "Configuração", shortTitle: "Config." },
  { id: "question", title: "Pergunta", shortTitle: "Pergunta" },
  { id: "options", title: "Alternativas", shortTitle: "Opções" },
] as const;

type StageId = (typeof STAGES)[number]["id"];

export function PollFormDialog({
  open,
  editing,
  eventId,
  initialTitle,
  onClose,
  onSaved,
}: {
  open: boolean;
  editing: PollRecord | null;
  /** Quando definido, novas perguntas são vinculadas ao evento. */
  eventId?: number;
  /** Título interno sugerido ao criar pergunta em um evento. */
  initialTitle?: string;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const isEdit = editing != null;
  const alreadyLinkedToEvent =
    eventId != null || (editing?.eventId != null && editing.eventId > 0);
  const showAgendaLinkSelect = !alreadyLinkedToEvent;
  const [stage, setStage] = useState<StageId>("config");
  const [maxStage, setMaxStage] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agendaItems, setAgendaItems] = useState<InternalAgendaItemSummary[]>(
    [],
  );
  const [agendaItemId, setAgendaItemId] = useState("");

  const form = useForm<PollDraftFormValues>({
    resolver: zodResolver(pollDraftSchema),
    defaultValues: pollDraftDefaultValues(),
    mode: isEdit ? "all" : "onTouched",
  });

  const agendaLinkOptions = useMemo(
    () => internalAgendaLinkSelectOptions(agendaItems),
    [agendaItems],
  );

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "options",
  });

  const answerKind = form.watch("answerKind");
  const canAddOther = pollDraftCanAddOtherOption(form.watch());
  const stagesForProgress = useMemo(
    () =>
      answerKind === "text"
        ? STAGES.filter((item) => item.id !== "options")
        : [...STAGES],
    [answerKind],
  );

  const activeStageIndex = Math.max(
    0,
    stagesForProgress.findIndex((item) => item.id === stage),
  );

  useEffect(() => {
    if (!open) return;
    setAgendaItemId("");
    if (!editing) {
      form.reset({
        ...pollDraftDefaultValues(),
        title: initialTitle?.trim() ?? "",
      });
      setStage("config");
      setMaxStage(0);
      setError(null);
      return;
    }
    form.reset(pollRecordToDraftForm(editing));
    void form.trigger();
    setStage("config");
    setError(null);
  }, [open, editing, initialTitle, form]);

  useEffect(() => {
    if (!open || !showAgendaLinkSelect) return;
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
  }, [open, showAgendaLinkSelect]);

  useEffect(() => {
    if (!open) return;
    const lastStageIndex = Math.max(0, stagesForProgress.length - 1);
    setMaxStage((prev) => (editing ? lastStageIndex : Math.min(prev, lastStageIndex)));
    if (!stagesForProgress.some((item) => item.id === stage)) {
      const fallback = stagesForProgress[lastStageIndex];
      if (fallback) setStage(fallback.id);
    }
  }, [open, editing, stage, stagesForProgress]);

  const validateStage = async (current: StageId) => {
    if (current === "config") {
      return form.trigger(["title", "secretBallot"]);
    }
    if (current === "question") {
      return form.trigger(["question", "answerKind", "selectionMode"]);
    }
    return form.trigger(["options"]);
  };

  const goNext = async () => {
    const ok = await validateStage(stage);
    if (!ok) return;
    const nextIndex = activeStageIndex + 1;
    if (nextIndex >= stagesForProgress.length) {
      await form.handleSubmit(submit)();
      return;
    }
    setMaxStage((prev) => Math.max(prev, nextIndex));
    setStage(stagesForProgress[nextIndex].id);
  };

  const resolvePollEventIdForAgenda = async (
    values: PollDraftFormValues,
  ): Promise<number | null> => {
    const agendaId = parseOptionalAgendaItemId(agendaItemId);
    if (agendaId == null) return null;
    const title =
      values.title.trim() ||
      values.question.trim().slice(0, 80) ||
      "Enquete";
    const detail = await createInternalAgendaPollEvent(agendaId, { title });
    const createdId = detail.createdPollEventId;
    if (createdId == null || createdId <= 0) {
      throw new Error("Evento de enquete não retornou identificador.");
    }
    return createdId;
  };

  const submit = async (values: PollDraftFormValues) => {
    setSaving(true);
    setError(null);
    try {
      if (isEdit && editing) {
        const linkedEventId =
          editing.eventId == null
            ? await resolvePollEventIdForAgenda(values)
            : null;
        await updatePoll(
          editing.id,
          values,
          linkedEventId != null ? { eventId: linkedEventId } : undefined,
        );
      } else if (eventId != null) {
        await addPollEventQuestion(eventId, values);
      } else {
        const linkedEventId = await resolvePollEventIdForAgenda(values);
        if (linkedEventId == null) {
          throw new Error("Selecione ou crie uma enquete antes de adicionar a pergunta.");
        }
        await addPollEventQuestion(linkedEventId, values);
      }
      await onSaved();
      onClose();
    } catch (caught) {
      setError(
        userFacingError(
          caught,
          isEdit
            ? "Não foi possível salvar a enquete."
            : "Não foi possível criar a enquete.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  const optionLetter = (index: number) =>
    index < 26 ? String.fromCharCode(65 + index) : String(index + 1);

  return (
    <EntityDialog
      open={open}
      onClose={onClose}
      title={
        isEdit ? "Editar pergunta" : eventId != null ? "Nova pergunta" : "Nova enquete"
      }
      description="Configure a pergunta e as alternativas antes de publicar."
      size="lg"
      placement="mobile-full"
      confirmBeforeClose
    >
      {error ? (
        <p className="mb-4 text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      <FormProvider {...form}>
        <form
          noValidate
          className="flex min-h-0 flex-col gap-4 px-4 pb-6 pt-2 sm:px-6"
          onSubmit={(event) => {
            event.preventDefault();
            void goNext();
          }}
        >
          <FormStageProgress
            stages={stagesForProgress}
            active={activeStageIndex}
            maxReachable={maxStage}
            onSelect={(index) => {
              const target = stagesForProgress[index];
              if (target && index <= maxStage) setStage(target.id);
            }}
          />

          {stage === "config" ? (
            <FormStageBlock title="Privacidade do voto" surface="plain">
              <IconCheckbox
                name="secretBallot"
                label="Votação secreta (só totais nos resultados)"
                icon="visibility_off"
                checked={form.watch("secretBallot")}
                onChange={(value) =>
                  form.setValue("secretBallot", value, { shouldTouch: true })
                }
              />
              <IconCheckbox
                name="responseRequired"
                label="Resposta obrigatória para quem recebe a pergunta"
                icon="priority_high"
                checked={form.watch("responseRequired")}
                onChange={(value) =>
                  form.setValue("responseRequired", value, { shouldTouch: true })
                }
              />
              <p className="text-sm text-[var(--muted)]">
                Desmarcado: o participante pode pular sem responder (não gera
                pendência). Em eventos obrigatórios, perguntas opcionais ainda
                podem ser ignoradas.
              </p>
              <p className="text-sm text-[var(--muted)]">
                Desmarcado: após revelar os resultados, cada voto fica associado
                ao nome de quem respondeu.
              </p>
              <FormStageField<PollDraftFormValues>
                name="title"
                label="Título interno"
                type="text"
                optionalMessage="Opcional. Aparece na gestão e na notificação se não houver outro título."
              />
              {showAgendaLinkSelect ? (
                <div className="flex flex-col gap-1.5">
                  <IconSelect
                    id="poll-agenda-link"
                    label="Evento da agenda"
                    value={agendaItemId}
                    onChange={setAgendaItemId}
                    options={agendaLinkOptions}
                    expandMenuToContent
                    wrapOptionLabels
                  />
                  <p className="text-sm text-[var(--muted)]">
                    Opcional. Vincula a enquete a um item da agenda interna.
                  </p>
                </div>
              ) : null}
            </FormStageBlock>
          ) : null}

          {stage === "question" ? (
            <FormStageBlock title="Pergunta" surface="plain">
              <FormStageField<PollDraftFormValues>
                name="question"
                label="Texto da pergunta"
                type="textarea"
              />
              <IconSelect
                id="poll-answer-kind"
                label="Tipo de resposta"
                value={answerKind}
                onChange={(value) => {
                  const kind = value === "text" ? "text" : "choice";
                  form.setValue("answerKind", kind, { shouldTouch: true });
                  if (kind === "text") {
                    form.setValue("options", [], {
                      shouldTouch: true,
                      shouldValidate: true,
                    });
                  } else if (fields.length < 2) {
                    form.setValue(
                      "options",
                      [
                        { label: "", imageUrl: "", audioUrl: "" },
                        { label: "", imageUrl: "", audioUrl: "" },
                      ],
                      { shouldTouch: true },
                    );
                  }
                }}
                options={[
                  { value: "choice", label: "Múltipla escolha", icon: "checklist" },
                  { value: "text", label: "Resposta em texto", icon: "notes" },
                ]}
              />
              {answerKind === "choice" ? (
                <IconSelect
                  id="poll-selection-mode"
                  label="Quantidade de respostas"
                  value={form.watch("selectionMode") ?? "single"}
                  onChange={(value) =>
                    form.setValue(
                      "selectionMode",
                      value === "multiple" ? "multiple" : "single",
                      { shouldTouch: true },
                    )
                  }
                  options={[
                    { value: "single", label: "Uma alternativa", icon: "radio_button_checked" },
                    {
                      value: "multiple",
                      label: "Várias alternativas",
                      icon: "check_box",
                    },
                  ]}
                />
              ) : null}
            </FormStageBlock>
          ) : null}

          {stage === "options" && answerKind === "choice" ? (
            <FormStageBlock title="Alternativas" surface="plain">
              <ul className="flex flex-col gap-3">
                {fields.map((field, index) => {
                  const optionKind =
                    form.watch(`options.${index}.optionKind`) ?? "standard";
                  const isOther = optionKind === "other";
                  return (
                    <li
                      key={field.id}
                      className="flex flex-col gap-3 rounded-xl border border-[var(--border)] p-3"
                    >
                      <div className="flex items-start gap-2">
                        <span className="mt-3 min-w-6 text-sm font-semibold text-[var(--muted)]">
                          {optionLetter(index)})
                        </span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <FormStageField<PollDraftFormValues>
                            name={`options.${index}.label`}
                            label={
                              isOther
                                ? `Alternativa ${optionLetter(index)} (Outra)`
                                : `Alternativa ${optionLetter(index)}`
                            }
                            type="text"
                            infoMessage={
                              isOther
                                ? "O participante verá um campo para descrever a escolha."
                                : undefined
                            }
                          />
                          {isOther ? (
                            <p className="text-xs text-[var(--muted)]">
                              Tipo: opção «Outra» com texto livre.
                            </p>
                          ) : null}
                        </div>
                        {fields.length > 2 ? (
                          <button
                            type="button"
                            className="mt-2 min-h-11 rounded-lg px-3 text-sm text-[var(--destructive)]"
                            onClick={() => remove(index)}
                          >
                            Remover
                          </button>
                        ) : null}
                      </div>
                      <PollOptionMediaField<PollDraftFormValues>
                        imageUrlName={`options.${index}.imageUrl`}
                        audioUrlName={`options.${index}.audioUrl`}
                      />
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  className="min-h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-medium"
                  onClick={() =>
                    append({
                      label: "",
                      imageUrl: "",
                      audioUrl: "",
                      optionKind: "standard",
                    })
                  }
                >
                  Adicionar alternativa
                </button>
                {canAddOther ? (
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-medium"
                    onClick={() =>
                      append({
                        label: POLL_OTHER_DEFAULT_LABEL,
                        imageUrl: "",
                        audioUrl: "",
                        optionKind: "other",
                      })
                    }
                  >
                    Adicionar opção «Outra»
                  </button>
                ) : null}
              </div>
            </FormStageBlock>
          ) : null}

          <FormStageActions
            active={activeStageIndex}
            total={stagesForProgress.length}
            busy={saving}
            onBack={() => {
              const prev = stagesForProgress[activeStageIndex - 1];
              if (prev) setStage(prev.id);
            }}
            onNext={() => void goNext()}
            onSubmit={() => void goNext()}
            continueLabel="Continuar"
            submitLabel={
              isEdit ? "Salvar" : eventId != null ? "Criar pergunta" : "Criar enquete"
            }
            pendingLabel="Salvando…"
          />
        </form>
      </FormProvider>
    </EntityDialog>
  );
}