"use client";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import type { EnrollmentDraftPayload } from "@/domains/enrollments/types";

import {
  EMPTY_SELECT_OPTION,
  EnrollmentSelectField,
} from "./EnrollmentSelectField";

export function EnrollmentStudentStep({ readOnly = false }: { readOnly?: boolean }) {
  return (
    <FormStageBlock title="Dados de aluno">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormStageField<EnrollmentDraftPayload>
          name="student.enrollmentDate"
          label="Data de matrícula"
          type="date"
          required
          disabled={readOnly}
        />
        <FormStageField<EnrollmentDraftPayload>
          name="student.classGroup"
          label="Turma"
          disabled={readOnly}
          optionalMessage="Opcional."
        />
        <EnrollmentSelectField
          name="student.level"
          label="Nível"
          required
          disabled={readOnly}
          options={[
            EMPTY_SELECT_OPTION,
            { value: "1", label: "Nível 1", icon: "looks_one" },
            { value: "2", label: "Nível 2", icon: "looks_two" },
            { value: "3", label: "Nível 3", icon: "looks_3" },
            { value: "4", label: "Nível 4", icon: "looks_4" },
            { value: "5", label: "Nível 5", icon: "looks_5" },
          ]}
        />
      </div>
    </FormStageBlock>
  );
}
