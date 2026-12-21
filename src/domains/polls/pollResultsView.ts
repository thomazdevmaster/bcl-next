import type { PollEventStatus, PollEventSummary } from "./eventTypes";
import type { PollRecord, PollResults } from "./types";

export type PollResultsViewMode = "chart" | "text";

/** Múltipla escolha — exibe gráfico de barras (não se aplica a pergunta aberta). */
export function pollResultsSupportsChart(results: PollResults): boolean {
  return Boolean(results.choices && results.choices.length > 0);
}

/** Percentual em relação aos votantes que enviaram voto (válido em escolha única e múltipla). */
export function choicePercentOfVoters(
  results: PollResults,
  optionCount: number,
): number {
  if (results.respondedCount <= 0 || optionCount <= 0) return 0;
  return Math.round((optionCount / results.respondedCount) * 100);
}

/** Participante apto a votar: painel na Minha área só com enquete encerrada (sem prévia). */
export function pollEventShowsResultsPanel(
  event: {
    status: PollEventStatus;
    resultsPublished?: boolean;
  },
  _management = false,
): boolean {
  return event.status === "completed";
}

export function pollEventCanPublishResults(event: PollEventSummary): boolean {
  return Boolean(event.canPublishResults);
}

export function eventResultsPublishedFromQuestions(
  questions: PollRecord[],
): boolean {
  const ended = questions.filter(
    (q) =>
      q.status === "closed" ||
      q.status === "results_revealed" ||
      q.status === "published",
  );
  if (ended.length === 0) return false;
  return ended.every((q) => q.status === "results_revealed");
}