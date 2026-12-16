// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  EnrollmentDraftPayload,
  EnrollmentGeneratedDocument,
  EnrollmentRequiredDocument,
} from "@/domains/enrollments/types";
import { ENROLLMENT_EMPTY_PAYLOAD } from "@/domains/enrollments/defaults";

import { EnrollmentDocumentsStep } from "./EnrollmentDocumentsStep";

const mockPreview = vi.fn();
const mockGenerate = vi.fn();
const mockRegenerate = vi.fn();
const mockZip = vi.fn();
const mockPrint = vi.fn();
const mockUpload = vi.fn();
const mockDownload = vi.fn();
const mockPrintBlob = vi.fn();

vi.mock("@/domains/enrollments/api", () => ({
  previewEnrollmentDocument: (...args: unknown[]) => mockPreview(...args),
  generateEnrollmentDocument: (...args: unknown[]) => mockGenerate(...args),
  regenerateEnrollmentDocument: (...args: unknown[]) => mockRegenerate(...args),
  downloadEnrollmentDocumentsZip: (...args: unknown[]) => mockZip(...args),
  printEnrollmentDocuments: (...args: unknown[]) => mockPrint(...args),
  uploadSignedEnrollmentDocument: (...args: unknown[]) => mockUpload(...args),
}));

vi.mock("./enrollmentDownload", () => ({
  downloadEnrollmentFile: (...args: unknown[]) => mockDownload(...args),
  fetchEnrollmentBlob: vi.fn(),
  printPdfBlob: (...args: unknown[]) => mockPrintBlob(...args),
  triggerBlobDownload: vi.fn(),
  enrollmentDownloadFilename: (name: string) => name,
}));

