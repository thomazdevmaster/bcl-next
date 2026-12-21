"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { MusicLoader } from "@/components/MusicLoader";
import { PollBallotChoiceList } from "@/components/domain/polls/PollBallotChoiceList";
import { PollEventQuestionsTable } from "@/components/domain/polls/PollEventQuestionsTable";
import { PollEventResultsPanel } from "@/components/domain/polls/PollEventResultsPanel";
import { PollResultsBlock } from "@/components/domain/polls/PollResultsBlock";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { FormStageField } from "@/components/forms/FormStageField";
import {
  getPollEventShowcase,
  submitPollEventVotes,
} from "@/domains/polls/eventApi";
import type { PollEventShowcase } from "@/domains/polls/eventTypes";
import { getPollBallot, submitPollBallot } from "@/domains/polls/api";
import { createPollBallotSchema } from "@/domains/polls/schemas/pollBallot.schema";
import type { PollBallot, PollRecord, PollStatus } from "@/domains/polls/types";
import { getPollResults } from "@/domains/polls/api";
import { notifyPendenciesChanged } from "@/domains/pendencies/types";
import { userFacingError } from "@/lib/userMessages";

import {
  ballotAnswerEmpty,
  ballotMatchesForm,
  loadPollVoteProgress,
} from "./pollVoteProgress";

type WizardStep = "vote" | "review" | "results-table";

