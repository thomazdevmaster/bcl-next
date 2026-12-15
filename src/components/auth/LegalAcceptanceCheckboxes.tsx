"use client";

import Link from "next/link";
import { useFormContext } from "react-hook-form";

import { IconCheckbox } from "@/components/shared/IconCheckbox";

type LegalAcceptanceCheckboxesProps = {
  acceptTermsName?: "acceptTerms";
  acceptPrivacyName?: "acceptPrivacy";
};

export function LegalAcceptanceCheckboxes({
  acceptTermsName = "acceptTerms",
  acceptPrivacyName = "acceptPrivacy",
}: LegalAcceptanceCheckboxesProps) {
  const form = useFormContext<Record<string, boolean>>();
  const termsError = form.formState.errors[acceptTermsName]?.message;
  const privacyError = form.formState.errors[acceptPrivacyName]?.message;

  return (
    <fieldset className="space-y-3 rounded-xl border border-[var(--border)] p-4">
      <legend className="px-1 text-sm font-semibold text-[var(--foreground)]">
        Termos e privacidade
      </legend>
      <IconCheckbox
        checked={Boolean(form.watch(acceptTermsName))}
        onChange={(checked) =>
          form.setValue(acceptTermsName, checked, {
            shouldValidate: true,
            shouldTouch: true,
          })
        }
        label="Li e aceito os Termos de Uso do portal."
        icon="gavel"
      />
      <p className="text-xs text-[var(--muted)]">
        Consulte os{" "}
        <Link href="/termos" className="font-medium underline">
          Termos de Uso
        </Link>
        .
      </p>
      {termsError ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {String(termsError)}
        </p>
      ) : null}
      <IconCheckbox
        checked={Boolean(form.watch(acceptPrivacyName))}
        onChange={(checked) =>
          form.setValue(acceptPrivacyName, checked, {
            shouldValidate: true,
            shouldTouch: true,
          })
        }
        label="Li e aceito a Política de Privacidade."
        icon="policy"
      />
      <p className="text-xs text-[var(--muted)]">
        Consulte a{" "}
        <Link href="/privacidade" className="font-medium underline">
          Política de Privacidade
        </Link>
        .
      </p>
      {privacyError ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {String(privacyError)}
        </p>
      ) : null}
    </fieldset>
  );
}