import { z } from "zod";

import { composeAddress, hasStructuredAddress } from "@/domains/people/composeAddress";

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

export function stripStructuredAddressFromPayload(
  payload: Record<string, unknown>,
): void {
  for (const key of STRUCTURED_ADDRESS_FORM_KEYS) {
    delete payload[key];
  }
}