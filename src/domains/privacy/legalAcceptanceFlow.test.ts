import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/domains/documents/api", () => ({
  listPublicLegalDocuments: vi.fn(),
}));

vi.mock("@/domains/privacy/api", () => ({
  recordLegalAcceptance: vi.fn(),
}));

import { listPublicLegalDocuments } from "@/domains/documents/api";
import { recordLegalAcceptance } from "@/domains/privacy/api";
import { recordSignupLegalAcceptances } from "./legalAcceptanceFlow";

describe("recordSignupLegalAcceptances", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("grava DOC-03 e DOC-01 com a versão publicada quando existe", async () => {
    vi.mocked(listPublicLegalDocuments).mockImplementation(async (code) => {
      if (code === "DOC-03") {
        return [
          {
            id: 3,
            title: "Termos",
            documentCode: "DOC-03",
            versionCode: "2026.1.0",
          } as never,
        ];
      }
      return [
        {
          id: 1,
          title: "Privacidade",
          documentCode: "DOC-01",
          versionCode: "2026.2.0",
        } as never,
      ];
    });
    vi.mocked(recordLegalAcceptance).mockResolvedValue({} as never);

    await recordSignupLegalAcceptances();

    expect(recordLegalAcceptance).toHaveBeenCalledTimes(2);
    expect(recordLegalAcceptance).toHaveBeenCalledWith({
      documentCode: "DOC-03",
      versionCode: "2026.1.0",
      documentId: 3,
      channel: "web_signup",
    });
    expect(recordLegalAcceptance).toHaveBeenCalledWith({
      documentCode: "DOC-01",
      versionCode: "2026.2.0",
      documentId: 1,
      channel: "web_signup",
    });
  });

  it("usa portal-checkbox quando o documento legal ainda não foi publicado", async () => {
    vi.mocked(listPublicLegalDocuments).mockResolvedValue([]);
    vi.mocked(recordLegalAcceptance).mockResolvedValue({} as never);

    await recordSignupLegalAcceptances();

    expect(recordLegalAcceptance).toHaveBeenCalledWith({
      documentCode: "DOC-03",
      versionCode: "portal-checkbox",
      channel: "web_signup",
    });
    expect(recordLegalAcceptance).toHaveBeenCalledWith({
      documentCode: "DOC-01",
      versionCode: "portal-checkbox",
      channel: "web_signup",
    });
  });
});
