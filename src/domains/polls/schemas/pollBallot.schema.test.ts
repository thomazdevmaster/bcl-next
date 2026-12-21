import { describe, expect, it } from "vitest";

import { createPollBallotSchema } from "./pollBallot.schema";
import type { PollBallot } from "../types";

const choiceBallot: PollBallot = {
  id: 1,
  title: null,
  question: "Cor?",
  status: "published",
  secretBallot: true,
  answerKind: "choice",
  selectionMode: "single",
  responseRequired: true,
  canVote: true,
  resultsRevealed: false,
  options: [
    { id: 10, letter: "A", label: "Azul", sortOrder: 0, optionKind: "standard" },
    { id: 11, letter: "B", label: "Outra", sortOrder: 1, optionKind: "other" },
  ],
};

describe("createPollBallotSchema", () => {
  it("exige texto ao escolher Outra", () => {
    const schema = createPollBallotSchema(choiceBallot);
    const result = schema.safeParse({
      optionIds: [11],
      textAnswer: "",
      otherText: "",
    });
    expect(result.success).toBe(false);
  });

  it("aceita pergunta opcional de texto vazia", () => {
    const schema = createPollBallotSchema({
      ...choiceBallot,
      answerKind: "text",
      responseRequired: false,
      options: undefined,
    });
    const result = schema.safeParse({
      optionIds: [],
      textAnswer: "",
      otherText: "",
    });
    expect(result.success).toBe(true);
  });

  it("aceita pergunta opcional sem seleção", () => {
    const schema = createPollBallotSchema({
      ...choiceBallot,
      responseRequired: false,
    });
    const result = schema.safeParse({
      optionIds: [],
      textAnswer: "",
      otherText: "",
    });
    expect(result.success).toBe(true);
  });
});