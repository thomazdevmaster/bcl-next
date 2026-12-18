import { z } from "zod";

import {
  POLL_OTHER_DEFAULT_LABEL,
  pollDraftHasOtherOption,
} from "../pollOptionKind";
import type { PollRecord } from "../types";

const optionSchema = z.object({
  label: z.string(),
  imageUrl: z.string().optional(),
  optionKind: z.enum(["standard", "other"]).optional(),
});

export const pollDraftSchema = z
  .object({
    title: z.string().trim().max(120, "Título longo demais."),
    question: z.string().trim().min(1, "Informe a pergunta."),
    secretBallot: z.boolean(),
    responseRequired: z.boolean(),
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
    const normalized = values.options
      .map((item) => ({
        label: item.label.trim(),
        imageUrl: item.imageUrl?.trim() ?? "",
        optionKind: item.optionKind ?? "standard",
      }))
      .filter((item) => item.label.length > 0);
    const otherCount = normalized.filter((item) => item.optionKind === "other").length;
    if (otherCount > 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Inclua no máximo uma alternativa «Outra».",
        path: ["options"],
      });
    }
    if (normalized.length < 2) {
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
    responseRequired: true,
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
      responseRequired: record.responseRequired !== false,
      answerKind: "text",
      selectionMode: "single",
      options: [],
    };
  }
  return {
    title: record.title?.trim() ?? "",
    question: record.question.trim(),
    secretBallot: record.secretBallot,
    responseRequired: record.responseRequired !== false,
    answerKind: "choice",
    selectionMode: record.selectionMode ?? "single",
    options:
      record.options && record.options.length > 0
        ? record.options.map((item) => ({
            label: item.label,
            imageUrl: item.imageUrl ?? "",
            optionKind: item.optionKind ?? "standard",
          }))
        : [{ label: "" }, { label: "" }],
  };
}

export function toPollDraftPayload(values: PollDraftFormValues) {
  return {
    title: values.title.trim() || undefined,
    question: values.question.trim(),
    secretBallot: values.secretBallot,
    responseRequired: values.responseRequired,
    answerKind: values.answerKind,
    selectionMode:
      values.answerKind === "choice" ? values.selectionMode : undefined,
    options:
      values.answerKind === "choice"
        ? values.options
            .map((item) => ({
              label: item.label.trim(),
              imageUrl: item.imageUrl?.trim() || undefined,
              optionKind: item.optionKind ?? "standard",
            }))
            .filter((item) => item.label.length > 0)
        : [],
  };
}

export function pollDraftCanAddOtherOption(values: PollDraftFormValues): boolean {
  if (values.answerKind !== "choice") return false;
  return !pollDraftHasOtherOption(values.options);
}