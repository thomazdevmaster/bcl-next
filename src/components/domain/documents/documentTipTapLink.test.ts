// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  applyDocumentLink,
  createDocumentLinkNormalizeExtension,
  currentDocumentLinkDraft,
  removeDocumentLink,
} from "./documentTipTapLink";

function createEditor(content: string) {
  return new Editor({
    element: document.createElement("div"),
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          markdownLinks: true,
          defaultProtocol: "https",
        },
      }),
      createDocumentLinkNormalizeExtension(),
    ],
    content,
  });
}

describe("documentTipTapLink", () => {
  let editor: Editor | undefined;

  afterEach(() => {
    editor?.destroy();
    editor = undefined;
  });

  it("lê o texto selecionado quando ainda não há link", () => {
    editor = createEditor("<p>clique aqui no portal</p>");
    editor.commands.setTextSelection({ from: 1, to: 12 });
    expect(currentDocumentLinkDraft(editor)).toEqual({
      text: "clique aqui",
      href: "",
      editing: false,
    });
  });

  it("aplica texto visível e completa o domínio sem protocolo", () => {
    editor = createEditor("<p>antes</p>");
    editor.commands.setTextSelection({ from: 1, to: 6 });
    applyDocumentLink(editor, "clique aqui", "google.com");
    const html = editor.getHTML();
    expect(html).toContain('href="https://google.com"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain(">clique aqui</a>");
    expect(html).not.toContain(">google.com</a>");
  });

  it("normaliza href de markdown digitado no editor", () => {
    editor = createEditor("<p></p>");
    editor.commands.setContent(
      '<p><a href="google.com" target="_self">clique aqui</a></p>',
    );
    const html = editor.getHTML();
    expect(html).toContain('href="https://google.com"');
    expect(html).toContain('target="_blank"');
    expect(html).not.toContain('target="_self"');
    expect(editor.getText()).toBe("clique aqui");
  });

  it("lê e remove o link ativo", () => {
    editor = createEditor(
      '<p>Veja <a href="https://bandacarmelitana.org">a sede</a>.</p>',
    );
    editor.commands.setTextSelection(8);
    expect(currentDocumentLinkDraft(editor)).toEqual({
      text: "a sede",
      href: "https://bandacarmelitana.org",
      editing: true,
    });
    removeDocumentLink(editor);
    expect(editor.isActive("link")).toBe(false);
    expect(editor.getText()).toContain("a sede");
    expect(editor.getHTML()).not.toContain("bandacarmelitana.org");
  });
});

describe("documentTipTapLink mocks", () => {
  it("usa insertContentAt no intervalo selecionado", () => {
    const chainApi = {
      focus: vi.fn(),
      extendMarkRange: vi.fn(),
      insertContent: vi.fn(),
      insertContentAt: vi.fn(),
      unsetLink: vi.fn(),
      run: vi.fn(() => true),
    };
    chainApi.focus.mockReturnValue(chainApi);
    chainApi.extendMarkRange.mockReturnValue(chainApi);
    chainApi.insertContent.mockReturnValue(chainApi);
    chainApi.insertContentAt.mockReturnValue(chainApi);
    chainApi.unsetLink.mockReturnValue(chainApi);
    const editor = {
      isActive: vi.fn(() => false),
      getAttributes: vi.fn(() => ({ href: "" })),
      commands: { extendMarkRange: vi.fn(), setTextSelection: vi.fn() },
      state: {
        selection: { from: 4, to: 12, empty: false },
        doc: { textBetween: vi.fn(() => "clique aqui") },
      },
      chain: vi.fn(() => chainApi),
    };

    applyDocumentLink(editor as never, "clique aqui", "google.com");
    expect(chainApi.insertContentAt).toHaveBeenCalledWith(
      { from: 4, to: 12 },
      {
        type: "text",
        text: "clique aqui",
        marks: [
          {
            type: "link",
            attrs: {
              href: "https://google.com",
              target: "_blank",
              rel: "noopener noreferrer",
            },
          },
        ],
      },
    );
  });
});
