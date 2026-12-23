"use client";

import { useFormContext } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import type { AssociateRegistrationPayload } from "@/domains/associates/steps";
import type { CatalogInstrument } from "@/domains/instruments/types";

import { EnrollmentMusicianStep } from "../enrollments/EnrollmentMusicianStep";
import { EnrollmentStudentStep } from "../enrollments/EnrollmentStudentStep";
import { EnrollmentUserStep } from "../enrollments/EnrollmentUserStep";

type Props = {
  instruments: CatalogInstrument[];
  allowExtraRoles: boolean;
  readOnly?: boolean;
};

export function AssociateRegistrationProfilesStep({
  instruments,
  allowExtraRoles,
  readOnly = false,
}: Props) {
  const form = useFormContext<AssociateRegistrationPayload>();
  const isMusician = form.watch("isMusician");
  const isStudent = form.watch("isStudent");
  const createUser = form.watch("createUser");

  return (
    <div className="space-y-6">
      <FormStageBlock
        title="Perfis e acesso"
        description="Marque o que se aplica a esta pessoa. Ao avançar, músico, aluno e usuário são gravados no cadastro."
      >
        <ul className="grid gap-3">
          <ProfileFlag
            name="isMusician"
            label="Músico"
            icon="music_note"
            checked={isMusician}
            disabled={readOnly}
            onChange={(next) => form.setValue("isMusician", next, { shouldDirty: true })}
          />
          <ProfileFlag
            name="isStudent"
            label="Aluno"
            icon="school"
            checked={isStudent}
            disabled={readOnly}
            onChange={(next) => form.setValue("isStudent", next, { shouldDirty: true })}
          />
          <ProfileFlag
            name="createUser"
            label="Usuário do sistema"
            icon="manage_accounts"
            checked={createUser}
            disabled={readOnly}
            onChange={(next) => form.setValue("createUser", next, { shouldDirty: true })}
          />
        </ul>
      </FormStageBlock>
      {isMusician ? <EnrollmentMusicianStep instruments={instruments} readOnly={readOnly} /> : null}
      {isStudent ? <EnrollmentStudentStep readOnly={readOnly} /> : null}
      {createUser ? (
        <EnrollmentUserStep
          variant="associate-secretary"
          allowExtraRoles={allowExtraRoles}
          readOnly={readOnly}
        />
      ) : null}
    </div>
  );
}

function ProfileFlag({
  name,
  label,
  icon,
  checked,
  disabled,
  onChange,
}: {
  name: string;
  label: string;
  icon: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <li>
      <FormFieldValidationShell
        label={label}
        name={name}
        value={checked ? "true" : ""}
        state={checked ? "valid" : "warning"}
        renderControl={() => (
          <IconCheckbox
            checked={checked}
            icon={icon}
            label={label}
            disabled={disabled}
            onChange={onChange}
          />
        )}
      />
    </li>
  );
}