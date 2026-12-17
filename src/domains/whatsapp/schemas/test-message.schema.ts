import { z } from "zod";

import { whatsAppDestinationDigits } from "../whatsappPhone";

export const whatsAppTestMessageSchema = z
  .object({
    to: z
      .string()
      .trim()
      .min(1, "Informe o telefone de destino.")
      .refine(
        (value) => whatsAppDestinationDigits(value) != null,
        "Informe um telefone com DDD, como (35) 99999-8888.",
      ),
    kind: z.enum(["hello_world", "text"], {
      error: "Selecione o tipo de envio.",
    }),
    body: z.string().trim().max(1000, "Use até 1.000 caracteres."),
  })
  .superRefine((values, context) => {
    if (values.kind === "text" && values.body.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["body"],
        message: "Escreva a mensagem de teste.",
      });
    }
  });

export type WhatsAppTestMessageValues = z.infer<typeof whatsAppTestMessageSchema>;
