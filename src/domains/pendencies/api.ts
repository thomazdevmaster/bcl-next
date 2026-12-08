import { apiFetch } from "@/lib/api";

import type { PendenciesResponse } from "./types";

export function listMyPendencies(): Promise<PendenciesResponse> {
  return apiFetch<PendenciesResponse>("/me/pendencies");
}