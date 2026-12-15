"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { Controller } from "react-hook-form";
import { useState } from "react";

import { FormStageField } from "@/components/forms/FormStageField";
import { IconSelect } from "@/components/shared/IconSelect";
import { createPublicPrivacyRequest } from "@/domains/privacy/api";
import {
  publicPrivacyRequestSchema,
  type PublicPrivacyRequestFormValues,
} from "@/domains/privacy/schemas/privacyRequest.schema";
import { DATA_SUBJECT_REQUEST_TYPE_LABEL } from "@/domains/privacy/types";
import { userFacingError } from "@/lib/userMessages";

const typeOptions = Object.entries(DATA_SUBJECT_REQUEST_TYPE_LABEL).map(
  ([value, label]) => ({ value, label, icon: "contact_mail" }),
);

export function PublicPrivacyRequestForm() {
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<PublicPrivacyRequestFormValues>({
    resolver: zodResolver(publicPrivacyRequestSchema),
    defaultValues: {
      requesterName: "",
      requesterEmail: "",
      requesterPhone: "",
      requestType: "access",
      details: "",
    },
    mode: "onTouched",
  });

  const onSubmit = async (values: PublicPrivacyRequestFormValues) => {
    setError(null);
    setSuccess(null);
    try {
      const created = await createPublicPrivacyRequest({
        requesterName: values.requesterName,
        requesterEmail: values.requesterEmail,
        requesterPhone: values.requesterPhone || undefined,
        requestType: values.requestType,
        details: values.details || undefined,
      });
      setSuccess(
        `Solicitação registrada com protocolo ${created.protocol}. Responderemos em até 15 dias.`,
      );
      form.reset();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível enviar a solicitação."));
    }
  };

  return (
    <FormProvider {...form}>
      <form className="mx-auto max-w-xl space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        {success ? (
          <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            {success}
          </p>
        ) : null}
        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-[color-mix(in_srgb,var(--destructive)_38%,var(--border))] bg-[color-mix(in_srgb,var(--destructive)_12%,var(--card))] p-3 text-sm text-[var(--destructive)]"
          >
            {error}
          </p>
        ) : null}
        <FormStageField name="requesterName" label="Seu nome" />
        <FormStageField name="requesterEmail" label="E-mail" type="email" />
        <FormStageField
          name="requesterPhone"
          label="Telefone"
          optionalMessage="Opcional"
        />
        <Controller
          name="requestType"
          control={form.control}
          render={({ field, fieldState }) => (
            <IconSelect
              label="Tipo de solicitação"
              value={field.value}
              onChange={field.onChange}
              options={typeOptions}
              required
              invalid={Boolean(fieldState.error)}
            />
          )}
        />
        <FormStageField
          name="details"
          label="Detalhes"
          type="textarea"
          rows={5}
          optionalMessage="Opcional"
        />
        <button type="submit" className="btn-primary min-h-11 w-full">
          Enviar solicitação
        </button>
      </form>
    </FormProvider>
  );
}