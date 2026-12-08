import { appendPersonNamePartsToPayload } from "@/domains/people/personName";
import {
  applyStructuredAddressToPayload,
  STRUCTURED_ADDRESS_FORM_KEYS,
} from "@/domains/people/structuredAddress";
import { hasStructuredAddress } from "@/domains/people/composeAddress";
import { getApiUrl } from "@/config/environment";
import { ApiError, apiAuthHeaders, apiFetch } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

import type {
  Associate,
  AssociateCategory,
  AssociateUpdateLink,
  PublicAssociate,
} from "./types";
import type { AssociateSelfServiceValues } from "./schemas/self-service.schema";
import type { AssociateCategoryFormValues } from "./schemas/category.schema";

export function listAssociateCategories(): Promise<AssociateCategory[]> {
  return apiFetch<AssociateCategory[]>("/associate-categories");
}

export function saveAssociateCategory(
  values: AssociateCategoryFormValues,
  editing: AssociateCategory | null,
): Promise<AssociateCategory> {
  const payload = {
    name: values.name,
    active: values.active,
    slug: values.slug?.trim() || undefined,
  };
  return editing
    ? apiFetch<AssociateCategory>(`/associate-categories/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    : apiFetch<AssociateCategory>("/associate-categories", {
        method: "POST",
        body: JSON.stringify(payload),
      });
}

export function deleteAssociateCategory(id: AssociateCategory["id"]): Promise<void> {
  return apiFetch<void>(`/associate-categories/${id}`, { method: "DELETE" });
}

export function listAssociateUpdateLinks(
  associateId: Associate["id"],
): Promise<AssociateUpdateLink[]> {
  return apiFetch<AssociateUpdateLink[]>(
    `/associates/${associateId}/update-links`,
  );
}

export function createAssociateUpdateLink(
  associateId: Associate["id"],
  body: { expiresAt: string },
): Promise<AssociateUpdateLink> {
  return apiFetch<AssociateUpdateLink>(
    `/associates/${associateId}/update-links`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export function revokeAssociateUpdateLink(
  associateId: Associate["id"],
  linkId: AssociateUpdateLink["id"],
): Promise<AssociateUpdateLink> {
  return apiFetch<AssociateUpdateLink>(
    `/associates/${associateId}/update-links/${linkId}/revoke`,
    { method: "POST" },
  );
}

export function getAssociateFormByToken(token: string): Promise<Associate> {
  return apiFetch<Associate>(
    `/associate-update-links/${encodeURIComponent(token)}`,
    { skipAuth: true },
  );
}

export function confirmAssociateByToken(token: string): Promise<Associate> {
  return apiFetch<Associate>(
    `/associate-update-links/${encodeURIComponent(token)}/confirm`,
    {
      method: "POST",
      skipAuth: true,
    },
  );
}

export async function updateAssociateByToken(
  token: string,
  body: AssociateSelfServiceValues,
): Promise<Associate> {
  const { confirmPassword: _confirm, password, username, ...rest } = body;
  const payload: Record<string, unknown> = { ...rest };
  appendPersonNamePartsToPayload(payload, rest);
  payload.phone = String(rest.phone ?? "").replace(/\D/g, "");
  if (hasStructuredAddress(rest)) {
    applyStructuredAddressToPayload(payload, rest);
  } else {
    for (const key of STRUCTURED_ADDRESS_FORM_KEYS) {
      delete payload[key];
    }
    delete payload.address;
  }
  // Sem foto nova no formulário: não envia photoUrl para preservar a atual.
  if (!String(body.photoUrl ?? "").trim()) {
    delete payload.photoUrl;
  }
  if (!body.wantsUser) {
    delete payload.username;
    delete payload.password;
  } else {
    const trimmedUsername = username.trim();
    if (trimmedUsername) {
      payload.username = trimmedUsername;
    } else {
      delete payload.username;
    }
    if (password.trim()) {
      const { sealPassword } = await import("@/lib/passwordCipher");
      payload.password = await sealPassword(password);
    } else {
      delete payload.password;
    }
  }
  return apiFetch<Associate>(
    `/associate-update-links/${encodeURIComponent(token)}`,
    {
      method: "PUT",
      skipAuth: true,
      body: JSON.stringify(payload),
    },
  );
}

export async function uploadAssociatePhotoByToken(
  token: string,
  file: File,
): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  let response: Response;
  try {
    response = await fetch(
      `${getApiUrl()}/associate-update-links/${encodeURIComponent(token)}/photo`,
      { method: "POST", body },
    );
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  const payload = (await response.json().catch(() => null)) as
    | { url?: string; error?: string }
    | null;
  if (!response.ok || !payload?.url) {
    throw new ApiError(
      failureMessage(undefined, payload?.error || "Não foi possível enviar a foto."),
      response.status,
    );
  }
  return payload.url;
}

export function listPublicAssociates(): Promise<PublicAssociate[]> {
  return apiFetch<PublicAssociate[]>("/associates/public", { skipAuth: true });
}

export async function importAssociatesCsv(file: File): Promise<unknown> {
  const headers = apiAuthHeaders();
  headers.delete("Content-Type");
  const body = new FormData();
  body.append("file", file);
  let response: Response;
  try {
    response = await fetch(`${getApiUrl()}/associates/import`, {
      method: "POST",
      headers,
      body,
    });
  } catch (caught) {
    throw new ApiError(failureMessage(caught, "Falha de conexão com a API."), 0);
  }
  if (!response.ok) {
    const text = await response.text();
    let message = failureMessage(undefined, text || `Falha na API (${response.status}).`);
    try {
      const parsed = JSON.parse(text) as { error?: string };
      if (parsed.error?.trim()) message = parsed.error.trim();
    } catch {
      /* não é JSON */
    }
    throw new ApiError(message, response.status);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : undefined;
}