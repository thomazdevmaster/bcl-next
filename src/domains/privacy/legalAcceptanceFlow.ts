import { listPublicLegalDocuments } from "@/domains/documents/api";
import { recordLegalAcceptance } from "@/domains/privacy/api";

const SIGNUP_LEGAL_CODES = ["DOC-03", "DOC-01"] as const;

export async function recordSignupLegalAcceptances(): Promise<void> {
  for (const documentCode of SIGNUP_LEGAL_CODES) {
    const published = await listPublicLegalDocuments(documentCode);
    const doc = published[0];
    if (!doc?.versionCode) continue;
    await recordLegalAcceptance({
      documentCode,
      versionCode: doc.versionCode,
      documentId: doc.id,
      channel: "web_signup",
    });
  }
}