import type { CommunityStoryStatus } from "./types";

export const COMMUNITY_STORY_STATUS_LABEL: Record<CommunityStoryStatus, string> =
  {
    draft: "Rascunho",
    submitted: "Enviada",
    in_curation: "Em curadoria",
    awaiting_author: "Aguardando sua aprovação",
    revision_requested: "Correção solicitada",
    published: "Publicada",
    rejected: "Não publicada",
    withdrawn: "Desistida",
  };

export function communityStoryStatusLabel(
  status: CommunityStoryStatus | string,
): string {
  if ((COMMUNITY_STORY_STATUS_LABEL as Record<string, string>)[status]) {
    return (COMMUNITY_STORY_STATUS_LABEL as Record<string, string>)[status];
  }
  return String(status);
}

/** Rótulos na gestão (não confundir com a visão do autor). */
export const GESTAO_COMMUNITY_STORY_STATUS_LABEL: Record<
  CommunityStoryStatus,
  string
> = {
  ...COMMUNITY_STORY_STATUS_LABEL,
  awaiting_author: "Aguardando autor",
};

export function gestaoCommunityStoryStatusLabel(
  status: CommunityStoryStatus | string,
): string {
  if ((GESTAO_COMMUNITY_STORY_STATUS_LABEL as Record<string, string>)[status]) {
    return (GESTAO_COMMUNITY_STORY_STATUS_LABEL as Record<string, string>)[
      status
    ];
  }
  return communityStoryStatusLabel(status);
}