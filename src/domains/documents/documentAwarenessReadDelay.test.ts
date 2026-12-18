import { describe, expect, it } from "vitest";

import {
  DOCUMENT_AWARENESS_READ_SECONDS,
  canSubmitDocumentAwarenessChoice,
} from "./documentAwarenessReadDelay";

describe("DOCUMENT_AWARENESS_READ_SECONDS", () => {
  it("exige 15 segundos de leitura", () => {
    expect(DOCUMENT_AWARENESS_READ_SECONDS).toBe(15);
  });
});

describe("canSubmitDocumentAwarenessChoice", () => {
  it("libera envio só com checkbox marcado no aceite", () => {
    expect(canSubmitDocumentAwarenessChoice("accept", true, "")).toBe(true);
    expect(canSubmitDocumentAwarenessChoice("accept", false, "")).toBe(false);
  });

  it("libera envio na recusa com justificativa válida", () => {
    expect(
      canSubmitDocumentAwarenessChoice(
        "decline",
        false,
        "Não concordo com o item 3 do documento.",
      ),
    ).toBe(true);
    expect(canSubmitDocumentAwarenessChoice("decline", false, "curto")).toBe(
      false,
    );
  });

  it("mantém envio bloqueado sem escolha", () => {
    expect(canSubmitDocumentAwarenessChoice(null, false, "")).toBe(false);
  });
});