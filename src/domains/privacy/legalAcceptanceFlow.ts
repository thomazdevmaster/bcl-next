import {
  listPublicSignupLegalPolicies,
  recordLegalAcceptance,
} from "@/domains/privacy/api";
import type { PublicLegalAcceptancePolicy } from "@/domains/privacy/types";

export async function loadSignupLegalPolicies(): Promise<
  PublicLegalAcceptancePolicy[]
> {
  return listPublicSignupLegalPolicies();
}

/**
 * Persiste aceites quando a sessão já existe (ex.: completar cadastro Google).
 * No cadastro por e-mail o backend grava em `/auth/signup`.
 */
export async function recordSignupLegalAcceptances(
  policies?: PublicLegalAcceptancePolicy[],
): Promise<void> {
  const rows = policies ?? (await loadSignupLegalPolicies());
  const failures: string[] = [];
  for (const policy of rows) {
    try {
      await recordLegalAcceptance({
        documentCode: policy.code,
        versionCode: policy.versionCode,
        documentId: policy.documentId ?? undefined,
        channel: "web_signup",
      });
    } catch {
      failures.push(policy.code);
    }
  }
  if (rows.length > 0 && failures.length === rows.length) {
    throw new Error("Não foi possível registrar o aceite dos documentos legais.");
  }
}

export async function recordLegalAcceptancesForPolicies(
  policies: PublicLegalAcceptancePolicy[],
): Promise<void> {
  for (const policy of policies) {
    await recordLegalAcceptance({
      documentCode: policy.code,
      versionCode: policy.versionCode,
      documentId: policy.documentId ?? undefined,
      channel: "web_reaccept",
    });
  }
}