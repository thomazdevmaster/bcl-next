"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PostBlocks } from "@/components/blog/PostBlocks";
import {
  CommunityStoriesAlert,
  CommunityStoriesInlineLink,
  CommunityStoriesPortalPage,
} from "@/components/communityStories/CommunityStoriesLayout";
import {
  communityStoryContentPanelClass,
  communityStoryFormCancelButtonClass,
  communityStoryFormSubmitButtonClass,
} from "@/components/communityStories/communityStoryCardStyles";
import { PortalPageHeader } from "@/components/public/PortalPageHeader";
import { MusicLoader } from "@/components/MusicLoader";
import {
  approveMyCommunityStoryPublication,
  getMyCommunityStory,
  requestMyCommunityStoryRevision,
} from "@/domains/communityStories/api";
import { readBlocks } from "@/domains/media/blocks";
import { notifyPendenciesChanged } from "@/domains/pendencies/types";
import { failureMessage } from "@/lib/userMessages";

export default function ApproveCommunityStoryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const storyId = Number(params?.id);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    excerpt: string;
    blocks?: ReturnType<typeof readBlocks>;
  } | null>(null);

  useEffect(() => {
    if (!Number.isFinite(storyId)) {
      setError("Relato inválido.");
      setLoading(false);
      return;
    }
    getMyCommunityStory(storyId)
      .then((story) => {
        if (story.status !== "awaiting_author" || !story.preview) {
          setError("Este relato não está aguardando sua aprovação.");
          return;
        }
        setPreview({
          title: story.preview.title,
          excerpt: story.preview.excerpt,
          blocks: readBlocks({
            body: "",
            blocks: story.preview.blocks,
          }),
        });
      })
      .catch((caught: unknown) =>
        setError(failureMessage(caught, "Não foi possível carregar a prévia.")),
      )
      .finally(() => setLoading(false));
  }, [storyId]);

  async function onApprove() {
    setBusy(true);
    setError(null);
    try {
      const updated = await approveMyCommunityStoryPublication(storyId);
      notifyPendenciesChanged();
      if (updated.slug) {
        router.push(`/communityStories/${encodeURIComponent(updated.slug)}`);
      } else {
        router.push("/communityStories/minhas");
      }
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível publicar."));
      setBusy(false);
    }
  }

  async function onRequestRevision() {
    setBusy(true);
    setError(null);
    try {
      await requestMyCommunityStoryRevision(storyId, feedback);
      notifyPendenciesChanged();
      router.push("/communityStories/minhas");
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível enviar o pedido."));
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <CommunityStoriesPortalPage>
        <MusicLoader label="Carregando prévia…" />
      </CommunityStoriesPortalPage>
    );
  }

  if (error || !preview) {
    return (
      <CommunityStoriesPortalPage>
        <CommunityStoriesAlert>{error ?? "Prévia indisponível."}</CommunityStoriesAlert>
        <CommunityStoriesInlineLink
          href="/communityStories/minhas"
          className="mt-4 inline-flex min-h-11 items-center"
        >
          Voltar aos meus relatos
        </CommunityStoriesInlineLink>
      </CommunityStoriesPortalPage>
    );
  }

  return (
    <CommunityStoriesPortalPage>
      <PortalPageHeader
        eyebrow="Comunidade"
        eyebrowTone="accent"
        title="Aprovar publicação"
        description="Esta é a versão revisada pela equipe. Se estiver de acordo, autorize a publicação no site."
      />
      <article className={`${communityStoryContentPanelClass} mt-8`}>
        <h2 className="text-xl font-semibold text-[var(--portal-link)]">
          {preview.title}
        </h2>
        <p className="mt-2 text-[color-mix(in_srgb,var(--foreground)_80%,var(--muted))]">
          {preview.excerpt}
        </p>
        <div className="mt-6">
          <PostBlocks blocks={preview.blocks ?? []} />
        </div>
      </article>
      <label
        className="mt-8 block text-sm font-medium text-[var(--foreground)]"
        htmlFor="story-feedback"
      >
        Pedir ajustes (opcional)
      </label>
      <textarea
        id="story-feedback"
        rows={4}
        className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-sm"
        placeholder="Descreva o que precisa ser corrigido…"
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
      />
      {error ? <CommunityStoriesAlert className="mt-4">{error}</CommunityStoriesAlert> : null}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={busy || !feedback.trim()}
          className={communityStoryFormCancelButtonClass}
          onClick={() => void onRequestRevision()}
        >
          Pedir ajustes
        </button>
        <button
          type="button"
          disabled={busy}
          className={communityStoryFormSubmitButtonClass}
          onClick={() => void onApprove()}
        >
          {busy ? "Publicando…" : "Autorizar publicação"}
        </button>
      </div>
    </CommunityStoriesPortalPage>
  );
}