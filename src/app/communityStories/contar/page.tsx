"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  CommunityStoriesAlert,
  CommunityStoriesFormActions,
  CommunityStoriesInlineLink,
  CommunityStoriesPortalPage,
  CommunityStoriesBackLink,
} from "@/components/communityStories/CommunityStoriesLayout";
import { CommunityStoryPhotoUploadField } from "@/components/communityStories/CommunityStoryPhotoUploadField";
import { MusicLoader } from "@/components/MusicLoader";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormView } from "@/components/forms/core/FormView";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { useAuth } from "@/contexts/AuthContext";
import {
  createMyCommunityStory,
  patchMyCommunityStory,
  submitMyCommunityStory,
  uploadCommunityStoryFile,
} from "@/domains/communityStories/api";
import {
  authorStoryHasContent,
  authorStoryRequestBody,
} from "@/domains/communityStories/authorStoryPayload";
import {
  storyDraftSaveSchema,
  storyDraftSchema,
  type StoryDraftFormValues,
} from "@/domains/communityStories/schemas/storyDraft.schema";
import { failureMessage } from "@/lib/userMessages";

const eyebrow = (
  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--portal-link)]">
    Comunidade
  </span>
);

export default function CommunityStoryContarPage() {
  const router = useRouter();
  const { isHydrated, isLoggedIn } = useAuth();
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftId, setDraftId] = useState<number | null>(null);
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
        `/login?voltar=${encodeURIComponent("/communityStories/contar")}`,
      );
    }
  }, [isHydrated, isLoggedIn, router]);

  async function onPickPhotos(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const next: string[] = [];
      for (const file of Array.from(files).slice(0, 10)) {
        next.push(await uploadCommunityStoryFile(file));
      }
      setPhotoUrls((current) => [...current, ...next].slice(0, 10));
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível enviar a foto."));
    } finally {
      setUploading(false);
    }
  }

  function photoSources() {
    return photoUrls.map((src) => ({ src }));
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
      setError(issue?.message ?? "Revise título e resumo para salvar o rascunho.");
      return null;
    }
    if (!authorStoryHasContent(values.body, photoUrls.length)) {
      setError(
        "Escreva algo no relato ou adicione ao menos uma foto para salvar o rascunho.",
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
    try {
      const payload = authorStoryRequestBody(values, photoSources());
      const story = draftId
        ? await patchMyCommunityStory(draftId, payload)
        : await createMyCommunityStory(payload);
      setDraftId(story.id);
      router.push(`/communityStories/minhas/${story.id}/editar`);
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível salvar o rascunho."));
    } finally {
      setSavingDraft(false);
    }
  }

  async function onSubmit(values: StoryDraftFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const payload = authorStoryRequestBody(values, photoSources());
      const story = draftId
        ? await patchMyCommunityStory(draftId, payload)
        : await createMyCommunityStory(payload);
      await submitMyCommunityStory(story.id);
      router.push("/communityStories/minhas");
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível enviar seu relato."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!isHydrated || !isLoggedIn) {
    return (
      <CommunityStoriesPortalPage>
        <MusicLoader label="Preparando formulário…" />
      </CommunityStoriesPortalPage>
    );
  }

  return (
    <CommunityStoriesPortalPage>
      <CommunityStoriesBackLink href="/communityStories">
        Relatos da comunidade
      </CommunityStoriesBackLink>
      <FormView
        eyebrow={eyebrow}
        title="Enviar relato"
        description="Conte sua experiência com a banda. Você pode salvar rascunho e enviar para curadoria quando estiver pronto."
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        formClassName="flex flex-col gap-6"
        className="mt-2"
      >
        <FormProvider {...form}>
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
                state={
                  fieldState.error ? "invalid" : field.value ? "valid" : "warning"
                }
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
          <CommunityStoryPhotoUploadField
            inputId="story-photos"
            photoUrls={photoUrls}
            uploading={uploading}
            maxPhotos={10}
            onPickFiles={onPickPhotos}
            onRemove={(src) =>
              setPhotoUrls((current) => current.filter((url) => url !== src))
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
                state={
                  fieldState.error ? "invalid" : field.value ? "valid" : "warning"
                }
                message={fieldState.error?.message}
                renderControl={() => (
                  <IconCheckbox
                    id="imageRightsAccepted"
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
                state={
                  fieldState.error ? "invalid" : field.value ? "valid" : "warning"
                }
                message={fieldState.error?.message}
                renderControl={() => (
                  <IconCheckbox
                    id="editorialAccepted"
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
          <CommunityStoriesFormActions
            cancelHref="/communityStories"
            draftLabel="Salvar rascunho"
            onSaveDraft={() => void onSaveDraft()}
            savingDraft={savingDraft}
            submitLabel="Enviar para curadoria"
            submitting={submitting}
            submitDisabled={uploading}
          />
        </FormProvider>
      </FormView>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        <CommunityStoriesInlineLink href="/communityStories/minhas">
          Ver meus relatos
        </CommunityStoriesInlineLink>
      </p>
    </CommunityStoriesPortalPage>
  );
}