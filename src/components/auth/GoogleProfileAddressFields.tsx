"use client";

import { useFormContext } from "react-hook-form";

import { FormStageField } from "@/components/forms/FormStageField";
import { StructuredAddressFields } from "@/components/forms/StructuredAddressFields";
import { formatCpf } from "@/domains/people/types";
import type { GoogleCompletionFormValues } from "@/domains/users/schemas/google-completion.schema";

export function GoogleProfileAddressFields() {
  const { getValues } = useFormContext<GoogleCompletionFormValues>();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormStageField<GoogleCompletionFormValues>
          name="cpf"
          label="CPF"
          required={false}
          optionalMessage="Opcional neste passo."
          placeholder="000.000.000-00"
          formatValue={formatCpf}
          infoMessage="Se informar, use um CPF válido."
        />
        <FormStageField<GoogleCompletionFormValues>
          name="rg"
          label="RG"
          required={false}
          optionalMessage="Opcional neste passo."
          placeholder="Número do RG"
          formatValue={(value) =>
            value.toLocaleUpperCase("pt-BR").replace(/[^A-Z0-9]/g, "").slice(0, 14)
          }
          infoMessage="Se informar, use de 5 a 14 caracteres."
        />
      </div>

      <StructuredAddressFields<GoogleCompletionFormValues>
        allOptional={false}
        onFieldsChange={() => {
          void getValues();
        }}
      />
    </div>
  );
}