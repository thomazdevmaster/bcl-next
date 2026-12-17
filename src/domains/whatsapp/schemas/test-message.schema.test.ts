import { describe, expect, it } from "vitest";

import { whatsAppTestMessageSchema } from "./test-message.schema";

describe("whatsAppTestMessageSchema", () => {
  it("acceptsHelloWorldWithoutBody", () => {
    const parsed = whatsAppTestMessageSchema.safeParse({
      to: "(35) 99999-8888",
      kind: "hello_world",
      body: "",
    });
    expect(parsed.success).toBe(true);
  });

  it("requiresBodyForTextMessages", () => {
    const parsed = whatsAppTestMessageSchema.safeParse({
      to: "35999998888",
      kind: "text",
      body: "",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejectsUnknownKindAndInvalidPhone", () => {
    expect(
      whatsAppTestMessageSchema.safeParse({
        to: "123",
        kind: "hello_world",
        body: "",
      }).success,
    ).toBe(false);
    expect(
      whatsAppTestMessageSchema.safeParse({
        to: "35999998888",
        kind: "",
        body: "",
      }).success,
    ).toBe(false);
  });
});
