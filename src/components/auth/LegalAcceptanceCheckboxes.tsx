"use client";

import { useState } from "react";
import { useFormContext } from "react-hook-form";

import { LegalPolicyDocumentPreviewDialog } from "@/components/auth/LegalPolicyDocumentPreviewDialog";
import { MusicLoader } from "@/components/MusicLoader";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { LEGAL_POLICY_PORTAL_CHECKBOX_VERSION } from "@/domains/privacy/legalPolicyDocumentStatus";
import type { PublicLegalAcceptancePolicy } from "@/domains/privacy/types";

function canPreviewLegalPolicy(policy: PublicLegalAcceptancePolicy): boolean {
  if (policy.documentId != null && policy.documentId > 0) return true;
  const version = policy.versionCode?.trim();
  return Boolean(
    version && version.toLowerCase() !== LEGAL_POLICY_PORTAL_CHECKBOX_VERSION,
  );
}

type LegalAcceptanceCheckboxesProps = {
  policies: PublicLegalAcceptancePolicy[];
  loading?: boolean;
};

export function LegalAcceptanceCheckboxes({
  policies,
  loading = false,
}: LegalAcceptanceCheckboxesProps) {
  const form = useFormContext<{ legalAcceptances: Record<string, boolean> }>();
  const [previewPolicy, setPreviewPolicy] =
    useState<PublicLegalAcceptancePolicy | null>(null);

  if (loading) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-secondary)] p-4">
        <MusicLoader label="Carregando termos…" compact />
      </div>
    );
  }

  if (policies.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card-secondary)] p-4 text-sm text-[var(--muted)]">
        Nenhum documento de aceite está configurado. Procure a secretaria.
      </p>
    );
  }

  return (
    <>
    <fieldset className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card-secondary)] p-4 sm:p-5">
      <legend className="px-1 text-sm font-semibold text-[var(--foreground)]">
        Termos e privacidade
      </legend>
      {policies.map((policy) => {
        const error =
          form.formState.errors.legalAcceptances?.[policy.code]?.message;
        const checked = Boolean(form.watch(`legalAcceptances.${policy.code}`));
        return (
          <div key={policy.code} className="space-y-1">
            <IconCheckbox
              checked={checked}
              onChange={(next) =>
                form.setValue(`legalAcceptances.${policy.code}`, next, {
                  shouldValidate: true,
                  shouldTouch: true,
                })
              }
              label={`Li e aceito: ${policy.title}`}
              icon="gavel"
            />
            {canPreviewLegalPolicy(policy) ? (
              <p className="text-xs text-[var(--muted)]">
                Consulte o{" "}
                <button
                  type="button"
                  className="font-medium text-[var(--primary)] underline underline-offset-2"
                  onClick={() => setPreviewPolicy(policy)}
                >
                  documento completo
                </button>
                .
              </p>
            ) : policy.portalPath ? (
              <p className="text-xs text-[var(--muted)]">
                O texto publicado ainda não está disponível para leitura.
              </p>
            ) : null}
            {error ? (
              <p className="text-sm text-[var(--destructive)]" role="alert">
                {String(error)}
              </p>
            ) : null}
          </div>
        );
      })}
    </fieldset>
    <LegalPolicyDocumentPreviewDialog
      policy={previewPolicy}
      onClose={() => setPreviewPolicy(null)}
    />
    </>
  );
}