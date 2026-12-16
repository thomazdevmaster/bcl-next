import { describe, expect, it } from "vitest";

import { ENROLLMENT_EMPTY_PAYLOAD } from "./defaults";
import type { EnrollmentRequiredDocument } from "./types";
import {
  defaultSelectedDocumentIds,
  enrollmentStepStatuses,
  issuesForEnrollmentStep,
} from "./validation";

const documents: EnrollmentRequiredDocument[] = [
  {
    id: 1,
    code: "ficha",
    name: "Ficha",
    templateId: 8,
    required: true,
    signatureRequired: false,
    minorOnly: false,
    active: true,
    sortOrder: 10,
  },
  {
    id: 3,
    code: "termo",
    name: "Termo",
    templateId: 11,
    required: true,
    signatureRequired: false,
    minorOnly: true,
    active: true,
    sortOrder: 30,
  },
];

describe("enrollment validation", () => {
  it("selectsMandatoryDocumentsForMinors", () => {
    expect(defaultSelectedDocumentIds(documents, "2015-04-10")).toEqual([1, 3]);
    expect(defaultSelectedDocumentIds(documents, "1990-04-10")).toEqual([1]);
  });

  it("marksIncompletePersonalStepAsErrorOnEdit", () => {
    const payload = {
      ...ENROLLMENT_EMPTY_PAYLOAD,
      fullName: "Ana Souza",
      birthDate: "2015-04-10",
      phone: "35999990000",
      isStudent: true,
    };
    expect(
      issuesForEnrollmentStep("personal", payload, documents).length,
    ).toBe(0);
    const statuses = enrollmentStepStatuses(payload, documents);
    expect(statuses["Dados pessoais"]).toBe("complete");
    expect(statuses.Responsável).toBe("error");
  });
});
