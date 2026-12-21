"use client";

import Image from "next/image";
import { useMemo } from "react";

import { choicePercentOfVoters } from "@/domains/polls/pollResultsView";
import type { PollResults, PollResultsChoice } from "@/domains/polls/types";

const CHART_HEIGHT_PX = 160;

function BarColumn({
  choice,
  heightPx,
  percentOfVoters,
  highlightMine,
}: {
  choice: PollResultsChoice;
  heightPx: number;
  percentOfVoters: number;
  highlightMine: boolean;
}) {
  const highlighted = highlightMine && Boolean(choice.mine);

  return (
    <div className="flex min-w-[2.75rem] flex-1 flex-col items-center gap-2">
      <div className="flex flex-col items-center gap-0.5 text-center">
        <span className="text-xs font-semibold tabular-nums text-[var(--foreground)]">
          {choice.count}
        </span>
        <span className="text-[0.65rem] tabular-nums text-[var(--muted)]">
          {percentOfVoters}%
        </span>
      </div>
      <div
        className="flex w-full max-w-[3.25rem] items-end justify-center"
        style={{ height: CHART_HEIGHT_PX }}
      >
        <div
          className={`w-full min-w-[1.25rem] rounded-t-md transition-[height] ${
            highlighted
              ? "bg-[var(--primary)] ring-2 ring-[var(--primary)] ring-offset-2 ring-offset-[var(--card)]"
              : "bg-[var(--primary)]/85"
          }`}
          style={{
            height: heightPx,
            minHeight: choice.count > 0 ? 4 : 0,
          }}
          role="presentation"
        />
      </div>
      <div className="flex w-full max-w-[4.5rem] flex-col items-center gap-1 text-center">
        <span
          className={`text-xs font-bold tabular-nums ${
            highlighted ? "text-[var(--primary)]" : "text-[var(--muted)]"
          }`}
        >
          {choice.letter}
        </span>
        {highlighted ? (
          <span className="text-[0.65rem] font-semibold leading-tight text-[var(--primary)]">
            Seu voto
          </span>
        ) : null}
      </div>
    </div>
  );
}

function ChoiceLegendRow({
  choice,
  percentOfVoters,
  highlightMine,
}: {
  choice: PollResultsChoice;
  percentOfVoters: number;
  highlightMine: boolean;
}) {
  const highlighted = highlightMine && Boolean(choice.mine);

  return (
    <li
      className={`flex gap-3 rounded-lg border px-3 py-2 text-sm ${
        highlighted
          ? "border-[var(--primary)] bg-[var(--primary)]/5"
          : "border-[var(--border)]"
      }`}
    >
      {choice.imageUrl ? (
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-[var(--border)]">
          <Image
            src={choice.imageUrl}
            alt=""
            fill
            unoptimized
            sizes="40px"
            className="object-cover"
          />
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          <span className="text-[var(--muted)]">{choice.letter})</span>{" "}
          {choice.label}
        </p>
        <p className="text-xs text-[var(--muted)]">
          {choice.count} voto{choice.count === 1 ? "" : "s"} · {percentOfVoters}%
          dos votantes
        </p>
      </div>
    </li>
  );
}

export function PollResultsBarChart({
  results,
  highlightMine = false,
}: {
  results: PollResults;
  highlightMine?: boolean;
}) {
  const choices = results.choices ?? [];
  const maxCount = useMemo(
    () => Math.max(0, ...choices.map((choice) => choice.count)),
    [choices],
  );

  if (choices.length === 0) {
    return (
      <p className="text-sm text-[var(--muted)]">
        Não há opções para exibir em gráfico de barras.
      </p>
    );
  }

  const chartSummary = choices
    .map(
      (choice) =>
        `${choice.letter}: ${choice.count} (${choicePercentOfVoters(results, choice.count)}%)`,
    )
    .join("; ");

  return (
    <div className="space-y-4">
      <figure className="space-y-3" aria-label={`Gráfico de barras. ${chartSummary}`}>
        <div className="overflow-x-auto pb-1">
          <div className="flex min-w-min items-end justify-center gap-2 border-b border-[var(--border)] px-2 pt-2 sm:gap-3">
            {choices.map((choice) => {
              const heightPx =
                maxCount > 0
                  ? Math.round((choice.count / maxCount) * CHART_HEIGHT_PX)
                  : 0;
              const percent = choicePercentOfVoters(results, choice.count);
              return (
                <BarColumn
                  key={choice.optionId}
                  choice={choice}
                  heightPx={heightPx}
                  percentOfVoters={percent}
                  highlightMine={highlightMine}
                />
              );
            })}
          </div>
        </div>
        <figcaption className="sr-only">Resultados por opção em barras verticais</figcaption>
      </figure>

      <ul className="space-y-2" aria-label="Legenda das opções">
        {choices.map((choice) => (
          <ChoiceLegendRow
            key={`legend-${choice.optionId}`}
            choice={choice}
            percentOfVoters={choicePercentOfVoters(results, choice.count)}
            highlightMine={highlightMine}
          />
        ))}
      </ul>
    </div>
  );
}