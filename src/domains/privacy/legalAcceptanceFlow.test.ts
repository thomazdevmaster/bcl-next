import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/domains/privacy/api", () => ({
  listPublicSignupLegalPolicies: vi.fn(),
  recordLegalAcceptance: vi.fn(),
}));

import {
  listPublicSignupLegalPolicies,
  recordLegalAcceptance,
} from "@/domains/privacy/api";
import {
  loadSignupLegalPolicies,
  recordSignupLegalAcceptances,
} from "./legalAcceptanceFlow";

describe("recordSignupLegalAcceptances", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("grava cada política com a versão informada", async () => {
    const policies = [
      {
        code: "DOC-03",
        title: "Termos",
        requiredOnSignup: true,
        versionCode: "2026.1.0",
        documentId: 3,
      },
      {
        code: "DOC-01",
        title: "Privacidade",
        requiredOnSignup: true,
        versionCode: "portal-checkbox",
      },
    ];
    vi.mocked(recordLegalAcceptance).mockResolvedValue({} as never);

    await recordSignupLegalAcceptances(policies);

    expect(recordLegalAcceptance).toHaveBeenCalledTimes(2);
    expect(recordLegalAcceptance).toHaveBeenCalledWith({
      documentCode: "DOC-03",
      versionCode: "2026.1.0",
      documentId: 3,
      channel: "web_signup",
    });
  });

  it("carrega políticas da API quando não são passadas", async () => {
    vi.mocked(listPublicSignupLegalPolicies).mockResolvedValue([]);
    await loadSignupLegalPolicies();
    expect(listPublicSignupLegalPolicies).toHaveBeenCalled();
  });
});