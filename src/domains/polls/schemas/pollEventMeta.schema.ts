import { z } from "zod";

export const pollEventMetaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título da enquete.")
    .max(200, "Título longo demais."),
  description: z.string().trim().max(5000, "Descrição longa demais."),
  responseRequired: z.boolean(),
  allowVoteChange: z.boolean(),
});

export type PollEventMetaFormValues = z.infer<typeof pollEventMetaSchema>;

export const pollEventMetaDefaultValues: PollEventMetaFormValues = {
  title: "",
  description: "",
  responseRequired: true,
  allowVoteChange: false,
};
