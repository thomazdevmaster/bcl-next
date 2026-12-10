import { z } from "zod";

import type { PollRecord } from "../types";

const optionSchema = z.object({
  label: z.string(),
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
    if (values.answerKind !== "choice") {
      return;
    }
    if (!values.selectionMode) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Escolha resposta única ou múltipla.",
        path: ["selectionMode"],
      });
    }
    const filled = values.options
      .map((item) => item.label.trim())
      .filter((label) => label.length > 0);
    if (filled.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Inclua ao menos duas alternativas.",
        path: ["options"],
      });
    }
    values.options.forEach((item, index) => {
      if (!item.label.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Informe o texto da alternativa.",
          path: ["options", index, "label"],
        });
      }
    });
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

export function pollRecordToDraftForm(record: PollRecord): PollDraftFormValues {
  if (record.answerKind === "text") {
    return {
      title: record.title?.trim() ?? "",
      question: record.question.trim(),
      secretBallot: record.secretBallot,
      answerKind: "text",
      selectionMode: "single",
      options: [],
    };
  }
  return {
    title: record.title?.trim() ?? "",
    question: record.question.trim(),
    secretBallot: record.secretBallot,
    answerKind: "choice",
    selectionMode: record.selectionMode ?? "single",
    options:
      record.options && record.options.length > 0
        ? record.options.map((item) => ({ label: item.label }))
        : [{ label: "" }, { label: "" }],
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