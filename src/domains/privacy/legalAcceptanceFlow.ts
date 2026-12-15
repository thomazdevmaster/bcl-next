import { listPublicLegalDocuments } from "@/domains/documents/api";
import { recordLegalAcceptance } from "@/domains/privacy/api";

/** Termos (DOC-03) e Política de Privacidade (DOC-01) exigidos no cadastro. */
export const SIGNUP_LEGAL_CODES = ["DOC-03", "DOC-01"] as const;

/**
 * Persiste o aceite legal quando a sessão já existe (ex.: completar cadastro Google).
 * No cadastro por e-mail o backend grava em `/auth/signup` — esta função não se aplica.
 */
export async function recordSignupLegalAcceptances(): Promise<void> {
  const failures: string[] = [];
  for (const documentCode of SIGNUP_LEGAL_CODES) {
    const published = await listPublicLegalDocuments(documentCode);
    const doc = published[0];
    if (!doc?.versionCode) {
      await recordLegalAcceptance({
        documentCode,
        versionCode: "portal-checkbox",
        channel: "web_signup",
      });
      continue;
    }
    try {
      await recordLegalAcceptance({
        documentCode,
        versionCode: doc.versionCode,
        documentId: doc.id,
        channel: "web_signup",
      });
    } catch {
      failures.push(documentCode);
    }
  }
  if (failures.length === SIGNUP_LEGAL_CODES.length) {
    throw new Error("Não foi possível registrar o aceite dos documentos legais.");
  }
}
