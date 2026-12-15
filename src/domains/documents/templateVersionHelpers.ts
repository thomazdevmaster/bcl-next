import type {
  DocumentFooterConfig,
  DocumentTemplateVersion,
  FooterPageNumberFormat,
  FooterSlotPosition,
  TemplateFormField,
  TemplateFormFieldType,
  TemplateVersionStatus,
} from "./types";

export const DEFAULT_FIELD_MAX_LENGTH = 44;

export const TEMPLATE_VERSION_STATUS_LABEL: Record<
  TemplateVersionStatus,
  string
> = {
  draft: "Rascunho",
  published: "Publicada",
  archived: "Arquivada",
};

export const TEMPLATE_FIELD_TYPE_OPTIONS: Array<{
  value: TemplateFormFieldType;
  label: string;
  icon: string;
}> = [
  { value: "text", label: "Texto", icon: "short_text" },
  { value: "textarea", label: "Texto longo", icon: "notes" },
  { value: "number", label: "Número", icon: "pin" },
  { value: "date", label: "Data", icon: "calendar_today" },
  { value: "boolean", label: "Booleano (Sim/Não)", icon: "check_box" },
  { value: "cpf", label: "CPF", icon: "badge" },
  { value: "email", label: "E-mail", icon: "mail" },
  { value: "phone", label: "Telefone", icon: "phone" },
  { value: "list", label: "Lista (múltiplos itens)", icon: "list_alt" },
];

export const TEMPLATE_SUBFIELD_TYPE_OPTIONS = TEMPLATE_FIELD_TYPE_OPTIONS.filter(
  (item) => item.value !== "list",
);

export function formatTemplateVersionLabel(
  version: DocumentTemplateVersion,
): string {
  return `v${version.versionCode} — ${TEMPLATE_VERSION_STATUS_LABEL[version.status]}`;
}

export function canPublishTemplateVersion(
  version: DocumentTemplateVersion,
): boolean {
  return version.status === "draft";
}

export type ExtractedTemplateVariables = {
  scalars: string[];
  lists: Array<{ key: string; itemKeys: string[] }>;
  conditionKeys?: string[];
};

