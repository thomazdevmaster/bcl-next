import { z } from "zod";

import { formatPostalCode } from "@/domains/people/cep";
import {
  composeAddress,
  hasStructuredAddress,
  parseComposedAddress,
  type StructuredAddress,
} from "@/domains/people/composeAddress";

export { hasStructuredAddress } from "@/domains/people/composeAddress";

export const BRAZILIAN_STATES = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

export type BrazilianState = (typeof BRAZILIAN_STATES)[number];

export const brazilianStateSchema = z.enum([
  "",
  ...BRAZILIAN_STATES,
] as const);

export const structuredAddressZodShape = {
  postalCode: z
    .string()
    .refine(
      (value) => value === "" || /^\d{5}-\d{3}$/.test(value),
      "Informe um CEP no formato 00000-000.",
    ),
  street: z.string(),
  addressNumber: z.string(),
  complement: z.string(),
  unit: z.string(),
  neighborhood: z.string(),
  city: z.string(),
  state: brazilianStateSchema,
};

export const STRUCTURED_ADDRESS_FORM_KEYS = [
  "postalCode",
  "street",
  "addressNumber",
  "complement",
  "unit",
  "neighborhood",
  "city",
  "state",
] as const;

export type StructuredAddressFormKey = (typeof STRUCTURED_ADDRESS_FORM_KEYS)[number];

export const STRUCTURED_ADDRESS_EMPTY: Record<StructuredAddressFormKey, string> = {
  postalCode: "",
  street: "",
  addressNumber: "",
  complement: "",
  unit: "",
  neighborhood: "",
  city: "",
  state: "",
};

/** Lê campos estruturados de um registro da API (camelCase ou snake_case). */
export function structuredAddressFromRecord(
  record: Record<string, unknown>,
): Record<StructuredAddressFormKey, string> {
  const postalRaw = String(record.postalCode ?? record.postal_code ?? "");
  const fromColumns: Record<StructuredAddressFormKey, string> = {
    postalCode: postalRaw ? formatPostalCode(postalRaw) : "",
    street: String(record.street ?? ""),
    addressNumber: String(
      record.addressNumber ?? record.address_number ?? "",
    ),
    complement: String(record.complement ?? ""),
    unit: String(record.unit ?? ""),
    neighborhood: String(record.neighborhood ?? ""),
    city: String(record.city ?? ""),
    state: String(record.state ?? ""),
  };
  if (hasStructuredAddress(fromColumns)) {
    return fromColumns;
  }
  const legacy = String(record.address ?? "").trim();
  if (!legacy) {
    return fromColumns;
  }
  const parsed = parseComposedAddress(legacy);
  if (!parsed) {
    return { ...fromColumns, street: legacy };
  }
  return {
    postalCode: parsed.postalCode?.trim()
      ? formatPostalCode(parsed.postalCode)
      : fromColumns.postalCode,
    street: String(parsed.street ?? "").trim() || fromColumns.street,
    addressNumber:
      String(parsed.addressNumber ?? "").trim() || fromColumns.addressNumber,
    complement:
      String(parsed.complement ?? "").trim() || fromColumns.complement,
    unit: String(parsed.unit ?? "").trim() || fromColumns.unit,
    neighborhood:
      String(parsed.neighborhood ?? "").trim() || fromColumns.neighborhood,
    city: String(parsed.city ?? "").trim() || fromColumns.city,
    state: String(parsed.state ?? "").trim() || fromColumns.state,
  };
}

/** Normaliza valores de formulário / entidade; não usa a coluna `address`. */
export function normalizeStructuredAddressFormValues(
  values: Record<string, unknown>,
): Record<string, unknown> {
  const structured = structuredAddressFromRecord(values);
  const next: Record<string, unknown> = { ...values, ...structured };
  delete next.address;
  return next;
}

/** @deprecated prefer {@link normalizeStructuredAddressFormValues} */
export const mergeParsedAddressIntoValues = normalizeStructuredAddressFormValues;

export function expandStageFieldNames(names: readonly string[]): string[] {
  return names.flatMap((name) =>
    name === "address" ? [...STRUCTURED_ADDRESS_FORM_KEYS] : [name],
  );
}

/** Texto de exibição (tabela, revisão, resumo). */
export function formatPersonAddress(values: object): string {
  const record = values as Record<string, unknown>;
  if (!hasStructuredAddress(record)) return "";
  return composeAddress(structuredAddressFromRecord(record) as StructuredAddress);
}

export function resolveComposedAddress(values: object): string | null {
  const formatted = formatPersonAddress(values);
  return formatted || null;
}

/** Persiste colunas estruturadas na API; remove `address` do payload. */
export function applyStructuredAddressToPayload(
  payload: Record<string, unknown>,
  values: Record<string, unknown>,
): void {
  const structured = structuredAddressFromRecord(values);
  for (const key of STRUCTURED_ADDRESS_FORM_KEYS) {
    const trimmed = structured[key].trim();
    if (key === "postalCode") {
      payload.postalCode = trimmed ? trimmed.replace(/\D/g, "") : null;
    } else {
      payload[key] = trimmed || null;
    }
  }
  delete payload.address;
}

/** @deprecated use {@link applyStructuredAddressToPayload} */
export const appendStructuredAddressToPayload = applyStructuredAddressToPayload;

/** @deprecated use {@link normalizeStructuredAddressFormValues} */
export function mergeStructuredAddressFromItem(
  values: Record<string, unknown>,
): Record<string, unknown> {
  return normalizeStructuredAddressFormValues(values);
}

/** @deprecated use {@link applyStructuredAddressToPayload} */
export function stripStructuredAddressFromPayload(
  payload: Record<string, unknown>,
): void {
  void payload;
}