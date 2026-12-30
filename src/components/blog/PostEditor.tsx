"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { MediaSourceField } from "@/components/blog/MediaSourceField";
import { PostBlockFields } from "@/components/blog/PostBlockFields";
import { PostBlocks } from "@/components/blog/PostBlocks";
import { PostStructure, blockKindLabel } from "@/components/blog/PostStructure";
import {
  bodyFromBlocks,
  createBlock,
  emptyPostDraft,
  parseMediaPost,
  readBlocks,
  slugifyTitle,
  validatePost,
} from "@/domains/media/blocks";
import { withoutFrames } from "@/domains/media/frame";
import type { MediaKind, MediaPost, MediaStatus, PostBlock } from "@/domains/media/types";
import { apiFetch } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

interface PostEditorProps {
  postId?: string;
}

export function PostEditor({ postId }: PostEditorProps) {
  const router = useRouter();
  const [post, setPost] = useState<MediaPost | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(postId));
  const [loading, setLoading] = useState(Boolean(postId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifyAll, setNotifyAll] = useState(true);
  const [openBlockId, setOpenBlockId] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) {
      const frame = window.requestAnimationFrame(() => {
        const now = new Date().toISOString();
        setPost({
          id: "",
          ...emptyPostDraft(),
          createdAt: now,
          updatedAt: now,
        });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    apiFetch<unknown[]>(`/media`)
      .then((items) => {
        const found =
          items.map(parseMediaPost).find((item) => item?.id === postId) ?? null;
        if (!found) {
          setError("Post não encontrado.");
          return;
        }
        setPost({ ...found, blocks: readBlocks(found) });
        setSlugTouched(true);
      })
      .catch((caught: unknown) =>
        setError(failureMessage(caught, "Não foi possível carregar o post.")),
      )
      .finally(() => setLoading(false));
  }, [postId]);

  const blocks = post?.blocks ?? [];

  const updateBlocks = (next: PostBlock[]) => {
    setPost((current) =>
      current
        ? { ...current, blocks: next, body: bodyFromBlocks(next) }
        : current,
    );
  };

  const insertBlock = (type: PostBlock["type"]) => {
    const created = createBlock(type, blocks);
    const openIndex = blocks.findIndex((block) => block.id === openBlockId);
    const at = openIndex >= 0 ? openIndex + 1 : blocks.length;
    const next = blocks.slice();
    next.splice(at, 0, created);
    updateBlocks(next);
    setOpenBlockId(created.id);
  };

  const removeBlock = (id: string) => {
    if (blocks.length <= 1) return;
    updateBlocks(blocks.filter((block) => block.id !== id));
    if (openBlockId === id) setOpenBlockId(null);
  };

  const save = async () => {
    if (!post) return;
    const draft = {
      ...post,
      slug: post.slug.trim(),
      blocks,
      body: bodyFromBlocks(blocks),
    };
    const validation = validatePost(draft);
    if (validation) {
      setError(validation);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const existing = await apiFetch<MediaPost[]>("/media");
      const slugTaken = existing.some(
        (item) =>
          item.slug === draft.slug && String(item.id) !== String(post.id),
      );
      if (slugTaken) {
        setError("Já existe um post com esse endereço.");
        setSaving(false);
        return;
      }
      const now = new Date().toISOString();
      const payload = {
        title: draft.title.trim(),
        slug: draft.slug,
        excerpt: draft.excerpt.trim(),
        body: draft.body,
        coverUrl: draft.coverUrl ?? "",
        themeAudioUrl: draft.themeAudioUrl ?? "",
        videoUrl: (() => {
          const video = draft.blocks?.find(
            (block): block is Extract<PostBlock, { type: "video" }> =>
              block.type === "video" && Boolean(block.youtubeId),
          );
          return video
            ? `https://www.youtube.com/embed/${video.youtubeId}`
            : "";
        })(),
        kind: draft.kind,
        status: draft.status,
        notifyAll,
        publishedAt:
          draft.status === "published" ? (draft.publishedAt ?? now) : undefined,
        blocks: draft.blocks,
        createdAt: draft.createdAt || now,
        updatedAt: now,
      };
      if (!postId) {
        const created = await apiFetch<MediaPost>("/media", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        router.replace(`/gestao/midias/${created.id}`);
        return;
      }
      await apiFetch(`/media/${postId}`, {
        method: "PUT",
        body: JSON.stringify({ ...payload, id: postId }),
      });
      setPost({ ...draft, ...payload, id: postId });
    } catch (caught) {
      setError(failureMessage(caught, "Não foi possível salvar o post."));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !post) {
    return error ? (
      <p className="text-[var(--destructive)]">{error}</p>
    ) : (
      <MusicLoader label="Carregando post…" />
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-28">
      <Link
        href="/gestao/midias"
        className="inline-flex min-h-11 items-center gap-1 text-sm text-[var(--color-brand-strong)] no-underline"
      >
        <span className="material-icons text-lg" aria-hidden>
          arrow_back
        </span>
        Posts
      </Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        {postId ? "Editar post" : "Novo post"}
      </h1>
      <p className="mt-2 text-[var(--muted)]">
        A estrutura lista os blocos. Abra um para editar; arraste para mudar a ordem.
      </p>
      {error ? (
        <p className="mt-4 text-sm text-[var(--destructive)]">{error}</p>
      ) : null}

      <div className="mt-6 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <label className="block text-sm font-medium">
          Título
          <input
            className="mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
            value={post.title}
            onChange={(event) => {
              const title = event.target.value;
              setPost((current) =>
                current
                  ? {
                      ...current,
                      title,
                      slug: slugTouched ? current.slug : slugifyTitle(title),
                    }
                  : current,
              );
            }}
          />
        </label>
        <label className="block text-sm font-medium">
          Endereço
          <input
            className="mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
            value={post.slug}
            onChange={(event) => {
              setSlugTouched(true);
              setPost((current) =>
                current ? { ...current, slug: event.target.value } : current,
              );
            }}
          />
        </label>
        <label className="block text-sm font-medium">
          Resumo da listagem
          <textarea
            className="mt-1 min-h-20 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
            value={post.excerpt}
            onChange={(event) =>
              setPost((current) =>
                current ? { ...current, excerpt: event.target.value } : current,
              )
            }
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Tipo
            <select
              className="mt-1 min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3"
              value={post.kind}
              onChange={(event) =>
                setPost((current) =>
                  current
                    ? { ...current, kind: event.target.value as MediaKind }
                    : current,
                )
              }
            >
              <option value="article">Matéria</option>
              <option value="photo">Galeria</option>
              <option value="video">Vídeo</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Status
            <select
              className="mt-1 min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3"
              value={post.status}
              onChange={(event) =>
                setPost((current) =>
                  current
                    ? { ...current, status: event.target.value as MediaStatus }
                    : current,
                )
              }
            >
              <option value="draft">Rascunho</option>
              <option value="published">Publicado</option>
            </select>
          </label>
        </div>
        {!postId || post.status !== "published" ? (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                className="h-5 w-5 accent-[var(--primary)]"
                checked={notifyAll}
                onChange={(event) => setNotifyAll(event.target.checked)}
              />
              <span>
                Notificar todas as contas quando este post for publicado
              </span>
            </label>
            <p className="text-sm text-[var(--muted)]">
              A notificação é enviada ao salvar o post como publicado. O padrão
              é enviar.
            </p>
          </div>
        ) : null}
        <MediaSourceField
          label="Capa"
          placeholder="https://… ou /caminho/da-imagem"
          accept="image/*"
          value={post.coverUrl ?? ""}
          onChange={(coverUrl) =>
            setPost((current) => (current ? { ...current, coverUrl } : current))
          }
          onError={setError}
        />
        <MediaSourceField
          label="Áudio de abertura"
          placeholder="https://… ou arquivo de áudio"
          accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm,.mp3,.m4a,.ogg,.wav"
          value={post.themeAudioUrl ?? ""}
          onChange={(themeAudioUrl) =>
            setPost((current) =>
              current ? { ...current, themeAudioUrl } : current,
            )
          }
          onError={setError}
        />
      </div>

      <section className="mt-8" aria-labelledby="estrutura-do-post">
        <h2 id="estrutura-do-post" className="text-lg font-semibold">
          Estrutura
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {blocks.length} {blocks.length === 1 ? "bloco" : "blocos"}. O novo bloco entra depois do que estiver aberto.
        </p>
        <div className="mt-3">
          <PostStructure
            blocks={blocks}
            openId={openBlockId}
            onOpen={setOpenBlockId}
            onReorder={updateBlocks}
            onRemove={removeBlock}
          >
            {(block) => (
              <PostBlockFields
                block={block}
                onChange={(next) =>
                  updateBlocks(blocks.map((item) => (item.id === block.id ? next : item)))
                }
                onError={setError}
              />
            )}
          </PostStructure>
        </div>
      </section>

      <div className="mt-4 flex flex-wrap gap-2">
        {(["text", "section", "image", "album", "video", "audio"] as const).map(
          (type) => (
            <button
              key={type}
              type="button"
              className="btn-outline-primary min-h-11 px-4 text-sm"
              onClick={() => insertBlock(type)}
            >
              Adicionar {blockKindLabel(type).toLowerCase()}
            </button>
          ),
        )}
      </div>

      <section className="mt-10 border-t border-[var(--border)] pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">Prévia do conteúdo</h2>
            <p className="mt-1 max-w-xl text-sm text-[var(--muted)]">
              Arraste para o lado para colocar um bloco ao lado de outro. O canto muda a largura; a altura acompanha a foto e os blocos de baixo sobem junto. A legenda permanece logo abaixo da imagem.
            </p>
          </div>
          {blocks.some((block) => block.frame) ? (
            <button
              type="button"
              className="btn-outline-primary min-h-11 px-4 text-sm"
              onClick={() => updateBlocks(withoutFrames(blocks))}
            >
              Restaurar fluxo
            </button>
          ) : null}
        </div>
        <PostBlocks blocks={blocks} arrange onArrange={updateBlocks} />
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--card)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-3xl justify-end">
          <button
            type="button"
            className="btn-primary min-h-11 px-5"
            disabled={saving}
            onClick={() => void save()}
          >
            {saving ? (
              <MusicLoader compact label="Salvando…" />
            ) : postId ? (
              "Salvar post"
            ) : (
              "Criar post"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
