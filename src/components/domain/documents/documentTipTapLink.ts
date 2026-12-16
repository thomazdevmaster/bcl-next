import { Extension, getMarkRange } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";

import { normalizeDocumentHref } from "@/domains/documents/documentLink";

const LINK_MARK_ATTRS = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

export function currentDocumentLinkDraft(editor: Editor): {
  text: string;
  href: string;
  editing: boolean;
} {
  const href = String(editor.getAttributes("link").href ?? "");
  if (editor.isActive("link")) {
    const linkType = editor.schema.marks.link;
    const range = linkType
      ? getMarkRange(editor.state.selection.$from, linkType)
      : undefined;
    const from = range?.from ?? editor.state.selection.from;
    const to = range?.to ?? editor.state.selection.to;
    const text = editor.state.doc.textBetween(from, to, " ");
    return { text, href, editing: true };
  }

  const { from, to, empty } = editor.state.selection;
  const text = empty ? "" : editor.state.doc.textBetween(from, to, " ");
  return { text, href, editing: false };
}

export function applyDocumentLink(
  editor: Editor,
  text: string,
  href: string,
): void {
  const safeHref = normalizeDocumentHref(href);
  if (!safeHref) return;
  const content = {
    type: "text" as const,
    text,
    marks: [
      {
        type: "link",
        attrs: { href: safeHref, ...LINK_MARK_ATTRS },
      },
    ],
  };

  if (editor.isActive("link")) {
    editor.chain().focus().extendMarkRange("link").insertContent(content).run();
    return;
  }

  const { from, to, empty } = editor.state.selection;
  if (!empty) {
    editor.chain().focus().insertContentAt({ from, to }, content).run();
    return;
  }

  editor.chain().focus().insertContent(content).run();
}

export function removeDocumentLink(editor: Editor): void {
  editor.chain().focus().extendMarkRange("link").unsetLink().run();
}

function normalizeLinksInState(state: Editor["state"]) {
  const linkType = state.schema.marks.link;
  if (!linkType) return null;

  const transaction = state.tr;
  let changed = false;

  state.doc.descendants((node, pos) => {
    if (!node.isText) return;
    const mark = node.marks.find((item) => item.type === linkType);
    if (!mark) return;
    const href = String(mark.attrs.href ?? "");
    const next = normalizeDocumentHref(href);
    const target = String(mark.attrs.target ?? "");
    const rel = String(mark.attrs.rel ?? "");
    if (
      next &&
      (next !== href ||
        target !== LINK_MARK_ATTRS.target ||
        rel !== LINK_MARK_ATTRS.rel)
    ) {
      transaction.addMark(
        pos,
        pos + node.nodeSize,
        linkType.create({
          ...mark.attrs,
          href: next,
          ...LINK_MARK_ATTRS,
        }),
      );
      changed = true;
    } else if (href && !next) {
      transaction.removeMark(pos, pos + node.nodeSize, linkType);
      changed = true;
    }
  });

  return changed ? transaction : null;
}

const documentLinkNormalizeKey = new PluginKey("documentLinkNormalize");

/** Completa `google.com` com `https://` depois de markdown, colagem ou diálogo. */
export function createDocumentLinkNormalizeExtension() {
  return Extension.create({
    name: "documentLinkNormalize",
    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: documentLinkNormalizeKey,
          appendTransaction(_transactions, _oldState, newState) {
            return normalizeLinksInState(newState);
          },
          view(editorView) {
            const transaction = normalizeLinksInState(editorView.state);
            if (transaction) {
              editorView.dispatch(transaction);
            }
            return {};
          },
        }),
      ];
    },
  });
}
