import { describe, expect, it } from "vitest";

import {
  choicePercentOfVoters,
  pollEventShowsResultsPanel,
} from "./pollResultsView";
import type { PollResults } from "./types";

const base: PollResults = {
  pollId: 1,
  status: "results_revealed",
  secretBallot: false,
  resultsRevealed: true,
  recipientCount: 10,
  respondedCount: 8,
  choices: [],
};

describe("pollEventShowsResultsPanel", () => {
  it("mostra resultados ao participante só com enquete encerrada", () => {
    expect(
      pollEventShowsResultsPanel({ status: "active", resultsPublished: false }),
    ).toBe(false);
    expect(
      pollEventShowsResultsPanel({
        status: "completed",
        resultsPublished: false,
      }),
    ).toBe(true);
    expect(
      pollEventShowsResultsPanel({
        status: "completed",
        resultsPublished: true,
      }),
    ).toBe(true);
  });

  it("gestão vê painel com enquete encerrada mesmo sem publicar todos", () => {
    expect(
      pollEventShowsResultsPanel(
        { status: "completed", resultsPublished: false },
        true,
      ),
    ).toBe(true);
  });
});

describe("choicePercentOfVoters", () => {
  it("usa o total de votantes como base (múltipla escolha)", () => {
    expect(choicePercentOfVoters(base, 4)).toBe(50);
    expect(choicePercentOfVoters(base, 0)).toBe(0);
  });
});