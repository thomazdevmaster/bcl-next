/** @vitest-environment jsdom */
import { describe, expect, it, vi } from "vitest";

import {
  PENDENCY_KIND_LABEL,
  notifyPendenciesChanged,
  pendencyItemKey,
  type PendencyItem,
} from "./types";

describe("pendencies types", () => {
  it("labels cover document and poll kinds", () => {
    expect(PENDENCY_KIND_LABEL.document_awareness).toBe("Ciência de documento");
    expect(PENDENCY_KIND_LABEL.document_attendance).toBe(
      "Confirmação de presença",
    );
    expect(PENDENCY_KIND_LABEL.poll_vote).toBe("Voto em enquete");
    expect(PENDENCY_KIND_LABEL.privacy_request).toBe("Solicitação LGPD");
    expect(PENDENCY_KIND_LABEL.signup_correction).toBe("Cadastro");
    expect(PENDENCY_KIND_LABEL.signup_resubmit_review).toBe("Cadastro reenviado");
  });

  it("builds stable keys for document and poll items", () => {
    const documentItem: PendencyItem = {
      kind: "document_awareness",
      documentId: 9,
      title: "Ata",
      targetUrl: "/documentos/9",
    };
    const pollItem: PendencyItem = {
      kind: "poll_vote",
      pollId: 13,
      title: "Enquete",
      targetUrl: "/enquetes/13",
    };
    expect(pendencyItemKey(documentItem)).toBe("document_awareness-9");
    expect(pendencyItemKey(pollItem)).toBe("poll_vote-13");
    expect(
      pendencyItemKey({
        kind: "privacy_request",
        privacyRequestId: 7,
        title: "LGPD",
        targetUrl: "/gestao/privacidade",
      }),
    ).toBe("privacy_request-7");
  });

  it("dispatches pendencies changed event in the browser", () => {
    const dispatch = vi.spyOn(window, "dispatchEvent");
    notifyPendenciesChanged();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "bcl:pendencies-changed" }),
    );
    dispatch.mockRestore();
  });
});
