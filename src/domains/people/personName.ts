import { z } from "zod";

/** Monta nome completo a partir das colunas da API. */
export function personFullNameFromParts(
  firstName: string | null | undefined,
  lastName: string | null | undefined,
): string {
  const first = String(firstName ?? "").trim();
  const last = String(lastName ?? "").trim();
  if (!first && !last) return "";
  if (!last) return first;
  if (!first) return last;
  return `${first} ${last}`;
}

/** Lê nome completo de um registro (API pode enviar `fullName` ou partes). */
export function fullNameFormValueFromItem(
  item: Record<string, unknown>,
): string {
  const wired = String(item.fullName ?? "").trim();
  if (wired) return wired;
  return personFullNameFromParts(
    String(item.firstName ?? ""),
    String(item.lastName ?? ""),
  );
}

/**
 * Separa nome completo: primeiro token = nome, restante = sobrenome(s).
 * Mantém compatibilidade com `first_name` / `last_name` no banco.
 */
export function splitPersonFullName(full: string): {
  firstName: string;
  lastName: string;
} {
  const normalized = full.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return { firstName: "", lastName: "" };
  }
  const parts = normalized.split(" ");
  if (parts.length === 1) {
    const only = parts[0] ?? "";
    return { firstName: only, lastName: only };
  }
  return {
    firstName: parts[0] ?? "",
    lastName: parts.slice(1).join(" "),
  };
}

export const personFullNameSchema = z
  .string()
  .trim()
  .min(1, "Informe seu nome completo.")
  .refine(
    (value) => value.split(/\s+/).filter(Boolean).length >= 2,
    "Informe nome e sobrenome (nome completo).",
  );

/** Grava `firstName` / `lastName` no payload da API e remove `fullName`. */
export function appendPersonNamePartsToPayload(
  payload: Record<string, unknown>,
  values: Record<string, unknown>,
  options?: { fullNameKey?: string },
): void {
  const fullNameKey = options?.fullNameKey ?? "fullName";
  const rawFull = String(values[fullNameKey] ?? "").trim();
  const source =
    rawFull ||
    personFullNameFromParts(
      String(values.firstName ?? ""),
      String(values.lastName ?? ""),
    );
  const { firstName, lastName } = splitPersonFullName(source);
  payload.firstName = firstName;
  payload.lastName = lastName;
  delete payload.fullName;
}