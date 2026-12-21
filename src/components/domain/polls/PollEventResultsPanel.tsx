"use client";

import { useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { PollResultsBlock } from "@/components/domain/polls/PollResultsBlock";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconSelect } from "@/components/shared/IconSelect";
import { getPollEventShowcase } from "@/domains/polls/eventApi";
import type { PollEventShowcase } from "@/domains/polls/eventTypes";
import { POLL_STATUS_LABEL } from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

const ALL_QUESTIONS = "all";

export function PollEventResultsPanel({
  eventId,
  eventTitle,
  open,
  onClose,
  highlightMine = false,
}: {
  eventId: number | null;
  eventTitle: string;
  open: boolean;
  onClose: () => void;
  highlightMine?: boolean;
}) {
  const [showcase, setShowcase] = useState<PollEventShowcase | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState(ALL_QUESTIONS);

  useEffect(() => {
    if (!open || eventId == null) {
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    setShowcase(null);
    setSelectedQuestion(ALL_QUESTIONS);
    void getPollEventShowcase(eventId)
      .then((data) => {
        if (!active) return;
        setShowcase(data);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível carregar os resultados."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, eventId]);

  const questions = showcase?.pollResults ?? [];
  const withResults = questions.filter((item) => item.results);

  const questionOptions = useMemo(
    () => [
      { value: ALL_QUESTIONS, label: "Todas as perguntas", icon: "view_list" as const },
      ...questions.map((item, index) => ({
        value: String(item.pollId),
        label: `Pergunta ${index + 1}`,
        icon: "help_outline" as const,
      })),
    ],
    [questions],
  );

  const visibleQuestions = useMemo(() => {
    if (selectedQuestion === ALL_QUESTIONS) return questions;
    return questions.filter((item) => String(item.pollId) === selectedQuestion);
  }, [questions, selectedQuestion]);

  return (
    <EntityDialog
      open={open}
      onClose={onClose}
      title={eventTitle || "Resultados da enquete"}
      description="Totais oficiais após o encerramento da votação"
      size="xl"
      placement="mobile-full"
      confirmBeforeClose={false}
    >
      <div className="max-h-[min(70dvh,40rem)] space-y-4 overflow-y-auto pr-1">
        {loading ? <MusicLoader label="Carregando resultados…" /> : null}
        {error ? (
          <p className="text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && !error && questions.length > 1 ? (
          <IconSelect
            id="poll-results-question-filter"
            label="Mostrar"
            value={selectedQuestion}
            onChange={setSelectedQuestion}
            options={questionOptions}
            expandMenuToContent
            wrapOptionLabels
          />
        ) : null}

        {!loading && !error && withResults.length === 0 ? (
          <p
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted)]"
            role="status"
          >
            Nenhum resultado publicado ainda para esta enquete.
          </p>
        ) : null}

        {!loading && !error
          ? visibleQuestions.map((item) => (
              <section
                key={item.pollId}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
                aria-labelledby={`poll-result-${item.pollId}`}
              >
                <header className="space-y-1 border-b border-[var(--border)] pb-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    {POLL_STATUS_LABEL[item.status]}
                  </p>
                  <h3
                    id={`poll-result-${item.pollId}`}
                    className="text-base font-semibold whitespace-pre-wrap"
                  >
                    {item.question}
                  </h3>
                </header>
                <div className="mt-4">
                  {item.results ? (
                    <PollResultsBlock
                      results={item.results}
                      highlightMine={highlightMine}
                    />
                  ) : (
                    <p className="text-sm text-[var(--muted)]">
                      Resultado ainda não disponível para visualização.
                    </p>
                  )}
                </div>
              </section>
            ))
          : null}
      </div>
    </EntityDialog>
  );
}