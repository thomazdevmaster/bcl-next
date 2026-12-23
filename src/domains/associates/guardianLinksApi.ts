import { apiFetch } from "@/lib/api";

import type { GuardianRelationship } from "@/domains/people/types";

export type GuardianLinkRow = {
  minorPersonId: number;
  minorName: string;
  minorPhone: string;
  guardianPersonId: number | null;
  guardianName: string | null;
  guardianPhone: string | null;
  guardianRelationship: GuardianRelationship | null;
};

export function fetchMinorsWithoutGuardianCount(): Promise<number> {
  return apiFetch<{ count: number }>("/associates/guardian-links/pending-count").then(
    (body) => body.count ?? 0,
  );
}

export function listGuardianLinks(): Promise<GuardianLinkRow[]> {
  return apiFetch<GuardianLinkRow[]>("/associates/guardian-links");
}

export function linkGuardian(
  minorPersonId: number,
  body: { guardianId: number; guardianRelationship: GuardianRelationship },
): Promise<GuardianLinkRow> {
  return apiFetch<GuardianLinkRow>(
    `/associates/guardian-links/${minorPersonId}`,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
  );
}

export function unlinkGuardian(minorPersonId: number): Promise<void> {
  return apiFetch<void>(`/associates/guardian-links/${minorPersonId}`, {
    method: "DELETE",
  });
}