"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { normalizeDocumentHref } from "@/domains/documents/documentLink";
import { listDocumentGlobalVariables } from "@/domains/documents/globalVariableApi";
import type { DocumentLinkFormValues } from "@/domains/documents/schemas/documentLink.schema";

import { DocumentLinkDialog } from "./DocumentLinkDialog";
import {
  createDocumentTipTapExtensions,
  DOCUMENT_PAGE_SIZES,
  FONT_SIZE_OPTIONS,
  LINE_HEIGHT_OPTIONS,
  TEMPLATE_VARIABLE_SUGGESTIONS,
  type DocumentImageLayout,
} from "./documentTipTapExtensions";
import {
  applyDocumentLink,
  currentDocumentLinkDraft,
  removeDocumentLink,
} from "./documentTipTapLink";

const IMAGE_LAYOUT_OPTIONS: Array<{
  value: DocumentImageLayout;
  label: string;
  icon: string;
}> = [
  { value: "wrap-right", label: "Texto à direita", icon: "format_indent_increase" },
  { value: "wrap-left", label: "Texto à esquerda", icon: "format_indent_decrease" },
  { value: "center", label: "Centralizada", icon: "format_align_center" },
  { value: "left", label: "Esquerda", icon: "format_align_left" },
  { value: "right", label: "Direita", icon: "format_align_right" },
];

const IMAGE_WIDTH_PRESETS = ["25%", "40%", "60%", "100%"] as const;

const MAX_HEADER_HEIGHT_PX = 114; // ~3cm at 96dpi

type DocumentTipTapEditorProps = {
  value: string;
  onChange: (html: string) => void;
  mode?: "body" | "header";
  headerPreviewText?: string;
  footerPreviewText?: string;
  disabled?: boolean;
  label?: string;
  onInsertListBlock?: (listKey: string) => void;
};

