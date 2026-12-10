import { describe, expect, it } from "vitest";

import { nextPollQuestionTitle } from "./nextQuestionTitle";

describe("nextPollQuestionTitle", () => {
  it("sugere o próximo número sequencial", () => {
    expect(nextPollQuestionTitle([])).toBe("Pergunta 1");
    expect(
      nextPollQuestionTitle([{ title: "Pergunta 1" }, { title: "Pergunta 2" }]),
    ).toBe("Pergunta 3");
  });

  it("evita colisão quando há lacuna nos títulos padrão", () => {
    expect(nextPollQuestionTitle([{ title: "Pergunta 1" }])).toBe("Pergunta 2");
    expect(
      nextPollQuestionTitle([
        { title: "Pergunta 1" },
        { title: "Outro título" },
      ]),
    ).toBe("Pergunta 3");
  });
});