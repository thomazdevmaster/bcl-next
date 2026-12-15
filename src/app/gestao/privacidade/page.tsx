"use client";

import { PrivacyRequestsPanel } from "@/components/domain/privacy/PrivacyRequestsPanel";
import { LegalAcceptancePoliciesPanel } from "@/components/domain/privacy/LegalAcceptancePoliciesPanel";
import { GestaoSectionHeader } from "@/components/gestao/GestaoSectionHeader";
import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const privacyTabs = [
  {
    value: "policies",
    label: "Aceites obrigatórios",
    icon: "gavel",
    tabId: "privacy-policies-tab",
    panelId: "privacy-policies-panel",
  },
  {
    value: "requests",
    label: "Solicitações",
    icon: "contact_mail",
    tabId: "privacy-requests-tab",
    panelId: "privacy-requests-panel",
  },
] as const;

type PrivacySection = (typeof privacyTabs)[number]["value"];

export default function GestaoPrivacidadePage() {
  const { roles, permissions } = useAuth();
  const allowed = can(roles, "privacy", "read", permissions);
  const searchParams = useSearchParams();
  const [section, setSection] = useState<PrivacySection>("policies");
  const currentTab =
    privacyTabs.find((item) => item.value === section) ?? privacyTabs[0];

  useEffect(() => {
    const aba = searchParams.get("aba");
    if (aba === "policies" || aba === "aceites") {
      setSection("policies");
    } else if (aba === "requests" || aba === "solicitacoes") {
      setSection("requests");
    }
  }, [searchParams]);

  if (!allowed) {
    return (
      <section className="mx-auto w-full max-w-4xl p-4 sm:p-6">
        <p
          className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted)]"
          role="status"
        >
          Você não tem permissão para acessar o canal LGPD.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl space-y-5 p-4 sm:p-6">
      <GestaoSectionHeader
        eyebrow="Secretaria"
        title="Privacidade"
        description="Políticas de aceite legal com vínculo a documentos publicados e solicitações de titulares (LGPD)."
      />
      <ResponsiveTabs
        label="Seções de privacidade"
        options={privacyTabs}
        value={section}
        onChange={(value) => setSection(value as PrivacySection)}
        className="w-full"
      >
        <div
          id={currentTab.panelId}
          role="tabpanel"
          aria-labelledby={currentTab.tabId}
          className="min-w-0 pt-1 sm:pt-2"
        >
          {section === "requests" ? (
            <PrivacyRequestsPanel />
          ) : (
            <LegalAcceptancePoliciesPanel />
          )}
        </div>
      </ResponsiveTabs>
    </section>
  );
}