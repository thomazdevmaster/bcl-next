import { describe, expect, it } from "vitest";

import { deliveryStatusLabel } from "./whatsappChatFormat";

describe("whatsappChatFormat", () => {
  it("maps delivery statuses to pt-BR labels", () => {
    expect(deliveryStatusLabel("read")).toBe("Lida");
    expect(deliveryStatusLabel("delivered")).toBe("Entregue");
    expect(deliveryStatusLabel("dry_run")).toBe("Simulação");
  });
});