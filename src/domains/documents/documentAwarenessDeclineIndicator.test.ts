import { describe, expect, it } from "vitest";

import {
  documentAwarenessDeclineTooltip,
  documentHasMandatoryAwarenessDeclines,
} from "./documentAwarenessDeclineIndicator";

describe("documentHasMandatoryAwarenessDeclines", () => {
  it("sinaliza recusa em documento com ciência obrigatória", () => {
    expect(
      documentHasMandatoryAwarenessDeclines({
        requiresAwareness: true,
        awarenessDeclinedCount: 1,
      }),
    ).toBe(true);
  });

  it("formata tooltip no singular e no plural", () => {
    expect(documentAwarenessDeclineTooltip(1)).toContain("1 destinatário");
    expect(documentAwarenessDeclineTooltip(3)).toContain("3 destinatários");
  });

  it("ignora sem exigência de ciência ou sem recusas", () => {
    expect(
      documentHasMandatoryAwarenessDeclines({
        requiresAwareness: false,
        awarenessDeclinedCount: 2,
      }),
    ).toBe(false);
    expect(
      documentHasMandatoryAwarenessDeclines({
        requiresAwareness: true,
        awarenessDeclinedCount: 0,
      }),
    ).toBe(false);
  });
});