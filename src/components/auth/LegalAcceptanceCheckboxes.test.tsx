// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LegalAcceptanceCheckboxes } from "./LegalAcceptanceCheckboxes";

vi.mock("./LegalPolicyDocumentPreviewDialog", () => ({
  LegalPolicyDocumentPreviewDialog: () => null,
}));

function Wrapper({ children }: { children: React.ReactNode }) {
  const form = useForm({
    defaultValues: { legalAcceptances: { "DOC-03": false } },
  });
  return <FormProvider {...form}>{children}</FormProvider>;
}

describe("LegalAcceptanceCheckboxes", () => {
  afterEach(() => {
    cleanup();
  });

  it("oferece abrir documento completo em modal quando há versão publicada", () => {
    render(
      <Wrapper>
        <LegalAcceptanceCheckboxes
          policies={[
            {
              code: "DOC-03",
              title: "Termos de Uso do Portal",
              requiredOnSignup: true,
              versionCode: "V1_0_0-2026",
              documentId: 42,
            },
          ]}
        />
      </Wrapper>,
    );
    expect(screen.getByRole("button", { name: "documento completo" })).toBeTruthy();
  });
});