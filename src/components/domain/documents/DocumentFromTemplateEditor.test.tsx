// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DocumentFromTemplateEditor } from "./DocumentFromTemplateEditor";

const mockReplace = vi.fn();
const mockBack = vi.fn();
const mockCreateDocumentFromTemplate = vi.fn();
const mockListDocumentCategories = vi.fn();
const mockListDocumentTemplates = vi.fn();
const mockGetDocumentTemplate = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    back: mockBack,
  }),
}));

vi.mock("@/domains/documents/api", () => ({
  createDocumentFromTemplate: (...args: unknown[]) =>
    mockCreateDocumentFromTemplate(...args),
  listDocumentCategories: (...args: unknown[]) =>
    mockListDocumentCategories(...args),
}));

vi.mock("@/domains/documents/templateApi", () => ({
  listDocumentTemplates: (...args: unknown[]) =>
    mockListDocumentTemplates(...args),
  getDocumentTemplate: (...args: unknown[]) => mockGetDocumentTemplate(...args),
  publishedTemplateVersion: (template: { versions?: Array<{ status: string }> }) =>
    template.versions?.find((v) => v.status === "published") ?? null,
}));

vi.mock("./DocumentTipTapEditor", () => ({
  DocumentTipTapEditor: ({
    value,
    onChange,
    label,
  }: {
    value: string;
    onChange: (html: string) => void;
    label?: string;
  }) => (
    <textarea
      aria-label={label ?? "Corpo do documento"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

const SAMPLE_TEMPLATE = {
  id: 10,
  name: "ATA 28 - RESUMO",
  code: "ATA-RESUMO",
  categoryId: 1,
  active: true,
  versions: [
    {
      id: 101,
      status: "published",
      bodyHtml: "<p>Corpo original do template</p>",
      formSchema: null,
    },
  ],
};

describe("DocumentFromTemplateEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockListDocumentTemplates.mockResolvedValue([SAMPLE_TEMPLATE]);
    mockListDocumentCategories.mockResolvedValue([{ id: 1, name: "Ata" }]);
    mockGetDocumentTemplate.mockResolvedValue(SAMPLE_TEMPLATE);
    mockCreateDocumentFromTemplate.mockResolvedValue({ id: 55 });
  });

  it("carrega o corpo do template, permite editar, restaurar e envia o bodyHtml editado ao gerar", async () => {
    render(<DocumentFromTemplateEditor />);

    const selectButton = await screen.findByRole("combobox", {
      name: /Template publicado/i,
    });
    fireEvent.click(selectButton);
    fireEvent.click(await screen.findByRole("option", { name: "ATA 28 - RESUMO" }));

    const bodyEditor = (await screen.findByRole("textbox", {
      name: "Corpo do documento",
    })) as HTMLTextAreaElement;
    expect(bodyEditor.value).toBe("<p>Corpo original do template</p>");

    fireEvent.change(bodyEditor, {
      target: { value: "<p>Corpo editado pelo usuário</p>" },
    });
    expect(bodyEditor.value).toBe("<p>Corpo editado pelo usuário</p>");

    const restoreButton = screen.getByRole("button", {
      name: /Restaurar do template/i,
    });
    fireEvent.click(restoreButton);
    expect(bodyEditor.value).toBe("<p>Corpo original do template</p>");

    fireEvent.change(bodyEditor, {
      target: { value: "<p>Versão final ajustada</p>" },
    });

    const titleInput = screen.getByLabelText(/Título do documento/i);
    fireEvent.change(titleInput, {
      target: { value: "ATA 28 - Editada" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Gerar rascunho" }));

    await waitFor(() => {
      expect(mockCreateDocumentFromTemplate).toHaveBeenCalledWith(
        expect.objectContaining({
          templateId: 10,
          templateVersionId: 101,
          title: "ATA 28 - Editada",
          bodyHtml: "<p>Versão final ajustada</p>",
        }),
      );
    });
  });
});
