import { Extension } from "@tiptap/core";
import { Color } from "@tiptap/extension-color";
import { FontFamily } from "@tiptap/extension-font-family";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import StarterKit from "@tiptap/starter-kit";
import { ImagePlus } from "tiptap-image-plus";
import { PAGE_SIZES, PaginationPlus } from "tiptap-pagination-plus";
import {
  TableCellPlus,
  TableHeaderPlus,
  TablePlus,
  TableRowPlus,
} from "tiptap-table-plus";

import { createDocumentLinkNormalizeExtension } from "./documentTipTapLink";

export const DOCUMENT_PAGE_SIZES = PAGE_SIZES;

export const TEMPLATE_VARIABLE_SUGGESTIONS = [
  "instituicao.nome",
  "instituicao.cnpj",
  "instituicao.endereco",
  "documento.titulo",
  "documento.codigo",
  "documento.versao",
  "documento.dataEmissao",
  "pessoa.nome",
  "responsavel.nome",
  "form.nome",
] as const;

export const FONT_SIZE_OPTIONS = [
  "8pt",
  "9pt",
  "10pt",
  "11pt",
  "12pt",
  "14pt",
  "16pt",
  "18pt",
  "20pt",
  "24pt",
  "28pt",
  "36pt",
] as const;

export const LINE_HEIGHT_OPTIONS = [
  { value: "1", label: "1,0" },
  { value: "1.15", label: "1,15" },
  { value: "1.3", label: "1,3" },
  { value: "1.5", label: "1,5" },
  { value: "1.75", label: "1,75" },
  { value: "2", label: "2,0" },
] as const;

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (fontSize: string) => ReturnType;
      unsetFontSize: () => ReturnType;
    };
    lineHeight: {
      setLineHeight: (lineHeight: string) => ReturnType;
      unsetLineHeight: () => ReturnType;
    };
  }
}

const FontSizeExtension = Extension.create({
  name: "fontSize",
  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element: HTMLElement) =>
              element.style.fontSize || null,
            renderHTML: (attributes: { fontSize?: string | null }) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setFontSize:
        (fontSize: string) =>
        ({ chain }) =>
          chain().setMark("textStyle", { fontSize }).run(),
      unsetFontSize:
        () =>
        ({ chain }) =>
          chain()
            .setMark("textStyle", { fontSize: null })
            .removeEmptyTextStyle()
            .run(),
    };
  },
});

const LineHeightExtension = Extension.create({
  name: "lineHeight",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          lineHeight: {
            default: null,
            parseHTML: (element: HTMLElement) =>
              element.style.lineHeight || null,
            renderHTML: (attributes: { lineHeight?: string | null }) => {
              if (!attributes.lineHeight) return {};
              return { style: `line-height: ${attributes.lineHeight}` };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setLineHeight:
        (lineHeight: string) =>
        ({ commands }) => {
          const appliedParagraph = commands.updateAttributes("paragraph", {
            lineHeight,
          });
          const appliedHeading = commands.updateAttributes("heading", {
            lineHeight,
          });
          return appliedParagraph || appliedHeading;
        },
      unsetLineHeight:
        () =>
        ({ commands }) => {
          const resetParagraph = commands.resetAttributes(
            "paragraph",
            "lineHeight",
          );
          const resetHeading = commands.resetAttributes(
            "heading",
            "lineHeight",
          );
          return resetParagraph || resetHeading;
        },
    };
  },
});

export type DocumentImageLayout =
  | "wrap-right"
  | "wrap-left"
  | "center"
  | "left"
  | "right";

function imageLayoutStyle(layout: DocumentImageLayout, width?: string): string {
  const widthCss = width ? `width: ${width};` : "";
  switch (layout) {
    case "wrap-right":
      return `${widthCss} float: left; margin: 0 16px 8px 0; display: block;`.trim();
    case "wrap-left":
      return `${widthCss} float: right; margin: 0 0 8px 16px; display: block;`.trim();
    case "left":
      return `${widthCss} display: block; margin: 8px auto 8px 0; float: none;`.trim();
    case "right":
      return `${widthCss} display: block; margin: 8px 0 8px auto; float: none;`.trim();
    case "center":
    default:
      return `${widthCss} display: block; margin: 8px auto; float: none;`.trim();
  }
}

