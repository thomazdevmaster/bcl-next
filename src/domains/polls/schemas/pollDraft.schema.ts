import { z } from "zod";

const optionSchema = z.object({
  label: z.string().trim().min(1, "Informe o texto da alternativa."),
});

export const pollDraftSchema = z
  .object({
    title: z.string().trim().max(120, "Título longo demais."),
    question: z.string().trim().min(1, "Informe a pergunta."),
    secretBallot: z.boolean(),
    answerKind: z.enum(["choice", "text"]),
    selectionMode: z.enum(["single", "multiple"]).optional(),
    options: z.array(optionSchema),
  })
  .superRefine((values, ctx) => {
    if (values.answerKind === "choice") {
      if (!values.selectionMode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Escolha resposta única ou múltipla.",
          path: ["selectionMode"],
        });
      }
      if (values.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Inclua ao menos duas alternativas.",
          path: ["options"],
        });
      }
    }
  });

export type PollDraftFormValues = z.infer<typeof pollDraftSchema>;

export function pollDraftDefaultValues(): PollDraftFormValues {
  return {
    title: "",
    question: "",
    secretBallot: true,
    answerKind: "choice",
    selectionMode: "single",
    options: [{ label: "" }, { label: "" }],
  };
}

export function toPollDraftPayload(values: PollDraftFormValues) {
  return {
    title: values.title.trim() || undefined,
    question: values.question.trim(),
    secretBallot: values.secretBallot,
    answerKind: values.answerKind,
    selectionMode:
      values.answerKind === "choice" ? values.selectionMode : undefined,
    options:
      values.answerKind === "choice"
        ? values.options
            .map((item) => item.label.trim())
            .filter(Boolean)
            .map((label) => ({ label }))
        : [],
  };
}