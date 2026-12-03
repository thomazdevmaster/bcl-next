import { z } from "zod";

import { BOARD_POSITION_VALUES } from "@/domains/board/types";

const pastOrToday = (value: string) => {
  if (!value) return false;
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parsed <= today;
};

export const boardCrudFormSchema = z.object({
  resource: z.literal("board"),
  id: z.union([z.string(), z.number()]).optional(),
  personId: z.string().min(1, "Selecione a pessoa."),
  position: z.enum(["", ...BOARD_POSITION_VALUES]),
  startedAt: z
    .string()
    .min(1, "Informe a data de início da atividade.")
    .refine(pastOrToday, "A data de início não pode estar no futuro."),
}).superRefine((values, context) => {
  if (!values.position) {
    context.addIssue({
      code: "custom",
      path: ["position"],
      message: "Selecione o cargo.",
    });
  }
});

export type BoardCrudFormValues = z.infer<typeof boardCrudFormSchema>;