const DocumentImagePlus = ImagePlus.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      layout: {
        default: "center" as DocumentImageLayout,
        parseHTML: (element: HTMLElement) => {
          const explicit = element.getAttribute("data-layout");
          if (
            explicit === "wrap-right" ||
            explicit === "wrap-left" ||
            explicit === "center" ||
            explicit === "left" ||
            explicit === "right"
          ) {
            return explicit;
          }
          if (element.style.float === "left") return "wrap-right";
          if (element.style.float === "right") return "wrap-left";
          return "center";
        },
        renderHTML: (attributes: {
          layout?: DocumentImageLayout;
          width?: string;
        }) => {
          const layout = attributes.layout ?? "center";
          return {
            "data-layout": layout,
            style: imageLayoutStyle(layout, attributes.width),
          };
        },
      },
    };
  },
});

const DocumentTablePlus = TablePlus.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      borderless: {
        default: false,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute("data-borderless") === "true",
        renderHTML: (attributes: { borderless?: boolean }) =>
          attributes.borderless ? { "data-borderless": "true" } : {},
      },
    };
  },
  addNodeView() {
    const parentNodeView = this.parent?.();
    if (!parentNodeView) return null;
    return (props) => {
      const view = parentNodeView(props);
      const syncBorderless = (node: typeof props.node) => {
        const tableEl =
          view.contentDOM instanceof HTMLElement
            ? view.contentDOM
            : view.dom.querySelector("table");
        if (tableEl instanceof HTMLElement) {
          if (node.attrs.borderless) {
            tableEl.setAttribute("data-borderless", "true");
          } else {
            tableEl.removeAttribute("data-borderless");
          }
        }
      };
      syncBorderless(props.node);
      const originalUpdate = view.update?.bind(view);
      view.update = (node, decorations, innerDecorations) => {
        const result = originalUpdate
          ? originalUpdate(node, decorations, innerDecorations)
          : true;
        if (result) {
          syncBorderless(node);
        }
        return result;
      };
      return view;
    };
  },
});

export type DocumentTipTapHeaderFooter = {
  headerHtml?: string;
  footerHtml?: string;
  mode?: "body" | "header";
};

export function createDocumentTipTapExtensions(
  options: DocumentTipTapHeaderFooter = {},
) {
  const mode = options.mode ?? "body";
  const a4 = PAGE_SIZES.A4;
  const base = [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      link: {
        openOnClick: false,
        markdownLinks: true,
        defaultProtocol: "https",
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
        },
      },
    }),
    createDocumentLinkNormalizeExtension(),
    TextStyle,
    FontSizeExtension,
    LineHeightExtension,
    Color,
    FontFamily.configure({
      types: ["textStyle"],
    }),
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    DocumentImagePlus.configure({
      inline: false,
      allowBase64: true,
      containerStyle: {
        background: "transparent",
        padding: "0",
        borderRadius: "0",
      },
    }),
    DocumentTablePlus.configure({
      resizable: true,
      HTMLAttributes: {
        class: "document-tiptap-table",
      },
    }),
    TableRowPlus,
    TableHeaderPlus,
    TableCellPlus,
    Placeholder.configure({
      placeholder:
        mode === "header"
          ? "Monte o cabeçalho (altura máxima de 3 cm). Insira logotipo, título ou variáveis…"
          : "Escreva o documento… Use a barra para formatar, inserir link, imagem, tabela, variáveis ou listas repetíveis. Também vale [texto](google.com).",
    }),
  ];

  if (mode === "header") {
    return base;
  }

  return [
    ...base,
    PaginationPlus.configure({
      pageHeight: a4.pageHeight,
      pageWidth: a4.pageWidth,
      pageGap: 24,
      pageGapBorderSize: 1,
      pageGapBorderColor: "#d4d4d4",
      pageBreakBackground: "#f5f5f5",
      marginTop: a4.marginTop,
      marginBottom: a4.marginBottom,
      marginLeft: a4.marginLeft,
      marginRight: a4.marginRight,
      contentMarginTop: 8,
      contentMarginBottom: 8,
      headerLeft: options.headerHtml || "",
      headerRight: "",
      footerLeft: options.footerHtml || "",
      footerRight: "",
    }),
  ];
}
