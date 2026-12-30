"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { AuthorStoryPhotosField } from "@/components/communityStories/AuthorStoryPhotosField";
import {
  CommunityStoriesAlert,
  CommunityStoriesBackLink,
  CommunityStoriesFormActions,
  CommunityStoriesInlineLink,
  CommunityStoriesPortalPage,
} from "@/components/communityStories/CommunityStoriesLayout";
import { communityStoryNotePanelClass } from "@/components/communityStories/communityStoryCardStyles";
import { MusicLoader } from "@/components/MusicLoader";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormView } from "@/components/forms/core/FormView";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { useAuth } from "@/contexts/AuthContext";
import {
  getMyCommunityStory,
  patchMyCommunityStory,
  submitMyCommunityStory,
  uploadCommunityStoryFile,
} from "@/domains/communityStories/api";
import {
  authorStoryPhotosForEdit,
  hasRejectedPhotoReviews,
  parseAuthorCorrectionFeedback,
  type AuthorStoryPhotoRow,
} from "@/domains/communityStories/authorEditContent";
import { communityStoryCurationNoteSurfaceClass } from "@/domains/communityStories/communityStorySurfaces";
import {
  authorStoryHasContent,
  authorStoryRequestBody,
} from "@/domains/communityStories/authorStoryPayload";
import type { CommunityStoryStatus } from "@/domains/communityStories/types";
import {
  storyDraftSaveSchema,
  storyDraftSchema,
  type StoryDraftFormValues,
} from "@/domains/communityStories/schemas/storyDraft.schema";
import { failureMessage } from "@/lib/userMessages";

