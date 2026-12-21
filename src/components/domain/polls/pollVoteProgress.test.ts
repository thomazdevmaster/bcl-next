import { describe, expect, it } from "vitest";

import {
  ballotAnswerEmpty,
  ballotHasSavedVote,
  ballotMatchesForm,
} from "./pollVoteProgress";
import type { PollBallot } from "@/domains/polls/types";

const base: PollBallot = {
  id: 1,
  title: null,
  question: "Q",
  status: "published",
  secretBallot: false,
  answerKind: "choice",
  selectionMode: "single",
  responseRequired: true,
  canVote: true,
  resultsRevealed: false,
};

describe("pollVoteProgress", () => {
  it("detecta voto salvo pela API", () => {
    expect(
      ballotHasSavedVote({
        ...base,
        myVote: { ballotStatus: "saved", submittedAt: "2026-01-01T00:00:00Z" },
      }),
    ).toBe(true);
  });

  it("detecta formulário igual ao voto salvo", () => {
    const ballot = {
      ...base,
      myVote: {
        ballotStatus: "saved",
        submittedAt: "2026-01-01T00:00:00Z",
        optionIds: [10],
      },
      options: [
        { id: 10, letter: "A", label: "Sim", sortOrder: 0, optionKind: "standard" as const },
      ],
    };
    expect(
      ballotMatchesForm(ballot, { optionIds: [10], textAnswer: "", otherText: "" }),
    ).toBe(true);
    expect(
      ballotMatchesForm(ballot, { optionIds: [11], textAnswer: "", otherText: "" }),
    ).toBe(false);
  });

  it("pergunta opcional vazia não exige resposta", () => {
    expect(
      ballotAnswerEmpty(
        { ...base, responseRequired: false },
        { optionIds: [], textAnswer: "" },
      ),
    ).toBe(true);
  });
});