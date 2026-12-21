"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { PollBallotChoiceList } from "@/components/domain/polls/PollBallotChoiceList";
import { PollResultsBlock } from "@/components/domain/polls/PollResultsBlock";
import { usePolling } from "@/hooks/usePolling";
import { FormProvider, useForm } from "react-hook-form";

import { MusicLoader } from "@/components/MusicLoader";
import { FormStageField } from "@/components/forms/FormStageField";
import { useAuth } from "@/contexts/AuthContext";
import {
  getPoll,
  getPollBallot,
  getPollResults,
  submitPollBallot,
} from "@/domains/polls/api";
import { createPollBallotSchema } from "@/domains/polls/schemas/pollBallot.schema";
import type { PollBallot, PollResults } from "@/domains/polls/types";
import { notifyPendenciesChanged } from "@/domains/pendencies/types";
import { userFacingError } from "@/lib/userMessages";

type BallotFormValues = {
  optionIds: number[];
  textAnswer: string;
  otherText: string;
};

export default function EnqueteVotePage() {
  const params = useParams();
  const router = useRouter();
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
  const responseRequired = ballot?.responseRequired !== false;

  const ballotSchema = useMemo(() => createPollBallotSchema(ballot), [ballot]);

  const form = useForm<BallotFormValues>({
    resolver: zodResolver(ballotSchema),
    defaultValues: { optionIds: [], textAnswer: "", otherText: "" },
    mode: "onTouched",
  });

  const refresh = useCallback(async () => {
    if (!isLoggedIn || !Number.isFinite(pollId)) return;
    try {
      const meta = await getPoll(pollId);
      if (meta.eventId != null) {
        router.replace(`/enquetes/eventos/${meta.eventId}`);
        return;
      }
      const data = await getPollBallot(pollId);
      setBallot(data);
      if (data.resultsRevealed) {
        const resultData = await getPollResults(pollId);
        setResults(resultData);
      }
      if (data.myVote?.optionIds) {
        form.reset({
          optionIds: data.myVote.optionIds,
          textAnswer: data.myVote.textAnswer ?? "",
          otherText: data.myVote.otherText ?? data.myVote.textAnswer ?? "",
        });
      } else if (data.myVote?.textAnswer) {
        form.reset({
          optionIds: [],
          textAnswer: data.myVote.textAnswer,
          otherText: "",
        });
      }
      setError(null);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível abrir a enquete."));
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, pollId, form]);

  useEffect(() => {
    if (!isHydrated || !isLoggedIn || !Number.isFinite(pollId)) {
      setLoading(false);
      if (!isLoggedIn) setError("Faça login para votar.");
      return;
    }
    setLoading(true);
    void refresh();
  }, [isHydrated, isLoggedIn, pollId, refresh]);

  const pollEnabled =
    ballot != null &&
    (ballot.status === "published" || ballot.resultsRevealed);

  usePolling(() => void refresh(), { enabled: pollEnabled && isLoggedIn });

  const selectedIds = form.watch("optionIds");
  const otherOptionId = ballot?.options?.find((o) => o.optionKind === "other")?.id;
  const otherSelected =
    otherOptionId != null && selectedIds.includes(otherOptionId);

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
    if (!checked || optionId !== otherOptionId) {
      form.setValue("otherText", "", { shouldTouch: true });
    }
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await submitPollBallot(
        pollId,
        isChoice
          ? {
              optionIds: values.optionIds,
              otherText: values.otherText.trim() || undefined,
            }
          : { textAnswer: values.textAnswer.trim() },
      );
      setBallot(updated);
      setSuccess("Voto registrado.");
      notifyPendenciesChanged();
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
        {!responseRequired ? (
          <p className="text-sm font-medium text-[var(--muted)]">
            Pergunta opcional — você pode pular sem responder.
          </p>
        ) : null}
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
        <PollResultsBlock results={results} />
      ) : ballot.canVote ? (
        <FormProvider {...form}>
          <form className="space-y-4" noValidate onSubmit={(e) => void onSubmit(e)}>
            {isChoice && ballot.options ? (
              <PollBallotChoiceList
                options={ballot.options}
                selectionMode={ballot.selectionMode}
                selectedIds={selectedIds}
                otherSelected={otherSelected}
                onToggle={toggleOption}
              />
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
            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-11 w-full rounded-xl bg-[var(--primary)] font-semibold text-[var(--primary-foreground)] disabled:opacity-60"
              >
                {submitting ? "Enviando…" : "Enviar voto"}
              </button>
              {!responseRequired ? (
                <Link
                  href="/minhas-enquetes"
                  className="min-h-11 flex items-center justify-center rounded-xl border border-[var(--border)] text-sm font-medium"
                >
                  Pular pergunta
                </Link>
              ) : null}
            </div>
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