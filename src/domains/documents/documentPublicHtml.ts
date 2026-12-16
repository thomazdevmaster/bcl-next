import { normalizeDocumentHref } from "./documentLink";

const ALLOWED_TAGS = new Set([
  "p",
  "div",
  "span",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "a",
  "h1",
  "h2",
  "h3",
  "h4",
  "table",
  "colgroup",
  "col",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "img",
]);

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

/** Higieniza HTML já sanitizado na API (templates jurídicos). */
export function sanitizePublicDocumentHtml(html: string): string {
  const withoutDanger = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  return withoutDanger.replace(
    /<\/?([a-z0-9]+)([^>]*)>/gi,
    (match, tag: string, attrs: string) => {
      const name = tag.toLowerCase();
      if (!ALLOWED_TAGS.has(name)) return "";
      if (name === "br" || name === "hr") {
        return match.startsWith("</") ? "" : `<${name}>`;
      }
      if (name === "col") return match.startsWith("</") ? "" : "<col />";
      if (match.startsWith("</")) return `</${name}>`;
      if (name === "a") {
        const hrefMatch = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const href = normalizeDocumentHref(
          hrefMatch?.[1] ?? hrefMatch?.[2] ?? "",
        );
        if (href) {
          return `<a href="${escapeHtmlAttr(href)}" rel="noopener noreferrer" target="_blank">`;
        }
        return "<a>";
      }
      if (name === "img") {
        const srcMatch = attrs.match(/src\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const src = (srcMatch?.[1] ?? srcMatch?.[2] ?? "").trim();
        if (
          src.startsWith("https://") ||
          src.startsWith("http://") ||
          src.startsWith("data:image/")
        ) {
          return `<img src="${src}" alt="" loading="lazy" />`;
        }
        return "";
      }
      const classMatch = attrs.match(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const colspan = attrs.match(/\scolspan\s*=\s*(?:"(\d+)"|'(\d+)')/i);
      const rowspan = attrs.match(/\srowspan\s*=\s*(?:"(\d+)"|'(\d+)')/i);
      const dataBorderless = attrs.match(
        /\sdata-borderless\s*=\s*(?:"([^"]*)"|'([^']*)')/i,
      );
      let open = `<${name}`;
      if (classMatch) {
        open += ` class="${classMatch[1] ?? classMatch[2]}"`;
      }
      if (colspan) {
        open += ` colspan="${colspan[1] ?? colspan[2]}"`;
      }
      if (rowspan) {
        open += ` rowspan="${rowspan[1] ?? rowspan[2]}"`;
      }
      if (dataBorderless) {
        open += ` data-borderless="${dataBorderless[1] ?? dataBorderless[2]}"`;
      }
      return `${open}>`;
    },
  );
}