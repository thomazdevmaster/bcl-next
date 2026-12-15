"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { LegalAcceptanceCheckboxes } from "@/components/auth/LegalAcceptanceCheckboxes";
import { MusicLoader } from "@/components/MusicLoader";
import { DestructiveAlert } from "@/components/shared/DestructiveAlert";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { InfoCallout } from "@/components/shared/InfoCallout";
import { listPendingLegalAcceptances } from "@/domains/privacy/api";
import { recordLegalAcceptancesForPolicies } from "@/domains/privacy/legalAcceptanceFlow";
import {
  buildLegalAcceptancesSchema,
  emptyLegalAcceptanceValues,
} from "@/domains/privacy/schemas/legalAcceptance.schema";
import type { PublicLegalAcceptancePolicy } from "@/domains/privacy/types";
import { userFacingError } from "@/lib/userMessages";

type LegalReacceptanceDialogProps = {
  open: boolean;
  onResolved: () => void;
};

export function LegalReacceptanceDialog({
  open,
  onResolved,
}: LegalReacceptanceDialogProps) {
  const [policies, setPolicies] = useState<PublicLegalAcceptancePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const codes = useMemo(() => policies.map((item) => item.code), [policies]);
  const schema = useMemo(
    () => buildLegalAcceptancesSchema(codes),
    [codes],
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: emptyLegalAcceptanceValues(codes),
    mode: "onTouched",
  });

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    void listPendingLegalAcceptances()
      .then((rows) => {
        if (!active) return;
        setPolicies(rows);
        form.reset(emptyLegalAcceptanceValues(rows.map((item) => item.code)));
      })
      .catch((caught) => {
        if (!active) return;
        setError(userFacingError(caught, "Não foi possível carregar aceites pendentes."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, form]);

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setSubmitting(true);
    setError(null);
    try {
      const acceptedCodes = new Set(
        Object.entries(values.legalAcceptances)
          .filter(([, granted]) => granted)
          .map(([code]) => code),
      );
      const toRecord = policies.filter((item) => acceptedCodes.has(item.code));
      await recordLegalAcceptancesForPolicies(toRecord);
      onResolved();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível registrar os aceites."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EntityDialog
      open={open}
      title="Atualização dos termos"
      onClose={() => undefined}
      closeOnBackdropClick={false}
      confirmBeforeClose={false}
    >
      <InfoCallout>
        Publicamos uma nova versão de documentos legais. Revise e aceite para continuar
        usando o portal.
      </InfoCallout>
      <FormProvider {...form}>
        <form className="mt-4 space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <LegalAcceptanceCheckboxes policies={policies} loading={loading} />
          {error ? <DestructiveAlert>{error}</DestructiveAlert> : null}
          <button
            type="submit"
            className="btn-primary min-h-11 w-full px-4"
            disabled={submitting || loading || policies.length === 0}
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <MusicLoader compact />
                Registrando…
              </span>
            ) : (
              "Confirmar aceites"
            )}
          </button>
        </form>
      </FormProvider>
    </EntityDialog>
  );
}