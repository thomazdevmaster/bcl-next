// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { PollResultsBlock } from "./PollResultsBlock";
import type { PollResults } from "@/domains/polls/types";

afterEach(() => {
  cleanup();
});

const sampleResults: PollResults = {
  pollId: 1,
  status: "results_revealed",
  secretBallot: false,
  resultsRevealed: true,
  recipientCount: 10,
  respondedCount: 8,
  abstainedCount: 0,
  choices: [
    {
      optionId: 1,
      letter: "A",
      label: "Opção A",
      count: 5,
      voters: [{ userId: 1, displayName: "Maria" }],
    },
    {
      optionId: 2,
      letter: "B",
      label: "Opção B",
      count: 3,
    },
  ],
};

describe("PollResultsBlock", () => {
  it("alterna entre gráficos e visualização textual", async () => {
    const user = userEvent.setup();
    render(<PollResultsBlock results={sampleResults} />);

    expect(
      screen.getByLabelText(/gráfico de barras/i),
    ).toBeTruthy();
    expect(screen.queryByText("Maria")).toBeNull();

    await user.click(screen.getByRole("tab", { name: /textual/i }));

    expect(screen.getByText("Maria")).toBeTruthy();
    expect(screen.getByText(/5 votos/)).toBeTruthy();
  });

  it("usa só texto quando não há opções de escolha", () => {
    const textOnly: PollResults = {
      ...sampleResults,
      choices: undefined,
      textResponses: [{ text: "Resposta livre", displayName: "João" }],
    };
    render(<PollResultsBlock results={textOnly} />);

    expect(screen.getByText("Resposta livre")).toBeTruthy();
    expect(screen.queryByRole("tab", { name: /gráficos/i })).toBeNull();
  });
});