const EACH_BLOCK_RE =
  /\{\{\s*#each\s+([a-zA-Z0-9_.]+)\s*\}\}([\s\S]*?)\{\{\s*\/each\s*\}\}/g;
const VARIABLE_RE = /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g;

const SYSTEM_PREFIXES = ["instituicao.", "documento."];

function isSystemVariable(key: string): boolean {
  return SYSTEM_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function stripFormPrefix(key: string): string {
  return key.startsWith("form.") ? key.slice("form.".length) : key;
}

export function humanizeVariableKey(key: string): string {
  const clean = stripFormPrefix(key).split(".").pop() ?? key;
  return clean
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .trim()
    .replace(/^./, (ch) => ch.toUpperCase());
}

export function extractTemplateVariablesDetailed(
  html: string,
): ExtractedTemplateVariables {
  const listsMap = new Map<string, Set<string>>();
  const outsideEach = html.replace(
    EACH_BLOCK_RE,
    (_match, rawListKey: string, innerHtml: string) => {
      const listKey = stripFormPrefix(rawListKey.trim());
      const subKeys = listsMap.get(listKey) ?? new Set<string>();
      for (const innerMatch of innerHtml.matchAll(VARIABLE_RE)) {
        const sub = innerMatch[1]?.trim();
        if (!sub || sub.startsWith("@") || isSystemVariable(sub)) continue;
        subKeys.add(sub.startsWith("item.") ? sub.slice(5) : sub);
      }
      listsMap.set(listKey, subKeys);
      return " ";
    },
  );

  const scalars = new Set<string>();
  const conditionKeys = new Set<string>();
  const ifRe = /\{\{\s*#if\s+([a-zA-Z0-9_.]+)\s*\}\}/g;
  for (const ifMatch of outsideEach.matchAll(ifRe)) {
    const condKey = ifMatch[1]?.trim();
    if (condKey) {
      scalars.add(condKey);
      conditionKeys.add(stripFormPrefix(condKey));
    }
  }
  for (const match of outsideEach.matchAll(VARIABLE_RE)) {
    const rawKey = match[1]?.trim();
    if (!rawKey || rawKey === "else") continue;
    scalars.add(rawKey);
  }

  return {
    scalars: [...scalars].sort((a, b) => a.localeCompare(b, "pt-BR")),
    conditionKeys: [...conditionKeys],
    lists: [...listsMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
      .map(([key, items]) => ({
        key,
        itemKeys: [...items],
      })),
  };
}

export function extractTemplateVariables(html: string): string[] {
  const { scalars, lists } = extractTemplateVariablesDetailed(html);
  const all = new Set<string>(scalars);
  for (const list of lists) {
    all.add(list.key);
  }
  return [...all].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

function normalizeFieldType(raw: unknown): TemplateFormFieldType {
  const value = typeof raw === "string" ? raw.toLowerCase() : "text";
  if (value === "checkbox") return "boolean";
  const allowed: TemplateFormFieldType[] = [
    "text",
    "textarea",
    "number",
    "date",
    "boolean",
    "cpf",
    "email",
    "phone",
    "list",
  ];
  return allowed.includes(value as TemplateFormFieldType)
    ? (value as TemplateFormFieldType)
    : "text";
}

function normalizeField(raw: Record<string, unknown>): TemplateFormField | null {
  const key = typeof raw.key === "string" ? raw.key.trim() : "";
  if (!key) return null;
  const type = normalizeFieldType(raw.type);
  const validation =
    raw.validation && typeof raw.validation === "object"
      ? (raw.validation as Record<string, unknown>)
      : null;
  const maxRaw =
    typeof raw.maxLength === "number"
      ? raw.maxLength
      : typeof validation?.max === "number"
        ? validation.max
        : DEFAULT_FIELD_MAX_LENGTH;
  const itemFields = Array.isArray(raw.itemFields)
    ? raw.itemFields
        .map((item) =>
          item && typeof item === "object"
            ? normalizeField(item as Record<string, unknown>)
            : null,
        )
        .filter((item): item is TemplateFormField => item != null)
    : undefined;
  return {
    key,
    label:
      typeof raw.label === "string" && raw.label.trim()
        ? raw.label.trim()
        : humanizeVariableKey(key),
    type,
    maxLength:
      Number.isFinite(maxRaw) && maxRaw > 0 ? maxRaw : DEFAULT_FIELD_MAX_LENGTH,
    required: Boolean(raw.required),
    ...(typeof raw.minItems === "number" ? { minItems: raw.minItems } : {}),
    ...(typeof raw.maxItems === "number" ? { maxItems: raw.maxItems } : {}),
    ...(type === "list" ? { itemFields: itemFields ?? [] } : {}),
  };
}

export function parseFormSchemaFields(raw: unknown): TemplateFormField[] {
  if (!raw || typeof raw !== "object") return [];
  const list: unknown[] = [];
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (entry && typeof entry === "object" && "fields" in entry) {
        const fields = (entry as { fields?: unknown }).fields;
        if (Array.isArray(fields)) list.push(...fields);
      } else {
        list.push(entry);
      }
    }
  } else if ("fields" in raw && Array.isArray((raw as { fields?: unknown }).fields)) {
    list.push(...((raw as { fields: unknown[] }).fields));
  } else if (
    "sections" in raw &&
    Array.isArray((raw as { sections?: unknown }).sections)
  ) {
    for (const section of (raw as { sections: unknown[] }).sections) {
      if (section && typeof section === "object" && "fields" in section) {
        const fields = (section as { fields?: unknown }).fields;
        if (Array.isArray(fields)) list.push(...fields);
      }
    }
  }
  return list
    .map((item) =>
      item && typeof item === "object"
        ? normalizeField(item as Record<string, unknown>)
        : null,
    )
    .filter((item): item is TemplateFormField => item != null);
}

export function syncFormFieldsWithHtml(
  html: string,
  existing: TemplateFormField[],
  globalVariableKeys?: Iterable<string>,
): TemplateFormField[] {
  const { scalars, lists, conditionKeys } = extractTemplateVariablesDetailed(html);
  const conditionSet = new Set(conditionKeys ?? []);
  const globalSet = new Set(
    Array.from(globalVariableKeys ?? [], (k) => k.trim().toLowerCase()),
  );
  const byKey = new Map(existing.map((field) => [field.key, field]));
  const result: TemplateFormField[] = [];
  const seen = new Set<string>();

  for (const rawKey of scalars) {
    if (isSystemVariable(rawKey)) continue;
    if (globalSet.has(rawKey.trim().toLowerCase())) continue;
    const key = stripFormPrefix(rawKey);
    if (globalSet.has(key.trim().toLowerCase())) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    const prev = byKey.get(key) ?? byKey.get(rawKey);
    if (prev) {
      result.push({ ...prev, key });
    } else {
      result.push({
        key,
        label: humanizeVariableKey(key),
        type: conditionSet.has(key)
          ? "boolean"
          : key.toLowerCase().includes("cpf")
            ? "cpf"
            : key.toLowerCase().includes("data")
              ? "date"
              : "text",
        maxLength: DEFAULT_FIELD_MAX_LENGTH,
        required: false,
      });
    }
  }

  for (const listDef of lists) {
    const key = listDef.key;
    if (seen.has(key)) continue;
    seen.add(key);
    const prev = byKey.get(key);
    const prevSubMap = new Map(
      (prev?.itemFields ?? []).map((sub) => [sub.key, sub]),
    );
    const mergedSubFields: TemplateFormField[] = [];
    const seenSub = new Set<string>();

    for (const subKey of listDef.itemKeys) {
      seenSub.add(subKey);
      const prevSub = prevSubMap.get(subKey);
      if (prevSub) {
        mergedSubFields.push(prevSub);
      } else {
        mergedSubFields.push({
          key: subKey,
          label: humanizeVariableKey(subKey),
          type: subKey.toLowerCase().includes("cpf") ? "cpf" : "text",
          maxLength: DEFAULT_FIELD_MAX_LENGTH,
          required: false,
        });
      }
    }
    for (const prevSub of prev?.itemFields ?? []) {
      if (!seenSub.has(prevSub.key)) {
        mergedSubFields.push(prevSub);
      }
    }

    result.push({
      key,
      label: prev?.label || humanizeVariableKey(key),
      type: "list",
      maxLength: DEFAULT_FIELD_MAX_LENGTH,
      required: prev?.required ?? false,
      minItems: prev?.minItems,
      maxItems: prev?.maxItems,
      itemFields: mergedSubFields,
    });
  }

  return result;
}

export function buildSampleFormValues(
  fields: TemplateFormField[],
): Record<string, unknown> {
  const sample: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.type === "list") {
      const subFields = field.itemFields ?? [];
      const row1: Record<string, unknown> = {};
      const row2: Record<string, unknown> = {};
      for (const sub of subFields) {
        row1[sub.key] = sampleScalar(sub, 1);
        row2[sub.key] = sampleScalar(sub, 2);
      }
      sample[field.key] = [row1, row2];
    } else {
      sample[field.key] = sampleScalar(field, 1);
    }
  }
  return sample;
}

function sampleScalar(field: TemplateFormField, index: number): unknown {
  switch (field.type) {
    case "number":
      return index * 10;
    case "boolean":
      return true;
    case "date":
      return "14/12/2026";
    case "cpf":
      return index === 1 ? "123.456.789-01" : "987.654.321-00";
    case "email":
      return `exemplo${index}@bandacarmelitana.org`;
    case "phone":
      return "(35) 99999-000" + index;
    default:
      return `${field.label || field.key} ${index}`;
  }
}

export function parseExcludedPages(raw: string): number[] {
  const pages = new Set<number>();
  for (const token of raw.split(/[,;\s]+/)) {
    const num = Number(token.trim());
    if (Number.isInteger(num) && num >= 1) {
      pages.add(num);
    }
  }
  return [...pages].sort((a, b) => a - b);
}

export function formatExcludedPages(pages?: number[]): string {
  if (!pages || pages.length === 0) return "";
  return pages.join(", ");
}

export const FOOTER_PAGE_FORMAT_OPTIONS: Array<{
  value: FooterPageNumberFormat;
  label: string;
  icon: string;
}> = [
  { value: "pagina_of_total", label: "Página 1 de 1", icon: "format_list_numbered" },
  { value: "pag_of_total", label: "Pág 1 de 1", icon: "format_list_numbered" },
  { value: "slash", label: "1/1", icon: "format_list_numbered" },
  { value: "p_short", label: "P1", icon: "format_list_numbered" },
  { value: "number_only", label: "1", icon: "format_list_numbered" },
];

export const FOOTER_POSITION_OPTIONS: Array<{
  value: FooterSlotPosition;
  label: string;
  icon: string;
}> = [
  { value: "left", label: "Início", icon: "format_align_left" },
  { value: "center", label: "Meio", icon: "format_align_center" },
  { value: "right", label: "Fim", icon: "format_align_right" },
];

export function formatPageNumberSample(
  format?: FooterPageNumberFormat,
  page = 1,
  total = 1,
): string {
  switch (format) {
    case "p_short":
      return `P${page}`;
    case "number_only":
      return String(page);
    case "pag_of_total":
      return `Pág ${page} de ${total}`;
    case "slash":
      return `${page}/${total}`;
    case "pagina_of_total":
    default:
      return `Página ${page} de ${total}`;
  }
}

export function buildFooterSlotsPreview(
  config?: DocumentFooterConfig,
): { left: string; center: string; right: string } {
  const slots: Record<FooterSlotPosition, string[]> = {
    left: [],
    center: [],
    right: [],
  };

  if (config?.text?.trim()) {
    const pos = config.textPosition ?? "left";
    slots[pos].push(config.text.trim());
  }
  if (config?.showTimestamp) {
    const pos = config.timestampPosition ?? "center";
    const formatted = new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date());
    slots[pos].push(formatted);
  }
  if (config?.showPageNumber ?? true) {
    const pos = config?.pageNumberPosition ?? "right";
    slots[pos].push(formatPageNumberSample(config?.pageNumberFormat));
  }

  return {
    left: slots.left.join(" · "),
    center: slots.center.join(" · "),
    right: slots.right.join(" · "),
  };
}

export function formatFooterLinePreview(
  config?: DocumentFooterConfig,
): string {
  const slots = buildFooterSlotsPreview(config);
  return [slots.left, slots.center, slots.right].filter(Boolean).join(" · ");
}
