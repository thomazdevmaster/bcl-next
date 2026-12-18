import { describe, expect, it } from "vitest";

import { pollDraftSchema, toPollDraftPayload } from "./pollDraft.schema";

describe("pollDraftSchema", () => {
  it("exige duas alternativas em múltipla escolha", () => {
    const result = pollDraftSchema.safeParse({
      title: "",
      question: "Pergunta?",
      secretBallot: true,
      responseRequired: true,
      answerKind: "choice",
      selectionMode: "single",
      options: [{ label: "Só uma" }],
    });
    expect(result.success).toBe(false);
  });

  it("aceita resposta textual sem opções extras", () => {
    const result = pollDraftSchema.safeParse({
      title: "",
      question: "Como você avalia?",
      secretBallot: false,
      responseRequired: true,
      answerKind: "text",
      options: [],
    });
    expect(result.success).toBe(true);
  });

  it("ignora rótulos vazios em resposta textual", () => {
    const result = pollDraftSchema.safeParse({
      title: "",
      question: "Comentário livre?",
      secretBallot: true,
      responseRequired: false,
      answerKind: "text",
      options: [{ label: "" }, { label: "" }],
    });
    expect(result.success).toBe(true);
  });

  it("não envia alternativas no payload de resposta textual", () => {
    const payload = toPollDraftPayload({
      title: "",
      question: "Comentário?",
      secretBallot: true,
      responseRequired: true,
      answerKind: "text",
      options: [],
    });
    expect(payload).not.toHaveProperty("options");
    expect(payload.answerKind).toBe("text");
  });
});