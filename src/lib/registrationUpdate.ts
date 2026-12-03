import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

export async function openRegistrationUpdateForm(): Promise<void> {
  const response = await apiFetch<{ url: string }>("/auth/me/registration-update-link", {
    method: "POST",
  });
  const url = response.url?.trim();
  if (!url) {
    throw new Error("Não foi possível gerar o link de atualização.");
  }
  window.location.assign(url);
}

export async function fetchRegistrationUpdateUrl(): Promise<string> {
  try {
    const response = await apiFetch<{ url: string }>(
      "/auth/me/registration-update-link",
      { method: "POST" },
    );
    const url = response.url?.trim();
    if (!url) {
      throw new Error("Link vazio.");
    }
    return url;
  } catch (caught) {
    throw new Error(
      userFacingError(caught, "Não foi possível abrir o formulário de atualização."),
    );
  }
}