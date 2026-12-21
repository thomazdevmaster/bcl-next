import { z } from "zod";

import type { PollBallot } from "../types";

export function createPollBallotSchema(ballot: PollBallot | null) {
  return z
    .object({
      optionIds: z.array(z.number()),
      textAnswer: z.string(),
      otherText: z.string(),
    })
    .superRefine((values, ctx) => {
      if (!ballot) return;
      if (ballot.answerKind === "text") {
        if (!values.textAnswer.trim() && ballot.responseRequired !== false) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Informe sua resposta.",
            path: ["textAnswer"],
          });
        }
        return;
      }
      if (values.optionIds.length === 0) {
        if (ballot.responseRequired !== false) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Selecione ao menos uma alternativa.",
            path: ["optionIds"],
          });
        }
        return;
      }
      const otherOption = ballot.options?.find((item) => item.optionKind === "other");
      const otherPicked =
        otherOption != null && values.optionIds.includes(otherOption.id);
      if (otherPicked && !values.otherText.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Descreva a opção «Outra».",
          path: ["otherText"],
        });
      }
    });
}