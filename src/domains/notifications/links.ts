import { buildGestaoDocumentViewerPath } from "@/domains/documents/documentShareUrl";
import { signupApprovalGestaoPath } from "@/domains/users/signupApprovalLinks";

import type { NotificationItem, NotificationType } from "./types";

const NOTIFICATION_LINK_BASE = "https://portal.invalid";

export type NotificationLink = { href: string; external: boolean };

function readPayloadId(
  payload: Record<string, unknown> | null | undefined,
  ...keys: string[]
): string | null {
  if (!payload) return null;
  for (const key of keys) {
    const value = payload[key];
    if (value == null) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return null;
}

function internalHref(path: string): NotificationLink {
  return { href: path, external: false };
}

function gestaoEditPath(
  basePath: string,
  param: string,
  id: string,
): NotificationLink {
  const qs = new URLSearchParams({
    [param]: id,
    modo: "editar",
  });
  return internalHref(`${basePath}?${qs.toString()}`);
}

function readGestaoContaFromTargetUrl(
  targetUrl: string | null | undefined,
): string | null {
  const candidate = targetUrl?.trim();
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate, NOTIFICATION_LINK_BASE);
    return parsed.searchParams.get("conta")?.trim() || null;
  } catch {
    return null;
  }
}

function resolveSignupApprovalLink(
  payload: Record<string, unknown> | null | undefined,
  targetUrl: string | null | undefined,
): NotificationLink | null {
  const userId =
    readPayloadId(payload, "userId") ??
    readGestaoContaFromTargetUrl(targetUrl);
  if (!userId) return null;
  return internalHref(signupApprovalGestaoPath(userId, "view"));
}

/** Destino ao clicar na notificação (payload + targetUrl). */
export function resolveNotificationLink(
  item: NotificationItem,
): NotificationLink | null {
  const payload = item.payload;
  const type = item.type as NotificationType;

  switch (type) {
    case "signup_approval_pending":
    case "signup_incomplete":
    case "signup_completed":
    case "password_reset_pending": {
      const approval = resolveSignupApprovalLink(payload, item.targetUrl);
      if (approval) return approval;
      break;
    }
    case "blog_post_published": {
      const slug = typeof payload?.slug === "string" ? payload.slug.trim() : "";
      if (slug) {
        return internalHref(`/blog/${encodeURIComponent(slug)}`);
      }
      const postId = readPayloadId(payload, "postId");
      if (postId) {
        return internalHref(`/gestao/midias/${encodeURIComponent(postId)}`);
      }
      break;
    }
    case "agenda_event_published": {
      const presentationId = readPayloadId(payload, "presentationId");
      if (presentationId) {
        return internalHref(`/agenda/${encodeURIComponent(presentationId)}`);
      }
      break;
    }
    case "repertoire_song_created":
      return internalHref("/score_playground");
    case "document_file": {
      const documentId = readPayloadId(payload, "documentId", "id");
      if (documentId) {
        return internalHref(`/documentos/${encodeURIComponent(documentId)}`);
      }
      break;
    }
    case "internal_agenda_invitation":
    case "internal_agenda_cancelled": {
      const presentationId = readPayloadId(payload, "presentationId");
      if (presentationId) {
        return internalHref(`/agenda/${encodeURIComponent(presentationId)}`);
      }
      const itemId = readPayloadId(payload, "internalAgendaItemId", "id");
      if (itemId) {
        return internalHref(`/agenda-interna/${encodeURIComponent(itemId)}`);
      }
      break;
    }
    case "poll_published":
    case "poll_results_available": {
      const pollEventId = readPayloadId(payload, "pollEventId", "eventId");
      if (pollEventId) {
        return internalHref(
          `/enquetes/eventos/${encodeURIComponent(pollEventId)}`,
        );
      }
      const pollId = readPayloadId(payload, "pollId", "id");
      if (pollId) {
        return internalHref(`/enquetes/${encodeURIComponent(pollId)}`);
      }
      break;
    }
    case "associate_profile_updated":
    case "registration_expired": {
      const enrollmentLink = enrollmentNotificationLink(item);
      if (enrollmentLink) {
        return enrollmentLink;
      }
      const target = item.targetUrl?.trim();
      if (target?.includes("/atualizar-cadastro")) {
        return internalHref("/atualizar-cadastro");
      }
      const associateId = readPayloadId(payload, "associateId");
      if (associateId) {
        return gestaoEditPath("/gestao/associados", "associado", associateId);
      }
      break;
    }
    case "registration_expiring":
    case "registration_inactive": {
      const enrollmentLink = enrollmentNotificationLink(item);
      if (enrollmentLink) {
        return enrollmentLink;
      }
      return internalHref("/atualizar-cadastro");
    }
    case "community_story_submitted":
    case "community_story_revision_requested": {
      const storyId = readPayloadId(payload, "storyId");
      if (storyId) {
        return internalHref(
          `/gestao/communityStories/${encodeURIComponent(storyId)}`,
        );
      }
      break;
    }
    case "community_story_awaiting_author": {
      const storyId = readPayloadId(payload, "storyId");
      if (storyId) {
        return internalHref(
          `/communityStories/minhas/${encodeURIComponent(storyId)}/aprovar`,
        );
      }
      break;
    }
    case "community_story_published": {
      const slug = typeof payload?.slug === "string" ? payload.slug.trim() : "";
      if (slug) {
        return internalHref(`/communityStories/${encodeURIComponent(slug)}`);
      }
      break;
    }
    case "admin_message": {
      const documentId = readPayloadId(payload, "documentId");
      if (documentId) {
        const id = Number(documentId);
        if (Number.isFinite(id) && id > 0) {
          return internalHref(buildGestaoDocumentViewerPath(id));
        }
      }
      const target = item.targetUrl?.trim() ?? "";
      const legacyEdit = target.match(
        /^\/gestao\/secretaria\/documentos\/(\d+)\/editar$/,
      );
      if (legacyEdit?.[1]) {
        const id = Number(legacyEdit[1]);
        if (Number.isFinite(id) && id > 0) {
          return internalHref(buildGestaoDocumentViewerPath(id));
        }
      }
      break;
    }
    default:
      break;
  }

  return getNotificationLink(item.targetUrl);
}

function enrollmentNotificationLink(
  item: NotificationItem,
): NotificationLink | null {
  const enrollmentId = readPayloadId(item.payload, "enrollmentId");
  if (!enrollmentId) {
    return null;
  }
  const target = item.targetUrl?.trim();
  if (target?.includes("/gestao/secretaria/matriculas")) {
    return internalHref(`/gestao/secretaria/matriculas/${enrollmentId}`);
  }
  return internalHref("/profile");
}

export function getNotificationLink(
  value: string | null,
): NotificationLink | null {
  const candidate = value?.trim();
  if (
    !candidate ||
    candidate.startsWith("//") ||
    candidate.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(candidate)
  ) {
    return null;
  }

  try {
    const parsed = new URL(candidate, NOTIFICATION_LINK_BASE);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:")
      return null;
    if (!parsed.hostname || parsed.username || parsed.password) return null;
    if (parsed.origin === NOTIFICATION_LINK_BASE && !candidate.startsWith("/"))
      return null;
    return {
      href: candidate,
      external: parsed.origin !== NOTIFICATION_LINK_BASE,
    };
  } catch {
    return null;
  }
}