export default function EditMyCommunityStoryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const storyId = Number(params?.id);
  const { isHydrated, isLoggedIn } = useAuth();
  const [photoRows, setPhotoRows] = useState<AuthorStoryPhotoRow[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [storyStatus, setStoryStatus] = useState<CommunityStoryStatus | null>(
    null,
  );
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [curatorNote, setCuratorNote] = useState<string | null>(null);
  const [photoCorrectionsOnly, setPhotoCorrectionsOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<StoryDraftFormValues>({
    resolver: zodResolver(storyDraftSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      body: "",
      displayMode: "full",
      imageRightsAccepted: false,
      editorialAccepted: false,
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) {
      router.replace(
        `/login?voltar=${encodeURIComponent(`/communityStories/minhas/${storyId}/editar`)}`,
      );
      return;
    }
    if (!Number.isFinite(storyId)) {
      setError("Relato inválido.");
      setLoading(false);
      return;
    }
    getMyCommunityStory(storyId)
      .then((story) => {
        if (story.status !== "revision_requested" && story.status !== "draft") {
          setError("Este relato não está aberto para edição.");
          return;
        }
        setStoryStatus(story.status);
        const snapshot = story.authorSnapshot;
        form.reset({
          title: snapshot.title,
          excerpt: snapshot.excerpt,
          body: snapshot.body,
          displayMode: snapshot.displayMode,
          imageRightsAccepted: snapshot.imageRightsAccepted ?? false,
          editorialAccepted: snapshot.editorialAccepted ?? false,
        });
        setPhotoRows(
          authorStoryPhotosForEdit(
            snapshot,
            story.curatedSnapshot,
            story.authorFeedback,
          ),
        );
        const { generalMessage, autoPhotoListInText } =
          parseAuthorCorrectionFeedback(story.authorFeedback);
        setCuratorNote(generalMessage);
        setPhotoCorrectionsOnly(
          autoPhotoListInText &&
            !generalMessage &&
            hasRejectedPhotoReviews(story.curatedSnapshot, story.authorFeedback),
        );
      })
      .catch((caught: unknown) =>
        setError(failureMessage(caught, "Não foi possível carregar o relato.")),
      )
      .finally(() => setLoading(false));
  }, [form, isHydrated, isLoggedIn, router, storyId]);

  async function onPickPhotos(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const next: string[] = [];
      for (const file of Array.from(files).slice(0, 10)) {
        next.push(await uploadCommunityStoryFile(file));
      }
      setPhotoRows((current) =>
        [
          ...current,
          ...next.map((src) => ({
            src,
            alt: form.getValues("title") || "Foto do relato",
            rejected: false,
            rejectionReason: "",
          })),
        ].slice(0, 10),
      );
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível enviar a foto."));
    } finally {
      setUploading(false);
    }
  }

  function photoSources() {
    return photoRows.map((photo) => ({
      src: photo.src,
      alt: photo.alt,
    }));
  }

  function validateDraft() {
    const values = form.getValues();
    const parsed = storyDraftSaveSchema.safeParse(values);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const field = issue?.path[0];
      if (typeof field === "string") {
        form.setError(field as keyof StoryDraftFormValues, {
          message: issue.message,
        });
      }
      setError(issue?.message ?? "Revise título e resumo para salvar.");
      return null;
    }
    if (!authorStoryHasContent(values.body, photoRows.length)) {
      setError(
        "Escreva algo no relato ou mantenha ao menos uma foto para salvar.",
      );
      return null;
    }
    return parsed.data;
  }

  async function onSaveDraft() {
    const values = validateDraft();
    if (!values) return;
    setSavingDraft(true);
    setError(null);
    setSaveNotice(null);
    try {
      await patchMyCommunityStory(
        storyId,
        authorStoryRequestBody(values, photoSources()),
      );
      setSaveNotice("Rascunho salvo. Você pode voltar depois em Meus relatos.");
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível salvar o rascunho."));
    } finally {
      setSavingDraft(false);
    }
  }

  async function onSubmit(values: StoryDraftFormValues) {
    setSubmitting(true);
    setError(null);
    setSaveNotice(null);
    try {
      await patchMyCommunityStory(
        storyId,
        authorStoryRequestBody(values, photoSources()),
      );
      await submitMyCommunityStory(storyId);
      router.push("/communityStories/minhas");
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível reenviar seu relato."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!isHydrated || !isLoggedIn || loading) {
    return <MusicLoader label="Preparando formulário…" />;
  }

  const eyebrow = (
    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--portal-link)]">
      Comunidade
    </span>
  );

  if (error && !form.getValues("title")) {
    return (
      <CommunityStoriesPortalPage>
        <CommunityStoriesAlert>{error}</CommunityStoriesAlert>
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
      <CommunityStoriesBackLink href="/communityStories/minhas">
        Meus relatos
      </CommunityStoriesBackLink>
    <FormView
      eyebrow={eyebrow}
      title="Ajustar relato"
      description="Corrija o texto ou as fotos conforme o pedido da equipe e envie de novo para curadoria."
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      formClassName="flex flex-col gap-6"
      className="mt-2"
    >
      <FormProvider {...form}>
        {curatorNote ? (
          <p className={communityStoryNotePanelClass}>
            <strong className="text-[var(--foreground)]">Pedido da curadoria:</strong>{" "}
            {curatorNote}
          </p>
        ) : photoCorrectionsOnly ? (
          <p
            className={`${communityStoryCurationNoteSurfaceClass} p-4 text-sm text-[var(--foreground)]`}
          >
            <strong>Pedido da curadoria:</strong> ajuste as fotos marcadas
            abaixo conforme o motivo informado.
          </p>
        ) : null}
        <FormStageField name="title" label="Título" required />
        <FormStageField
          name="excerpt"
          label="Resumo"
          type="textarea"
          required
          optionalMessage="Uma linha que aparece na listagem."
        />
        <FormStageField
          name="body"
          label="Seu relato"
          type="textarea"
          required
        />
        <Controller
          name="displayMode"
          control={form.control}
          render={({ field, fieldState }) => (
            <FormFieldValidationShell
              name={field.name}
              label="Como exibir seu nome"
              required
              value={field.value}
              state={fieldState.error ? "invalid" : field.value ? "valid" : "warning"}
              message={fieldState.error?.message}
              renderControl={() => (
                <select
                  id="displayMode"
                  className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                >
                  <option value="full">Nome completo</option>
                  <option value="initials">Somente iniciais</option>
                </select>
              )}
            />
          )}
        />
        <AuthorStoryPhotosField
          photos={photoRows}
          uploading={uploading}
          maxPhotos={10}
          onPickFiles={onPickPhotos}
          onRemove={(src) =>
            setPhotoRows((current) => current.filter((photo) => photo.src !== src))
          }
        />
        <Controller
          name="imageRightsAccepted"
          control={form.control}
          render={({ field, fieldState }) => (
            <FormFieldValidationShell
              name={field.name}
              label="Direito de imagem"
              required
              value={field.value ? "sim" : ""}
              state={fieldState.error ? "invalid" : field.value ? "valid" : "warning"}
              message={fieldState.error?.message}
              renderControl={() => (
                <IconCheckbox
                  id="imageRightsAccepted-edit"
                  icon="image"
                  label="Confirmo que tenho direito de uso das imagens enviadas."
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          )}
        />
        <Controller
          name="editorialAccepted"
          control={form.control}
          render={({ field, fieldState }) => (
            <FormFieldValidationShell
              name={field.name}
              label="Revisão editorial"
              required
              value={field.value ? "sim" : ""}
              state={fieldState.error ? "invalid" : field.value ? "valid" : "warning"}
              message={fieldState.error?.message}
              renderControl={() => (
                <IconCheckbox
                  id="editorialAccepted-edit"
                  icon="edit_note"
                  label="Aceito que a banda revise ortografia e organização antes de publicar."
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          )}
        />
        {error ? <CommunityStoriesAlert>{error}</CommunityStoriesAlert> : null}
        {saveNotice ? (
          <p role="status" className="text-sm text-[var(--foreground)]">
            {saveNotice}
          </p>
        ) : null}
        <CommunityStoriesFormActions
          cancelHref="/communityStories/minhas"
          draftLabel={
            storyStatus === "draft" ? "Salvar rascunho" : undefined
          }
          onSaveDraft={
            storyStatus === "draft" ? () => void onSaveDraft() : undefined
          }
          savingDraft={savingDraft}
          submitLabel={
            storyStatus === "draft"
              ? "Enviar para curadoria"
              : "Reenviar para curadoria"
          }
          submitting={submitting}
          submitDisabled={uploading}
        />
      </FormProvider>
    </FormView>
    </CommunityStoriesPortalPage>
  );
}