export function PollEventVoteWizard({ eventId }: { eventId: number }) {
  const [showcase, setShowcase] = useState<PollEventShowcase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<WizardStep>("vote");
  const [index, setIndex] = useState(0);
  const [ballot, setBallot] = useState<PollBallot | null>(null);
  const [busy, setBusy] = useState(false);
  const [resultsPoll, setResultsPoll] = useState<PollRecord | null>(null);
  const [results, setResults] = useState<Awaited<ReturnType<typeof getPollResults>> | null>(null);
  const [allResultsOpen, setAllResultsOpen] = useState(false);

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!options?.silent) setLoading(true);
      try {
        const data = await getPollEventShowcase(eventId);
        setShowcase(data);
        setError(null);
        if (data.status === "completed") {
          setStep("results-table");
        } else if (data.votesSubmitted && !data.allowVoteChange) {
          setStep("review");
        }
      } catch (caught) {
        setError(userFacingError(caught, "Não foi possível carregar a enquete."));
      } finally {
        if (!options?.silent) setLoading(false);
      }
    },
    [eventId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const publishedQuestions = useMemo(() => {
    if (!showcase) return [];
    return showcase.questions.filter((q) => q.status === "published");
  }, [showcase]);

  const currentQuestion = publishedQuestions[index] ?? null;

  const form = useForm({
    resolver: ballot ? zodResolver(createPollBallotSchema(ballot)) : undefined,
    defaultValues: { optionIds: [], textAnswer: "", otherText: "" },
  });

  const selectedIds = form.watch("optionIds") ?? [];
  const isMultiple = ballot?.selectionMode === "multiple";
  const otherOptionId = ballot?.options?.find((o) => o.optionKind === "other")?.id;
  const otherSelected =
    otherOptionId != null && selectedIds.includes(otherOptionId);

  const toggleOption = (optionId: number, checked: boolean) => {
    const current = form.getValues("optionIds") ?? [];
    if (isMultiple) {
      const next = checked
        ? [...current, optionId]
        : current.filter((id) => id !== optionId);
      form.setValue("optionIds", next, { shouldTouch: true, shouldValidate: true });
      return;
    }
    form.setValue("optionIds", checked ? [optionId] : [], {
      shouldTouch: true,
      shouldValidate: true,
    });
    if (!checked || optionId !== otherOptionId) {
      form.setValue("otherText", "", { shouldTouch: true });
    }
  };

  useEffect(() => {
    if (!currentQuestion || step !== "vote") return;
    let active = true;
    void getPollBallot(currentQuestion.id)
      .then((data) => {
        if (!active) return;
        setBallot(data);
        form.reset({
          optionIds: data.myVote?.optionIds ?? [],
          otherText: data.myVote?.otherText ?? "",
          textAnswer: data.myVote?.textAnswer ?? "",
        });
      })
      .catch((caught) => {
        if (!active) return;
        setError(userFacingError(caught, "Não foi possível abrir a pergunta."));
      });
    return () => {
      active = false;
    };
  }, [currentQuestion, step, form]);

  const [savedPollIds, setSavedPollIds] = useState<Set<number>>(new Set());
  const [progressReady, setProgressReady] = useState(false);
  const progressHydratedRef = useRef(false);

  useEffect(() => {
    progressHydratedRef.current = false;
  }, [eventId]);

  useEffect(() => {
    if (!showcase || step !== "vote" || showcase.status === "completed") {
      return;
    }
    if (showcase.votesSubmitted && !showcase.allowVoteChange) {
      return;
    }
    if (progressHydratedRef.current) {
      return;
    }
    let active = true;
    setProgressReady(false);
    void loadPollVoteProgress(publishedQuestions)
      .then(({ savedPollIds: saved, resumeIndex }) => {
        if (!active) return;
        setSavedPollIds(saved);
        setIndex(resumeIndex);
        setProgressReady(true);
        progressHydratedRef.current = true;
      })
      .catch(() => {
        if (active) {
          setProgressReady(true);
          progressHydratedRef.current = true;
        }
      });
    return () => {
      active = false;
    };
  }, [showcase, step, publishedQuestions]);

  const requiredComplete = useMemo(() => {
    return publishedQuestions
      .filter((q) => q.responseRequired !== false)
      .every((q) => savedPollIds.has(q.id));
  }, [publishedQuestions, savedPollIds]);

  const saveCurrent = async () => {
    if (!currentQuestion || !ballot) return false;
    const values = form.getValues();
    const optional = ballot.responseRequired === false;
    const empty = ballotAnswerEmpty(ballot, values);

    if (optional && empty) {
      setSavedPollIds((prev) => new Set(prev).add(currentQuestion.id));
      return true;
    }

    if (ballotMatchesForm(ballot, values)) {
      setSavedPollIds((prev) => new Set(prev).add(currentQuestion.id));
      return true;
    }

    const ok = await form.trigger();
    if (!ok) return false;
    setBusy(true);
    setError(null);
    try {
      await submitPollBallot(currentQuestion.id, values);
      setSavedPollIds((prev) => new Set(prev).add(currentQuestion.id));
      await load({ silent: true });
      return true;
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o voto."));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const goNext = async () => {
    const saved = await saveCurrent();
    if (!saved) return;
    if (index < publishedQuestions.length - 1) {
      setIndex(index + 1);
      return;
    }
    setStep("review");
  };

  const submitAll = async () => {
    setBusy(true);
    setError(null);
    try {
      await submitPollEventVotes(eventId);
      notifyPendenciesChanged();
      await load();
      setStep("results-table");
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível enviar os votos."));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <MusicLoader label="Carregando enquete…" />;
  }

  if (error && !showcase) {
    return (
      <p className="text-sm text-[var(--destructive)]" role="alert">
        {error}
      </p>
    );
  }

  if (!showcase) {
    return null;
  }

  if (step === "results-table" || showcase.status === "completed") {
    const rows = showcase.questions.filter((q) =>
      (["published", "closed", "results_revealed"] as PollStatus[]).includes(q.status),
    );
    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Enquete encerrada</h2>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-medium text-[var(--primary)]"
            onClick={() => setAllResultsOpen(true)}
          >
            Ver todos os resultados
          </button>
        </div>
        <PollEventQuestionsTable
          rows={rows}
          participantMode
          onResult={async (row) => {
            try {
              const data = await getPollResults(row.id);
              setResults(data);
              setResultsPoll(row);
            } catch (caught) {
              setError(userFacingError(caught, "Não foi possível carregar o resultado."));
            }
          }}
        />
        <EntityDialog
          open={results != null && resultsPoll != null}
          onClose={() => {
            setResults(null);
            setResultsPoll(null);
          }}
          title="Resultado da pergunta"
          description={resultsPoll?.question}
          size="lg"
          placement="mobile-full"
          confirmBeforeClose={false}
        >
          {results ? (
            <PollResultsBlock results={results} highlightMine />
          ) : null}
        </EntityDialog>
        <PollEventResultsPanel
          eventId={eventId}
          eventTitle={showcase.title}
          open={allResultsOpen}
          onClose={() => setAllResultsOpen(false)}
          highlightMine
        />
      </div>
    );
  }

  if (step === "review") {
    const submitted = Boolean(showcase.votesSubmitted);
    return (
      <div className="space-y-4 rounded-xl border border-[var(--border)] p-4">
        <h2 className="text-lg font-semibold">
          {submitted ? "Votos enviados" : "Revisar e enviar"}
        </h2>
        <p className="text-sm text-[var(--muted)]">
          {submitted
            ? showcase.allowVoteChange
              ? "Você pode alterar suas respostas e enviar de novo enquanto a enquete estiver aberta."
              : "Seus votos foram enviados. Esta enquete não permite alteração."
            : "Os votos foram salvos por pergunta. Envie quando estiver pronto; depois do envio, só será possível alterar se a enquete permitir."}
        </p>
        {error ? (
          <p className="text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
        ) : null}
        <ul className="space-y-2 text-sm">
          {publishedQuestions.map((q) => (
            <li key={q.id} className="rounded-lg border border-[var(--border)] p-3">
              {q.question}
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium"
            onClick={() => {
              progressHydratedRef.current = false;
              setStep("vote");
              setProgressReady(false);
            }}
          >
            {submitted && showcase.allowVoteChange ? "Alterar votos" : "Voltar"}
          </button>
          {submitted && !showcase.allowVoteChange ? null : (
            <button
              type="button"
              disabled={busy || !requiredComplete}
              className="min-h-11 flex-1 rounded-xl bg-[var(--primary)] px-4 font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
              onClick={() => void submitAll()}
            >
              {busy ? "Enviando…" : submitted ? "Enviar alterações" : "Enviar votos"}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!progressReady) {
    return <MusicLoader label="Preparando votação…" />;
  }

  if (!currentQuestion || !ballot) {
    return (
      <p className="text-sm text-[var(--muted)]">
        Não há perguntas abertas para votação.
      </p>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-[var(--border)] p-4">
      <p className="text-xs text-[var(--muted)]">
        Pergunta {index + 1} de {publishedQuestions.length}
      </p>
      <h2 className="text-lg font-semibold">{currentQuestion.question}</h2>
      {currentQuestion.responseRequired === false ? (
        <p className="text-sm font-medium text-[var(--muted)]">Pergunta opcional</p>
      ) : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      <FormProvider {...form}>
        <form className="space-y-4" noValidate onSubmit={(e) => e.preventDefault()}>
          {ballot.answerKind === "text" ? (
            <FormStageField name="textAnswer" label="Sua resposta" type="textarea" />
          ) : (
            <PollBallotChoiceList
              options={ballot.options ?? []}
              selectionMode={ballot.selectionMode}
              selectedIds={selectedIds}
              otherSelected={otherSelected}
              onToggle={toggleOption}
            />
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-medium"
              onClick={() => {
                if (index === 0) return;
                setIndex(index - 1);
              }}
              disabled={index === 0}
            >
              Voltar
            </button>
            <button
              type="button"
              disabled={busy}
              className="min-h-11 flex-1 rounded-xl bg-[var(--primary)] px-4 font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
              onClick={() => void goNext()}
            >
              {busy
                ? "Salvando…"
                : index === publishedQuestions.length - 1
                  ? "Finalizar"
                  : "Avançar"}
            </button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