type ToolbarButtonProps = {
  label: string;
  icon: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

function ToolbarButton({
  label,
  icon,
  active = false,
  disabled = false,
  onClick,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-2 text-[var(--foreground)] hover:bg-[var(--app-bar-hover-bg)] disabled:opacity-40 ${
        active ? "bg-[var(--color-brand)] text-[var(--color-ink)]" : ""
      }`}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="material-icons text-[20px]" aria-hidden>
        {icon}
      </span>
    </button>
  );
}

function ToolbarDivider() {
  return <span className="mx-1 h-6 w-px bg-[var(--border)]" aria-hidden />;
}

function insertVariable(editor: Editor, variable: string) {
  editor.chain().focus().insertContent(`{{${variable}}}`).run();
}

function insertRepeatableListSnippet(editor: Editor, listKey = "assinantes") {
  const snippet = `<p>{{#each ${listKey}}}</p><p>{{@number}}. <strong>{{nome}}</strong> — {{cargo}} — CPF: {{cpf}}</p><p>{{/each}}</p>`;
  editor.chain().focus().insertContent(snippet).run();
}

function addImageFromFile(editor: Editor, file: File) {
  const reader = new FileReader();
  reader.onload = () => {
    const src = typeof reader.result === "string" ? reader.result : null;
    if (!src) return;
    editor.chain().focus().setImage({ src, alt: file.name }).run();
  };
  reader.readAsDataURL(file);
}

export function DocumentTipTapEditor({
  value,
  onChange,
  mode = "body",
  headerPreviewText = "",
  footerPreviewText = "",
  disabled = false,
  label = mode === "header" ? "Conteúdo do cabeçalho" : "Corpo do documento",
  onInsertListBlock,
}: DocumentTipTapEditorProps) {
  const labelId = useId();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const headerBoxRef = useRef<HTMLDivElement>(null);
  const skipNextUpdate = useRef(false);
  const [headerOverflow, setHeaderOverflow] = useState(false);
  const [tablePanelOpen, setTablePanelOpen] = useState(false);
  const [tableRows, setTableRows] = useState(2);
  const [tableCols, setTableCols] = useState(2);
  const [tableBorderless, setTableBorderless] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState({
    text: "",
    href: "",
    editing: false,
  });
  const [globalVariableKeys, setGlobalVariableKeys] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void listDocumentGlobalVariables()
      .then((rows) => {
        if (!cancelled) {
          setGlobalVariableKeys(rows.map((item) => item.key));
        }
      })
      .catch(() => {
        /* fallback para TEMPLATE_VARIABLE_SUGGESTIONS */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const builtInVariableKeys = TEMPLATE_VARIABLE_SUGGESTIONS.filter(
    (key) => !globalVariableKeys.includes(key),
  );

  const isHeaderMode = mode === "header";

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: createDocumentTipTapExtensions({
      mode,
      headerHtml: headerPreviewText,
      footerHtml: footerPreviewText,
    }),
    content: value || "<p></p>",
    editorProps: {
      attributes: {
        class: isHeaderMode
          ? "document-tiptap-prose focus:outline-none min-h-[2cm] text-[13px] leading-snug"
          : "document-tiptap-prose focus:outline-none min-h-[40rem] text-[15px] leading-relaxed",
        "aria-labelledby": labelId,
      },
    },
    onUpdate: ({ editor: current }) => {
      skipNextUpdate.current = true;
      onChange(current.getHTML());
      if (isHeaderMode && headerBoxRef.current) {
        setHeaderOverflow(
          headerBoxRef.current.scrollHeight > MAX_HEADER_HEIGHT_PX + 2,
        );
      }
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [disabled, editor]);

  useEffect(() => {
    if (!editor) return;
    if (skipNextUpdate.current) {
      skipNextUpdate.current = false;
      return;
    }
    const current = editor.getHTML();
    if (value !== current) {
      editor.commands.setContent(value || "<p></p>", { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    if (!editor || isHeaderMode) return;
    editor
      .chain()
      .updateHeaderContent(headerPreviewText || "", "")
      .updateFooterContent(footerPreviewText || "", "")
      .run();
  }, [editor, isHeaderMode, footerPreviewText, headerPreviewText]);

  useEffect(() => {
    if (!editor || isHeaderMode) return;
    editor.chain().focus().updatePageSize(DOCUMENT_PAGE_SIZES.A4).run();
  }, [editor, isHeaderMode]);

  const onPickImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !editor) return;
    addImageFromFile(editor, file);
  };

  const openLinkDialog = () => {
    if (!editor || disabled) return;
    setLinkDraft(currentDocumentLinkDraft(editor));
    setLinkOpen(true);
  };

  const submitLink = (values: DocumentLinkFormValues) => {
    if (!editor) return;
    const href = normalizeDocumentHref(values.href);
    if (!href) return;
    applyDocumentLink(editor, values.text.trim(), href);
    setLinkOpen(false);
  };

  const insertConfiguredTable = () => {
    if (!editor) return;
    const rows = Math.max(1, Math.min(30, Number(tableRows) || 2));
    const cols = Math.max(1, Math.min(12, Number(tableCols) || 2));
    editor
      .chain()
      .focus()
      .insertTable({ rows, cols, withHeaderRow: false })
      .updateAttributes("table", { borderless: tableBorderless })
      .run();
    setTablePanelOpen(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p id={labelId} className="text-sm font-medium text-[var(--foreground)]">
          {label}
        </p>
        <p className="text-xs text-[var(--muted)]">
          {isHeaderMode
            ? "Altura máxima de 3 cm (o excedente é cortado no PDF)"
            : "Folha A4 com paginação automática"}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {editor ? (
          <div
            className="flex flex-wrap items-center gap-0.5 border-b border-[var(--border)] bg-[var(--muted)]/30 p-2"
            role="toolbar"
            aria-label="Formatação do documento"
          >
            <ToolbarButton
              label="Negrito"
              icon="format_bold"
              active={editor.isActive("bold")}
              disabled={disabled}
              onClick={() => editor.chain().focus().toggleBold().run()}
            />
            <ToolbarButton
              label="Itálico"
              icon="format_italic"
              active={editor.isActive("italic")}
              disabled={disabled}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            />
            <ToolbarButton
              label="Sublinhado"
              icon="format_underlined"
              active={editor.isActive("underline")}
              disabled={disabled}
              onClick={() => editor.chain().focus().toggleUnderline().run()}
            />
            <ToolbarDivider />
            <ToolbarButton
              label="Título 1"
              icon="title"
              active={editor.isActive("heading", { level: 1 })}
              disabled={disabled}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 1 }).run()
              }
            />
            <ToolbarButton
              label="Título 2"
              icon="format_size"
              active={editor.isActive("heading", { level: 2 })}
              disabled={disabled}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
            />
            <ToolbarDivider />
            <ToolbarButton
              label="Alinhar à esquerda"
              icon="format_align_left"
              active={editor.isActive({ textAlign: "left" })}
              disabled={disabled}
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
            />
            <ToolbarButton
              label="Centralizar"
              icon="format_align_center"
              active={editor.isActive({ textAlign: "center" })}
              disabled={disabled}
              onClick={() =>
                editor.chain().focus().setTextAlign("center").run()
              }
            />
            <ToolbarButton
              label="Alinhar à direita"
              icon="format_align_right"
              active={editor.isActive({ textAlign: "right" })}
              disabled={disabled}
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
            />
            <ToolbarButton
              label="Justificar"
              icon="format_align_justify"
              active={editor.isActive({ textAlign: "justify" })}
              disabled={disabled}
              onClick={() =>
                editor.chain().focus().setTextAlign("justify").run()
              }
            />
            <ToolbarDivider />
            <label className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs text-[var(--muted)]">
              Cor
              <input
                type="color"
                className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                disabled={disabled}
                aria-label="Cor do texto"
                onChange={(event) =>
                  editor.chain().focus().setColor(event.target.value).run()
                }
              />
            </label>
            <label className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs text-[var(--muted)]">
              Fonte
              <select
                className="min-h-9 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 text-sm"
                disabled={disabled}
                aria-label="Família tipográfica"
                defaultValue=""
                onChange={(event) => {
                  const font = event.target.value;
                  if (!font) {
                    editor.chain().focus().unsetFontFamily().run();
                    return;
                  }
                  editor.chain().focus().setFontFamily(font).run();
                }}
              >
                <option value="">Padrão</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="'Times New Roman', Times, serif">Times</option>
                <option value="Arial, Helvetica, sans-serif">Arial</option>
                <option value="'Courier New', Courier, monospace">
                  Courier
                </option>
              </select>
            </label>
            <label className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs text-[var(--muted)]">
              Tamanho
              <select
                className="min-h-9 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 text-sm"
                disabled={disabled}
                aria-label="Tamanho da fonte"
                value={
                  (editor.getAttributes("textStyle").fontSize as string) || ""
                }
                onChange={(event) => {
                  const size = event.target.value;
                  if (!size) {
                    editor.chain().focus().unsetFontSize().run();
                    return;
                  }
                  editor.chain().focus().setFontSize(size).run();
                }}
              >
                <option value="">Padrão</option>
                {FONT_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs text-[var(--muted)]">
              Espaçamento
              <select
                className="min-h-9 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 text-sm"
                disabled={disabled}
                aria-label="Espaçamento entre linhas"
                value={
                  (editor.getAttributes("paragraph").lineHeight as string) ||
                  (editor.getAttributes("heading").lineHeight as string) ||
                  ""
                }
                onChange={(event) => {
                  const spacing = event.target.value;
                  if (!spacing) {
                    editor.chain().focus().unsetLineHeight().run();
                    return;
                  }
                  editor.chain().focus().setLineHeight(spacing).run();
                }}
              >
                <option value="">Padrão</option>
                {LINE_HEIGHT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <ToolbarDivider />
            <ToolbarButton
              label="Lista"
              icon="format_list_bulleted"
              active={editor.isActive("bulletList")}
              disabled={disabled}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            />
            <ToolbarButton
              label="Lista numerada"
              icon="format_list_numbered"
              active={editor.isActive("orderedList")}
              disabled={disabled}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            />
            <ToolbarButton
              label={editor.isActive("link") ? "Editar link" : "Inserir link"}
              icon="link"
              active={editor.isActive("link")}
              disabled={disabled}
              onClick={openLinkDialog}
            />
            <button
              type="button"
              disabled={disabled}
              aria-expanded={tablePanelOpen}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium disabled:opacity-40 ${
                tablePanelOpen
                  ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-ink)]"
                  : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--app-bar-hover-bg)]"
              }`}
              onClick={() => setTablePanelOpen((open) => !open)}
            >
              <span className="material-icons text-[18px]" aria-hidden>
                table_chart
              </span>
              Tabela
            </button>
            <ToolbarButton
              label="Inserir imagem"
              icon="image"
              disabled={disabled}
              onClick={() => imageInputRef.current?.click()}
            />
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={onPickImage}
            />
            {editor.isActive("table") ? (
              <ToolbarButton
                label="Alternar bordas da tabela"
                icon="border_clear"
                active={Boolean(editor.getAttributes("table").borderless)}
                disabled={disabled}
                onClick={() =>
                  editor
                    .chain()
                    .focus()
                    .updateAttributes("table", {
                      borderless: !editor.getAttributes("table").borderless,
                    })
                    .run()
                }
              />
            ) : null}
            <ToolbarDivider />
            <label className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs text-[var(--muted)]">
              Variável
              <select
                className="min-h-9 max-w-[11rem] rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 text-sm"
                disabled={disabled}
                aria-label="Inserir variável"
                defaultValue=""
                onChange={(event) => {
                  const variable = event.target.value;
                  event.target.value = "";
                  if (!variable) return;
                  insertVariable(editor, variable);
                }}
              >
                <option value="">Inserir…</option>
                {globalVariableKeys.length > 0 ? (
                  <optgroup label="Variáveis globais">
                    {globalVariableKeys.map((variable) => (
                      <option key={`global-${variable}`} value={variable}>
                        {`{{${variable}}}`}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
                {builtInVariableKeys.length > 0 ? (
                  <optgroup label="Documento e contexto">
                    {builtInVariableKeys.map((variable) => (
                      <option key={`builtin-${variable}`} value={variable}>
                        {`{{${variable}}}`}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>
            </label>
            {!isHeaderMode ? (
              <>
                <button
                  type="button"
                  disabled={disabled}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--app-bar-hover-bg)] disabled:opacity-40"
                  onClick={() => {
                    insertRepeatableListSnippet(editor, "assinantes");
                    onInsertListBlock?.("assinantes");
                  }}
                >
                  <span className="material-icons text-[18px]" aria-hidden>
                    playlist_add
                  </span>
                  Inserir lista
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label="Ajuda de variáveis, listas e condicionais"
                  className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 text-xs font-medium text-[var(--primary)] hover:bg-[var(--app-bar-hover-bg)] disabled:opacity-40"
                  onClick={() => setHelpOpen(true)}
                >
                  <span className="material-icons text-[18px]" aria-hidden>
                    help_outline
                  </span>
                  Ajuda
                </button>
              </>
            ) : null}
          </div>
        ) : null}

        {editor && tablePanelOpen ? (
          <div
            className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] bg-[var(--muted)]/15 px-3 py-2 text-xs"
            role="region"
            aria-label="Configurar nova tabela"
          >
            <span className="font-semibold text-[var(--foreground)]">
              Nova tabela (redimensionável):
            </span>
            <label className="inline-flex items-center gap-1.5 text-[var(--muted)]">
              Linhas
              <input
                type="number"
                min={1}
                max={30}
                value={tableRows}
                disabled={disabled}
                onChange={(event) => setTableRows(Number(event.target.value))}
                className="min-h-9 w-16 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-sm text-[var(--foreground)]"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-[var(--muted)]">
              Colunas
              <input
                type="number"
                min={1}
                max={12}
                value={tableCols}
                disabled={disabled}
                onChange={(event) => setTableCols(Number(event.target.value))}
                className="min-h-9 w-16 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-sm text-[var(--foreground)]"
              />
            </label>
            <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-[var(--foreground)]">
              <input
                type="checkbox"
                checked={tableBorderless}
                disabled={disabled}
                onChange={(event) => setTableBorderless(event.target.checked)}
                className="h-4 w-4 rounded border-[var(--border)]"
              />
              Sem bordas
            </label>
            <button
              type="button"
              disabled={disabled}
              className="btn-primary min-h-9 px-3 text-xs"
              onClick={insertConfiguredTable}
            >
              Inserir tabela
            </button>
            <button
              type="button"
              className="min-h-9 px-2 text-xs text-[var(--muted)] underline underline-offset-2"
              onClick={() => setTablePanelOpen(false)}
            >
              Fechar
            </button>
          </div>
        ) : null}

        {editor && editor.isActive("imagePlus") ? (
          <div
            className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] bg-[var(--color-brand)]/10 px-3 py-2 text-xs"
            role="toolbar"
            aria-label="Posição e largura da imagem"
          >
            <span className="mr-1 font-semibold text-[var(--foreground)]">
              Imagem:
            </span>
            {IMAGE_LAYOUT_OPTIONS.map((opt) => {
              const currentLayout =
                (editor.getAttributes("imagePlus").layout as
                  | DocumentImageLayout
                  | undefined) ?? "center";
              const active = currentLayout === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={disabled}
                  className={`inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium ${
                    active
                      ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-ink)]"
                      : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--app-bar-hover-bg)]"
                  }`}
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("imagePlus", {
                        layout: opt.value,
                        alignment:
                          opt.value === "wrap-right" || opt.value === "left"
                            ? "left"
                            : opt.value === "wrap-left" || opt.value === "right"
                              ? "right"
                              : "center",
                      })
                      .run()
                  }
                >
                  <span className="material-icons text-[16px]" aria-hidden>
                    {opt.icon}
                  </span>
                  {opt.label}
                </button>
              );
            })}
            <ToolbarDivider />
            <span className="text-[var(--muted)]">Largura:</span>
            {IMAGE_WIDTH_PRESETS.map((preset) => {
              const active =
                editor.getAttributes("imagePlus").width === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={disabled}
                  className={`inline-flex min-h-9 items-center rounded-lg border px-2 text-xs font-medium ${
                    active
                      ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-ink)]"
                      : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--app-bar-hover-bg)]"
                  }`}
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("imagePlus", { width: preset })
                      .run()
                  }
                >
                  {preset}
                </button>
              );
            })}
          </div>
        ) : null}

        {isHeaderMode ? (
          <div
            className="document-tiptap-editor document-tiptap-header-mode bg-[#ececec] p-4"
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                openLinkDialog();
              }
            }}
          >
            <div className="mx-auto max-w-[21cm] rounded-lg border border-dashed border-[var(--border)] bg-white p-2 text-neutral-900 shadow-sm">
              <div
                ref={headerBoxRef}
                className="max-h-[3cm] overflow-hidden"
              >
                <EditorContent editor={editor} />
              </div>
              <div className="mt-1 flex items-center justify-between border-t border-neutral-200 pt-1 text-[11px] text-neutral-500">
                <span>Limite visual: 3 cm</span>
                {headerOverflow ? (
                  <span className="font-medium text-amber-700" role="status">
                    Conteúdo excedeu 3 cm — reduza o texto ou imagem.
                  </span>
                ) : (
                  <span>Dentro do limite</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            className="document-tiptap-editor max-h-[min(70dvh,52rem)] overflow-auto bg-[#ececec] p-3 sm:p-5"
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                openLinkDialog();
              }
            }}
          >
            <EditorContent editor={editor} />
          </div>
        )}
      </div>

      <DocumentLinkDialog
        open={linkOpen}
        editing={linkDraft.editing}
        defaultText={linkDraft.text}
        defaultHref={linkDraft.href}
        onClose={() => setLinkOpen(false)}
        onSubmit={submitLink}
        onRemove={() => {
          if (editor) removeDocumentLink(editor);
          setLinkOpen(false);
        }}
      />

      {!isHeaderMode ? (
        <p className="text-xs text-[var(--muted)]">
          Dica: use <strong>Inserir link</strong> ou escreva{" "}
          <code>{"[clique aqui](google.com)"}</code>. O documento mostra só o
          texto visível e o link abre em nova guia. Para listas repetíveis, clique em{" "}
          <strong>Inserir lista</strong> ou use{" "}
          <code>{`{{#each assinantes}}...{{nome}} {{cargo}} {{cpf}}...{{/each}}`}</code>.
        </p>
      ) : null}
      {!isHeaderMode ? (
        <EntityDialog
          open={helpOpen}
          title="Ajuda do editor de templates"
          description="Guia rápido para usar variáveis globais, campos do formulário, condicionais e listas repetíveis."
          onClose={() => setHelpOpen(false)}
        >
          <div className="space-y-4 text-sm text-[var(--foreground)]">
            <section className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
              <h3 className="font-semibold">1. Variáveis simples e globais</h3>
              <p className="text-xs text-[var(--muted)]">
                Use{" "}
                <code className="rounded bg-[var(--card)] px-1">
                  {"{{chave}}"}
                </code>{" "}
                ou escolha no seletor <strong>Variável → Inserir…</strong>.
                Variáveis globais (como{" "}
                <code className="rounded bg-[var(--card)] px-1">
                  {"{{instituicao.nome}}"}
                </code>{" "}
                e{" "}
                <code className="rounded bg-[var(--card)] px-1">
                  {"{{localDate}}"}
                </code>
                ) são preenchidas automaticamente. Qualquer outra chave (como{" "}
                <code className="rounded bg-[var(--card)] px-1">
                  {"{{aluno.nome}}"}
                </code>
                ) aparece na aba <strong>Form</strong>.
              </p>
            </section>

            <section className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">
                  2. Condicional (ex.: menor de idade)
                </h3>
                <button
                  type="button"
                  className="btn-outline-primary inline-flex min-h-9 items-center gap-1 px-2.5 text-xs"
                  onClick={() => {
                    editor
                      ?.chain()
                      .focus()
                      .insertContent(
                        "<p>{{#if menor_de_idade}}</p><p>Responsável legal: {{responsavel.nome}} — CPF: {{responsavel.cpf}} — Telefone: {{responsavel.telefone}}.</p><p>{{/if}}</p>",
                      )
                      .run();
                    setHelpOpen(false);
                  }}
                >
                  Inserir exemplo
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-[var(--card)] p-2.5 text-xs">
{`{{#if menor_de_idade}}
Responsável legal: {{responsavel.nome}} — CPF: {{responsavel.cpf}}.
{{/if}}`}
              </pre>
              <p className="text-xs text-[var(--muted)]">
                Opcionalmente, adicione{" "}
                <code className="rounded bg-[var(--card)] px-1">
                  {"{{else}}"}
                </code>{" "}
                para um texto alternativo. Na aba <strong>Form</strong>,{" "}
                <code>menor_de_idade</code> vira checkbox (Sim/Não); deixe os
                campos do responsável como <strong>não obrigatórios</strong>.
              </p>
            </section>

            <section className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
              <h3 className="font-semibold">3. Link com texto visível</h3>
              <p className="text-xs text-[var(--muted)]">
                Clique em <strong>Inserir link</strong> e preencha o texto que
                aparece no documento e o endereço. Também é possível digitar{" "}
                <code className="rounded bg-[var(--card)] px-1">
                  {"[clique aqui](google.com)"}
                </code>
                . O endereço fica no link, não é exibido e abre em nova guia.
              </p>
            </section>

            <section className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">
                  4. Lista repetível (ex.: assinantes)
                </h3>
                <button
                  type="button"
                  className="btn-outline-primary inline-flex min-h-9 items-center gap-1 px-2.5 text-xs"
                  onClick={() => {
                    if (editor) {
                      insertRepeatableListSnippet(editor, "assinantes");
                      onInsertListBlock?.("assinantes");
                    }
                    setHelpOpen(false);
                  }}
                >
                  Inserir exemplo
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-[var(--card)] p-2.5 text-xs">
{`{{#each assinantes}}
{{@number}}. {{nome}} — {{cargo}} — CPF: {{cpf}}
{{/each}}`}
              </pre>
              <p className="text-xs text-[var(--muted)]">
                Use{" "}
                <code className="rounded bg-[var(--card)] px-1">
                  {"{{@number}}"}
                </code>{" "}
                para numerar automaticamente (1, 2, 3…). Ao gerar o documento, o
                usuário pode adicionar quantos itens precisar.
              </p>
            </section>
          </div>
        </EntityDialog>
      ) : null}
    </div>
  );
}

export function DocumentTipTapEditorShell({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="space-y-3">{children}</div>;
}
