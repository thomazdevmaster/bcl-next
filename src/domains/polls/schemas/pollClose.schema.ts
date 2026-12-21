import { z } from "zod";

export const pollCloseSchema = z.object({
  publishResults: z.boolean(),
  acknowledgeIncomplete: z.boolean(),
  markMissingAsAbstained: z.boolean(),
});

export type PollCloseFormValues = z.infer<typeof pollCloseSchema>;

export const pollCloseDefaultValues: PollCloseFormValues = {
  publishResults: false,
  acknowledgeIncomplete: false,
  markMissingAsAbstained: false,
};

export function toPollClosePayload(values: PollCloseFormValues) {
  return {
    publishResults: values.publishResults,
    acknowledgeIncomplete: values.acknowledgeIncomplete,
    markMissingAsAbstained: values.markMissingAsAbstained,
  };
}