vi.mock("@/components/domain/documents/DocumentTipTapEditor", () => ({
  DocumentTipTapEditor: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <textarea
      aria-label="Texto do documento"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

const documents: EnrollmentRequiredDocument[] = [
  {
    id: 1,
    code: "ficha",
    name: "Ficha de inscrição",
    required: true,
    signatureRequired: true,
    minorOnly: false,
    active: true,
    sortOrder: 10,
    templateId: 8,
  },
  {
    id: 2,
    code: "imagem",
    name: "Autorização de imagem",
    required: false,
    signatureRequired: false,
    minorOnly: false,
    active: true,
    sortOrder: 20,
    templateId: 9,
  },
];

function Harness({
  generated = [],
  readOnly = false,
}: {
  generated?: EnrollmentGeneratedDocument[];
  readOnly?: boolean;
}) {
  const form = useForm<EnrollmentDraftPayload>({
    defaultValues: {
      ...ENROLLMENT_EMPTY_PAYLOAD,
      birthDate: "1990-01-01",
      selectedDocumentIds: [1],
    },
  });
  return (
    <FormProvider {...form}>
      <EnrollmentDocumentsStep
        enrollmentId={4}
        documents={documents}
        generated={generated}
        readOnly={readOnly}
        onGenerated={vi.fn()}
        onEnsureSaved={async () => 4}
      />
    </FormProvider>
  );
}

describe("EnrollmentDocumentsStep", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
    };
    window.matchMedia = (query: string) =>
      ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList;
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("showsPendingActionsBeforeGeneration", () => {
    render(<Harness />);
    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Visualizar" }).length).toBe(2);
    expect(screen.getAllByRole("button", { name: "Editar texto" }).length).toBe(2);
    expect(screen.getAllByRole("button", { name: "Gerar documento" }).length).toBe(2);
    expect(screen.queryByRole("button", { name: "Baixar" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Baixar todos selecionados" }),
    ).toBeNull();
  });

  it("showsGeneratedActionsAndBulkButtonsWhenSelected", async () => {
    mockPrint.mockResolvedValue(new Blob(["pdf"], { type: "application/pdf" }));
    render(
      <Harness
        generated={[
          {
            requiredDocumentId: 1,
            documentId: 99,
            fileUrl: "/documents/99/file",
            name: "Ficha de inscrição",
            versionCode: "1.0.0",
          },
        ]}
      />,
    );
    expect(screen.getByText("Gerado")).toBeTruthy();
    expect(screen.getByText("1.0.0")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Enviar documento assinado" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Editar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Baixar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Imprimir" })).toBeTruthy();

    fireEvent.click(
      screen.getByRole("checkbox", { name: "Selecionar Ficha de inscrição" }),
    );
    expect(
      screen.getByRole("button", { name: "Baixar todos selecionados" }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Imprimir todos selecionados" }),
    );
    await waitFor(() => {
      expect(mockPrint).toHaveBeenCalledWith(4, [1]);
    });
  });

  it("downloadsSelectedDocumentsAsZip", async () => {
    mockZip.mockResolvedValue(new Blob(["zip"], { type: "application/zip" }));
    render(
      <Harness
        generated={[
          {
            requiredDocumentId: 1,
            documentId: 99,
            fileUrl: "/documents/99/file",
            name: "Ficha de inscrição",
            versionCode: "1.0.0",
          },
        ]}
      />,
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Selecionar Ficha de inscrição" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Baixar todos selecionados" }),
    );
    await waitFor(() => {
      expect(mockZip).toHaveBeenCalledWith(4, [1]);
    });
  });

  it("uploadsSignedImageAndMarksDocumentSigned", async () => {
    mockUpload.mockResolvedValue({
      requiredDocumentId: 1,
      documentId: 99,
      fileUrl: "/documents/99/file",
      versionCode: "1.0.1",
      signed: true,
      signedFilename: "assinatura-teste.png",
    });
    render(
      <Harness
        generated={[
          {
            requiredDocumentId: 1,
            documentId: 99,
            fileUrl: "/documents/99/file",
            name: "Ficha de inscrição",
            versionCode: "1.0.0",
          },
        ]}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Enviar documento assinado" }),
    );
    const file = new File(["png"], "assinatura-teste.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText("Arquivo assinado"), {
      target: { files: [file] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar arquivo" }));
    await waitFor(() => {
      expect(mockUpload).toHaveBeenCalledWith(4, 1, file);
    });
  });

  it("regeneratesANewVersionWhenEditingGeneratedText", async () => {
    mockPreview.mockResolvedValue({
      html: "<p>ok</p>",
      bodyHtml: "<p>ok</p>",
      templateBodyHtml: "<p>template</p>",
    });
    mockRegenerate.mockResolvedValue({
      requiredDocumentId: 1,
      documentId: 99,
      fileUrl: "/documents/99/file",
      versionCode: "1.1.0",
    });
    render(
      <Harness
        generated={[
          {
            requiredDocumentId: 1,
            documentId: 99,
            fileUrl: "/documents/99/file",
            versionCode: "1.0.0",
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    expect(await screen.findByRole("button", { name: "Salvar e gerar nova versão" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Salvar e gerar nova versão" }));
    await waitFor(() => {
      expect(mockRegenerate).toHaveBeenCalled();
    });
  });

  it("hidesSignedUploadWhenDocumentDoesNotRequireSignature", () => {
    render(
      <Harness
        generated={[
          {
            requiredDocumentId: 2,
            documentId: 100,
            fileUrl: "/documents/100/file",
            name: "Autorização de imagem",
            versionCode: "1.0.0",
          },
        ]}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Enviar documento assinado" }),
    ).toBeNull();
    expect(screen.getByRole("button", { name: "Baixar" })).toBeTruthy();
  });

  it("hidesSignedUploadWhenEnrollmentIsReadOnly", () => {
    render(
      <Harness
        readOnly
        generated={[
          {
            requiredDocumentId: 1,
            documentId: 99,
            fileUrl: "/documents/99/file",
            name: "Ficha de inscrição",
            versionCode: "1.0.0",
          },
        ]}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Enviar documento assinado" }),
    ).toBeNull();
  });
});
