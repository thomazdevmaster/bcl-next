import { describe, expect, it } from "vitest";

import { pollEventMetaSchema } from "./pollEventMeta.schema";

describe("pollEventMetaSchema", () => {
  it("exige título", () => {
    const result = pollEventMetaSchema.safeParse({
      title: "",
      description: "opcional",
      responseRequired: true,
      allowVoteChange: false,
    });
    expect(result.success).toBe(false);
  });

  it("aceita título com descrição vazia", () => {
    const result = pollEventMetaSchema.safeParse({
      title: "Votação de diretoria",
      description: "",
      responseRequired: true,
      allowVoteChange: false,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Votação de diretoria");
      expect(result.data.description).toBe("");
    }
  });
});
