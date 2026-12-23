"use client";

import Image from "next/image";
import { useState } from "react";

import {
  ResponsiveTabs,
  type ResponsiveTabOption,
} from "@/components/shared/ResponsiveTabs";
import { PollResultsBarChart } from "@/components/domain/polls/PollResultsBarChart";
import {
  choicePercentOfVoters,
  pollResultsSupportsChart,
  type PollResultsViewMode,
} from "@/domains/polls/pollResultsView";
import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";
import type { PollResults } from "@/domains/polls/types";

function formatWhen(value: string | undefined): string {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

const VIEW_TAB_OPTIONS: readonly ResponsiveTabOption<PollResultsViewMode>[] = [
  {
    value: "chart",
    label: "Barras",
    icon: "bar_chart",
    tabId: "poll-results-chart",
    panelId: "poll-results-chart-panel",
  },
  {
    value: "text",
    label: "Textual",
    icon: "subject",
    tabId: "poll-results-text",
    panelId: "poll-results-text-panel",
  },
];

function ResultsSummary({ results }: { results: PollResults }) {
  return (
    <p className="text-sm text-[var(--muted)]">
      {results.respondedCount} de {results.recipientCount} votaram
      {typeof results.abstainedCount === "number" && results.abstainedCount > 0
        ? ` · ${results.abstainedCount} abstenção(ões)`
        : ""}
      {results.managementPreview ? " (prévia da gestão)" : ""}
    </p>
  );
}

function PollResultsTextView({
  results,
  highlightMine,
}: {
  results: PollResults;
  highlightMine: boolean;
}) {
  return (
    <div className="space-y-4">
      {results.participation && results.participation.length > 0 ? (
        <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] text-sm">
          {results.participation.map((entry) => (
            <li
              key={entry.userId}
              className="flex flex-col gap-1 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <PersonPresenceLabel
                userId={entry.userId}
                displayName={entry.displayName}
                lastSeenAt={entry.lastSeenAt}
              />
              <span className="text-[var(--muted)]">
                {entry.ballotStatus === "abstained" ? "Abstenção" : "Votou"}
                {entry.votedAt ? ` · ${formatWhen(entry.votedAt)}` : ""}
                {entry.answer ? ` · ${entry.answer}` : ""}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {results.choices?.map((choice) => (
        <div
          key={choice.optionId}
          className={`rounded-xl border p-4 ${
            highlightMine && choice.mine
              ? "border-[var(--primary)] bg-[var(--primary)]/5"
              : "border-[var(--border)]"
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            {choice.imageUrl ? (
              <div className="relative aspect-[4/3] w-full max-w-[180px] shrink-0 overflow-hidden rounded-lg border border-[var(--border)]">
                <Image
                  src={choice.imageUrl}
                  alt=""
                  fill
                  unoptimized
                  sizes="180px"
                  className="object-cover"
                />
              </div>
            ) : choice.audioUrl ? (
              <div className="flex aspect-[4/3] w-full max-w-[180px] shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--muted)]/10 p-2">
                <audio
                  controls
                  preload="metadata"
                  className="w-full max-w-full"
                  src={choice.audioUrl}
                >
                  Áudio
                </audio>
              </div>
            ) : null}
            <p className="font-medium">
              {choice.letter}) {choice.label}
              {highlightMine && choice.mine ? (
                <span className="ml-2 text-xs font-semibold text-[var(--primary)]">
                  Seu voto
                </span>
              ) : null}
            </p>
          </div>
          <p className="text-sm text-[var(--muted)]">
            {choice.count} voto{choice.count === 1 ? "" : "s"}
            {results.respondedCount > 0
              ? ` · ${choicePercentOfVoters(results, choice.count)}% dos votantes`
              : ""}
          </p>
          {choice.voters && choice.voters.length > 0 ? (
            <ul className="mt-2 space-y-1 text-sm">
              {choice.voters.map((voter) => (
                <li key={voter.userId}>
                  <PersonPresenceLabel
                    userId={voter.userId}
                    displayName={voter.displayName}
                    lastSeenAt={voter.lastSeenAt}
                  />
                  {voter.votedAt ? (
                    <span className="text-[var(--muted)]">
                      {" "}
                      · {formatWhen(voter.votedAt)}
                    </span>
                  ) : null}
                </li>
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
            <p className="font-medium">
              <PersonPresenceLabel
                userId={entry.userId}
                displayName={entry.displayName ?? "Participante"}
                lastSeenAt={entry.lastSeenAt}
              />
              {entry.votedAt ? (
                <span className="font-normal text-[var(--muted)]">
                  {" "}
                  · {formatWhen(entry.votedAt)}
                </span>
              ) : null}
            </p>
          ) : null}
          <p className="mt-1 whitespace-pre-wrap">{entry.text}</p>
        </div>
      ))}
    </div>
  );
}

export function PollResultsBlock({
  results,
  highlightMine = false,
  showViewToggle = true,
  defaultViewMode = "chart",
}: {
  results: PollResults;
  highlightMine?: boolean;
  showViewToggle?: boolean;
  defaultViewMode?: PollResultsViewMode;
}) {
  const supportsChart = pollResultsSupportsChart(results);
  const [viewMode, setViewMode] = useState<PollResultsViewMode>(
    supportsChart ? defaultViewMode : "text",
  );

  return (
    <div className="space-y-4">
      <ResultsSummary results={results} />

      {supportsChart && showViewToggle ? (
        <ResponsiveTabs
          label="Formato do resultado"
          options={VIEW_TAB_OPTIONS}
          value={viewMode}
          onChange={setViewMode}
          variant="embedded"
        >
          {viewMode === "chart" ? (
            <PollResultsBarChart
              results={results}
              highlightMine={highlightMine}
            />
          ) : (
            <PollResultsTextView
              results={results}
              highlightMine={highlightMine}
            />
          )}
        </ResponsiveTabs>
      ) : (
        <PollResultsTextView results={results} highlightMine={highlightMine} />
      )}
    </div>
  );
}