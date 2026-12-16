import { describe, expect, it } from "vitest";

import { ENROLLMENT_EMPTY_PAYLOAD } from "../defaults";
import { enrollmentStepsFor } from "../steps";
import {
  enrollmentDocumentsStepSchema,
  enrollmentGuardianStepSchema,
  enrollmentPersonalStepSchema,
  enrollmentRequiredDocumentCreateSchema,
  enrollmentUserStepSchema,
} from "./enrollment.schema";

describe("enrollment schemas", () => {
  it("rejectsPersonalStepWithoutNameAndFlags", () => {
    const result = enrollmentPersonalStepSchema.safeParse({
      ...ENROLLMENT_EMPTY_PAYLOAD,
      fullName: "Maria",
      birthDate: "2014-01-01",
      phone: "35999999999",
    });
    expect(result.success).toBe(false);
  });

  it("acceptsAdultStudentPersonalStep", () => {
    const result = enrollmentPersonalStepSchema.safeParse({
      ...ENROLLMENT_EMPTY_PAYLOAD,
      fullName: "Maria Silva",
      birthDate: "1990-05-10",
      phone: "(35) 99999-0000",
      isStudent: true,
    });
    expect(result.success).toBe(true);
  });

  it("acceptsHyphenatedAndDigitsOnlyCep", () => {
    const base = {
      ...ENROLLMENT_EMPTY_PAYLOAD,
      fullName: "Maria Silva",
      birthDate: "1990-05-10",
      phone: "(35) 99999-0000",
      isStudent: true,
    };
    expect(
      enrollmentPersonalStepSchema.safeParse({
        ...base,
        postalCode: "37240-000",
      }).success,
    ).toBe(true);
    expect(
      enrollmentPersonalStepSchema.safeParse({
        ...base,
        postalCode: "37240000",
      }).success,
    ).toBe(true);
  });

  it("requiresGuardianDataWhenCreatingNewPerson", () => {
    const result = enrollmentGuardianStepSchema.safeParse({
      guardianId: "",
      guardianRelationship: "mae",
      guardian: { fullName: "", birthDate: "", phone: "", email: "" },
    });
    expect(result.success).toBe(false);
  });

  it("requiresSelectedMandatoryDocumentsAndTemplate", () => {
    const schema = enrollmentDocumentsStepSchema(
      [
        {
          id: 1,
          name: "Ficha",
          required: true,
          minorOnly: false,
          active: true,
          templateId: 8,
        },
        {
          id: 3,
          name: "Termo do responsável",
          required: true,
          minorOnly: true,
          active: true,
          templateId: null,
        },
      ],
      "2015-01-01",
    );
    expect(schema.safeParse({ selectedDocumentIds: [1] }).success).toBe(false);
    expect(schema.safeParse({ selectedDocumentIds: [1, 3] }).success).toBe(
      false,
    );
  });

  it("requiresCodeAndNameForRequiredDocumentCreate", () => {
    expect(
      enrollmentRequiredDocumentCreateSchema.safeParse({
        code: "",
        name: "",
        description: "",
        signatureRequired: false,
      }).success,
    ).toBe(false);
  });

  it("requiresAtLeastOneUserRole", () => {
    const result = enrollmentUserStepSchema.safeParse({
      username: "",
      roles: [],
    });
    expect(result.success).toBe(false);
  });
});

describe("enrollmentStepsFor", () => {
  it("includesGuardianForMinorAndSkipsUnusedSteps", () => {
    const steps = enrollmentStepsFor({
      birthDate: "2015-01-01",
      isMusician: false,
      isStudent: true,
      createUser: false,
    });
    expect(steps.map((step) => step.id)).toEqual([
      "personal",
      "guardian",
      "student",
      "documents",
    ]);
  });
});
