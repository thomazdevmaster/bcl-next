import { z } from "zod";

export const pollRevealSchema = z.object({
  acknowledgeIncomplete: z.boolean(),
  markMissingAsAbstained: z.boolean(),
});

export type PollRevealFormValues = z.infer<typeof pollRevealSchema>;

export const pollRevealDefaultValues: PollRevealFormValues = {
  acknowledgeIncomplete: false,
  markMissingAsAbstained: true,
};

export function toPollRevealPayload(values: PollRevealFormValues) {
  return {
    acknowledgeIncomplete: values.acknowledgeIncomplete,
    markMissingAsAbstained: values.markMissingAsAbstained,
  };
}