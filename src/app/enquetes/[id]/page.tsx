"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { MusicLoader } from "@/components/MusicLoader";
import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { useAuth } from "@/contexts/AuthContext";
import {
  getPollBallot,
  getPollResults,
  submitPollBallot,
} from "@/domains/polls/api";
import type { PollBallot, PollResults } from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

const ballotSchema = z
  .object({
    optionIds: z.array(z.number()),
    textAnswer: z.string(),
  })
  .superRefine((values, ctx) => {
    // Validated per answerKind in submit handler.
    if (values.optionIds.length === 0 && !values.textAnswer.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Preencha sua resposta.",
        path: ["textAnswer"],
      });
    }
  });

export default function EnqueteVotePage() {
  const params = useParams();
  const pollId = Number(params.id);
  const { isHydrated, isLoggedIn } = useAuth();
  const [ballot, setBallot] = useState<PollBallot | null>(null);
  const [results, setResults] = useState<PollResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isChoice = ballot?.answerKind === "choice";
  const isMultiple = ballot?.selectionMode === "multiple";

  const form = useForm<{ optionIds: number[]; textAnswer: string }>({
    resolver: zodResolver(ballotSchema),
    defaultValues: { optionIds: [], textAnswer: "" },
    mode: "onTouched",
  });

  useEffect(() => {
    if (!isHydrated || !isLoggedIn || !Number.isFinite(pollId)) {
      setLoading(false);
      if (!isLoggedIn) setError("Faça login para votar.");
      return;
    }
    let active = true;
    setLoading(true);
    void getPollBallot(pollId)
      .then(async (data) => {
        if (!active) return;
        setBallot(data);
        if (data.resultsRevealed) {
          const resultData = await getPollResults(pollId);
          if (active) setResults(resultData);
        }
        if (data.myVote?.optionIds) {
          form.reset({
            optionIds: data.myVote.optionIds,
            textAnswer: data.myVote.textAnswer ?? "",
          });
        } else if (data.myVote?.textAnswer) {
          form.reset({ optionIds: [], textAnswer: data.myVote.textAnswer });
        }
        setError(null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(userFacingError(caught, "Não foi possível abrir a enquete."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isHydrated, isLoggedIn, pollId, form]);

  const toggleOption = (optionId: number, checked: boolean) => {
    const current = form.getValues("optionIds");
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
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (isChoice && values.optionIds.length === 0) {
      form.setError("optionIds", {
        message: "Selecione ao menos uma alternativa.",
      });
      return;
    }
    if (!isChoice && !values.textAnswer.trim()) {
      form.setError("textAnswer", { message: "Informe sua resposta." });
      return;
    }
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await submitPollBallot(
        pollId,
        isChoice
          ? { optionIds: values.optionIds }
          : { textAnswer: values.textAnswer.trim() },
      );
      setBallot(updated);
      setSuccess("Voto registrado.");
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível enviar o voto."));
    } finally {
      setSubmitting(false);
    }
  });

  if (loading) {
    return (
      <main className="mx-auto max-w-2xl p-4 sm:p-6">
        <MusicLoader label="Carregando enquete…" />
      </main>
    );
  }

  if (error && !ballot) {
    return (
      <main className="mx-auto max-w-2xl p-4 sm:p-6">
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      </main>
    );
  }

  if (!ballot) return null;

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4 pb-10 sm:p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">
          {ballot.title?.trim() || "Enquete"}
        </h1>
        <p className="text-[var(--foreground)]">{ballot.question}</p>
      </header>

      <div
        className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm"
        role="status"
      >
        {ballot.secretBallot
          ? "Esta enquete é secreta: após a revelação, só as quantidades (ou textos sem nome) serão exibidas."
          : "Voto público: após a revelação dos resultados, seu nome poderá aparecer junto à opção escolhida."}
      </div>

      {ballot.resultsRevealed && results ? (
        <PollResultsView results={results} />
      ) : ballot.canVote ? (
        <FormProvider {...form}>
          <form className="space-y-4" noValidate onSubmit={(e) => void onSubmit(e)}>
            {isChoice && ballot.options ? (
              <ul className="space-y-3">
                {ballot.options.map((option) => {
                  const selected = form.watch("optionIds").includes(option.id);
                  return (
                    <li key={option.id}>
                      <IconCheckbox
                        name={`option-${option.id}`}
                        label={`${option.letter}) ${option.label}`}
                        icon={isMultiple ? "check_box" : "radio_button_checked"}
                        checked={selected}
                        onChange={(value) => toggleOption(option.id, value)}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <FormStageField
                name="textAnswer"
                label="Sua resposta"
                type="textarea"
              />
            )}
            {error ? (
              <p className="text-sm text-[var(--destructive)]" role="alert">
                {error}
              </p>
            ) : null}
            {success ? (
              <p className="text-sm text-[var(--muted)]" role="status">
                {success}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 w-full rounded-xl bg-[var(--primary)] font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
            >
              {submitting ? "Enviando…" : "Enviar voto"}
            </button>
          </form>
        </FormProvider>
      ) : (
        <p className="text-sm text-[var(--muted)]" role="status">
          {ballot.myVote
            ? "Seu voto já foi registrado. Aguarde a revelação dos resultados."
            : "Esta enquete não está aberta para votação."}
        </p>
      )}
    </main>
  );
}

function PollResultsView({ results }: { results: PollResults }) {
  return (
    <section className="space-y-4" aria-labelledby="poll-results-heading">
      <h2 id="poll-results-heading" className="text-lg font-semibold">
        Resultados
      </h2>
      <p className="text-sm text-[var(--muted)]">
        {results.respondedCount} de {results.recipientCount} participantes
        responderam.
      </p>
      {results.choices?.map((choice) => (
        <div
          key={choice.optionId}
          className="rounded-xl border border-[var(--border)] p-4"
        >
          <p className="font-medium">
            {choice.letter}) {choice.label}
          </p>
          <p className="text-sm text-[var(--muted)]">
            {choice.count} voto{choice.count === 1 ? "" : "s"}
          </p>
          {choice.voters && choice.voters.length > 0 ? (
            <ul className="mt-2 text-sm">
              {choice.voters.map((voter) => (
                <li key={voter.userId}>{voter.displayName}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
      {results.textResponses?.map((entry, index) => (
        <div
          key={`text-${index}`}
          className="rounded-xl border border-[var(--border)] p-4 text-sm"
        >
          {entry.displayName ? (
            <p className="font-medium">{entry.displayName}</p>
          ) : null}
          <p className="mt-1 whitespace-pre-wrap">{entry.text}</p>
        </div>
      ))}
    </section>
  );
}