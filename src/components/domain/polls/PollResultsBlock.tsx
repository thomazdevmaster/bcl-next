"use client";

import Image from "next/image";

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

export function PollResultsBlock({ results }: { results: PollResults }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--muted)]">
        {results.respondedCount} de {results.recipientCount} votaram
        {typeof results.abstainedCount === "number" && results.abstainedCount > 0
          ? ` · ${results.abstainedCount} abstenção(ões)`
          : ""}
        {results.managementPreview ? " (prévia da gestão)" : ""}
      </p>

      {results.participation && results.participation.length > 0 ? (
        <ul className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)] text-sm">
          {results.participation.map((entry) => (
            <li key={entry.userId} className="flex flex-col gap-1 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-medium">{entry.displayName}</span>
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
          className="rounded-xl border border-[var(--border)] p-4"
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
            </p>
          </div>
          <p className="text-sm text-[var(--muted)]">
            {choice.count} voto{choice.count === 1 ? "" : "s"}
          </p>
          {choice.voters && choice.voters.length > 0 ? (
            <ul className="mt-2 space-y-1 text-sm">
              {choice.voters.map((voter) => (
                <li key={voter.userId}>
                  {voter.displayName}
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
              {entry.displayName}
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