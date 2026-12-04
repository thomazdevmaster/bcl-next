import { z } from "zod";

import {
  composeAddress,
  hasStructuredAddress,
  mergeParsedAddressIntoValues,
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

export function expandStageFieldNames(names: readonly string[]): string[] {
  return names.flatMap((name) =>
    name === "address" ? [...STRUCTURED_ADDRESS_FORM_KEYS, "address"] : [name],
  );
}

export function resolveComposedAddress(
  values: Record<string, unknown>,
): string | null {
  if (hasStructuredAddress(values)) {
    const composed = composeAddress({
      street: String(values.street ?? ""),
      addressNumber: String(values.addressNumber ?? ""),
      complement: String(values.complement ?? ""),
      unit: String(values.unit ?? ""),
      neighborhood: String(values.neighborhood ?? ""),
      city: String(values.city ?? ""),
      state: String(values.state ?? ""),
      postalCode: String(values.postalCode ?? ""),
    });
    const trimmed = composed.trim();
    return trimmed || null;
  }
  const legacy = String(values.address ?? "").trim();
  return legacy || null;
}

export function appendStructuredAddressToPayload(
  payload: Record<string, unknown>,
  values: Record<string, unknown>,
): void {
  const postalRaw = String(values.postalCode ?? "").trim();
  const postalDigits = postalRaw.replace(/\D/g, "");
  payload.postalCode = postalDigits.length === 8 ? postalDigits : null;
  payload.street = String(values.street ?? "").trim() || null;
  payload.addressNumber = String(values.addressNumber ?? "").trim() || null;
  payload.complement = String(values.complement ?? "").trim() || null;
  payload.unit = String(values.unit ?? "").trim() || null;
  payload.neighborhood = String(values.neighborhood ?? "").trim() || null;
  payload.city = String(values.city ?? "").trim() || null;
  const state = String(values.state ?? "").trim().toUpperCase();
  payload.state = state.length === 2 ? state : null;
  delete payload.address;
}

export function mergeStructuredAddressFromItem(
  values: Record<string, unknown>,
): Record<string, unknown> {
  if (hasStructuredAddress(values)) return values;
  const fromApi = ["street", "addressNumber", "complement", "unit", "neighborhood", "city", "state", "postalCode"].some(
    (key) => String(values[key] ?? "").trim() !== "",
  );
  if (fromApi) {
    const postal = String(values.postalCode ?? "").replace(/\D/g, "");
    return {
      ...values,
      postalCode:
        postal.length === 8 ? `${postal.slice(0, 5)}-${postal.slice(5)}` : "",
      street: values.street ?? "",
      addressNumber: values.addressNumber ?? "",
      complement: values.complement ?? "",
      unit: values.unit ?? "",
      neighborhood: values.neighborhood ?? "",
      city: values.city ?? "",
      state: values.state ?? "",
    };
  }
  return mergeParsedAddressIntoValues(values);
}

/** @deprecated Prefira {@link appendStructuredAddressToPayload}. */
export function stripStructuredAddressFromPayload(
  payload: Record<string, unknown>,
): void {
  for (const key of STRUCTURED_ADDRESS_FORM_KEYS) {
    delete payload[key];
  }
}