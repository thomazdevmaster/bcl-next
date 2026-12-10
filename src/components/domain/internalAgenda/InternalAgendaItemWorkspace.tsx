"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import { PollEventWorkspace } from "@/components/domain/polls/PollEventWorkspace";
import { MusicLoader } from "@/components/MusicLoader";
import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  createInternalAgendaPollEvent,
  getInternalAgendaItem,
  listInternalAgendaCategories,
  listInternalAgendaParticipantStatuses,
  updateInternalAgendaItem,
} from "@/domains/internalAgenda/api";
import { mergeParticipantRecipientsIntoAudience } from "@/domains/internalAgenda/publishNotificationAudience";
import { listDocuments } from "@/domains/documents/api";
import {
  itemFormToApiPayload,
  itemToFormValues,
} from "@/domains/internalAgenda/formPayload";
import {
  internalAgendaItemSchema,
  type InternalAgendaItemFormValues,
} from "@/domains/internalAgenda/schemas/item.schema";
import { internalAgendaItemTabStatuses } from "@/domains/internalAgenda/itemTabStatus";
import {
  internalAgendaTabDefinitions,
  internalAgendaTabsForCategory,
  nextInternalAgendaTab,
  previousInternalAgendaTab,
  type InternalAgendaItemTab,
} from "@/domains/internalAgenda/categoryTabs";
import {
  canSelectInternalAgendaTab,
  internalAgendaCanAdvanceFromTab,
  internalAgendaInitialMaxReachableTabIndex,
  internalAgendaTabIndex,
} from "@/domains/internalAgenda/tabProgress";
import {
  internalAgendaParticipantsDefaultValues,
  internalAgendaParticipantsSchema,
  type InternalAgendaParticipantsFormValues,
} from "@/domains/internalAgenda/schemas/participants.schema";
import { resolveParticipantsAudienceDefaults } from "@/domains/internalAgenda/participantsAudienceDefaults";
import {
  internalAgendaItemPath,
  internalAgendaTabFromSecaoParam,
  isInternalAgendaViewOnlyMode,
} from "@/domains/internalAgenda/itemRoutes";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import type { DocumentRecord } from "@/domains/documents/types";
import { userFacingError } from "@/lib/userMessages";

import { InternalAgendaDadosTab } from "./InternalAgendaDadosTab";
import { InternalAgendaDocumentsTab } from "./InternalAgendaDocumentsTab";
import { InternalAgendaParticipantsTab } from "./InternalAgendaParticipantsTab";
import { InternalAgendaPublicationTab } from "./InternalAgendaPublicationTab";
import { InternalAgendaPublishDialog } from "./InternalAgendaPublishDialog";
import { InternalAgendaRepertoireTab } from "./InternalAgendaRepertoireTab";
import { InternalAgendaThemeAudioTab } from "./InternalAgendaThemeAudioTab";
import {
  pollEventAudienceFromSnapshot,
  type PollEventAudienceFormValues,
} from "@/domains/polls/schemas/pollEventAudience.schema";
import { publicationSettingsFromDraft } from "@/domains/internalAgenda/schemas/publicationSettings.schema";
import { InternalAgendaTabFooter } from "./InternalAgendaTabFooter";
import { InternalAgendaViewCloseBar } from "./InternalAgendaViewCloseBar";

async function participantsFormValuesFromItem(
  detail: InternalAgendaItemDetail,
  notificationBody = "",
): Promise<InternalAgendaParticipantsFormValues> {
  const audience = await resolveParticipantsAudienceDefaults(detail);
  return {
    ...internalAgendaParticipantsDefaultValues,
    ...audience,
    notificationTitle: detail.title.trim() || "",
    notificationBody,
  };
}

const INTERNAL_AGENDA_LIST_HREF = "/gestao/secretaria/agenda-interna";

export function InternalAgendaItemWorkspace({ itemId }: { itemId: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const secaoParam = searchParams.get("secao");
  const { roles, permissions } = useAuth();
  const canUpdate = can(roles, "internal_agenda", "update", permissions);
  const viewOnly = isInternalAgendaViewOnlyMode(searchParams);
  const canMutate = canUpdate && !viewOnly;
  const [tab, setTab] = useState<InternalAgendaItemTab>("dados");
  const [maxReachableTabIndex, setMaxReachableTabIndex] = useState(0);
  const [dataSaving, setDataSaving] = useState(false);
  const [item, setItem] = useState<InternalAgendaItemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<
    {
      value: string;
      label: string;
      icon: "category";
      presenceRequired: boolean;
    }[]
  >([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [participantsBusy, setParticipantsBusy] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishDefaultAudience, setPublishDefaultAudience] = useState<
    PollEventAudienceFormValues | undefined
  >(undefined);
  const [publicationSettingsSnapshot, setPublicationSettingsSnapshot] =
    useState(publicationSettingsFromDraft(null));
  const [pollBusy, setPollBusy] = useState(false);

  const dataForm = useForm<InternalAgendaItemFormValues>({
    resolver: zodResolver(internalAgendaItemSchema),
    defaultValues: {
      categoryId: "",
      title: "",
      description: "",
      startsAt: "",
      endsAt: "",
      venue: "",
      videoUrl: "",
      coverUrl: "",
      visibility: "internal",
      presenceRequired: false,
    },
  });

  const participantsForm = useForm<InternalAgendaParticipantsFormValues>({
    resolver: zodResolver(internalAgendaParticipantsSchema),
    defaultValues: internalAgendaParticipantsDefaultValues,
  });

  const refreshMaxReachableTabIndex = useCallback(
    (
      detail: InternalAgendaItemDetail,
      documentCount: number,
      dataValues = dataForm.getValues(),
      audienceValues = participantsForm.getValues(),
    ) => {
      setMaxReachableTabIndex(
        internalAgendaInitialMaxReachableTabIndex(
          detail,
          documentCount,
          dataValues,
          audienceValues,
        ),
      );
    },
    [dataForm, participantsForm],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, categories, docs] = await Promise.all([
        getInternalAgendaItem(itemId),
        listInternalAgendaCategories(),
        listDocuments({ internalAgendaItemId: itemId }),
      ]);
      setItem(detail);
      setPublicationSettingsSnapshot(
        publicationSettingsFromDraft(detail.publicationDraft),
      );
      const dataValues = itemToFormValues(detail);
      const participantValues = await participantsFormValuesFromItem(detail);
      dataForm.reset(dataValues);
      participantsForm.reset(participantValues);
      setCategoryOptions(
        categories
          .filter((row) => row.active)
          .map((row) => ({
            value: String(row.id),
            label: row.name,
            icon: "category" as const,
            presenceRequired: row.presenceRequired,
          })),
      );
      setDocuments(docs);
      refreshMaxReachableTabIndex(detail, docs.length, dataValues, participantValues);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar o item."));
    } finally {
      setLoading(false);
    }
    // dataForm/participantsForm são estáveis; não incluir no deps para evitar reload em cada reset.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- itemId
  }, [itemId, refreshMaxReachableTabIndex]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!item) return;
    const available = internalAgendaTabsForCategory(item.category);
    if (!available.includes(tab)) {
      setTab("dados");
    }
  }, [item, tab]);

  const tabDefinitions = useMemo(
    () => (item ? internalAgendaTabDefinitions(item.category) : []),
    [item],
  );

  const persistData = async (
    values: InternalAgendaItemFormValues,
  ): Promise<boolean> => {
    if (!canMutate || item?.status !== "draft") return false;
    setDataSaving(true);
    setError(null);
    try {
      const updated = await updateInternalAgendaItem(
        itemId,
        itemFormToApiPayload(values),
      );
      setItem(updated);
      dataForm.reset(itemToFormValues(updated));
      if (!participantsForm.formState.isDirty) {
        const notificationBody = participantsForm.getValues("notificationBody");
        participantsForm.reset(
          await participantsFormValuesFromItem(updated, notificationBody),
        );
      }
      return true;
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar."));
      return false;
    } finally {
      setDataSaving(false);
    }
  };

  const canOpenTab = useCallback(
    (next: InternalAgendaItemTab) => {
      if (!item) return false;
      if (viewOnly) {
        return internalAgendaTabsForCategory(item.category).includes(next);
      }
      return canSelectInternalAgendaTab(
        next,
        maxReachableTabIndex,
        item.category,
      );
    },
    [item, maxReachableTabIndex, viewOnly],
  );

  const selectTab = useCallback(
    (next: InternalAgendaItemTab) => {
      setTab(next);
      router.replace(
        internalAgendaItemPath(itemId, {
          secao: next,
          visualizar: viewOnly,
        }),
        { scroll: false },
      );
    },
    [itemId, router, viewOnly],
  );

  const handleTabChange = (next: InternalAgendaItemTab) => {
    if (!canOpenTab(next)) return;
    selectTab(next);
  };

  useEffect(() => {
    if (!item) return;
    const fromQuery = internalAgendaTabFromSecaoParam(secaoParam);
    if (!fromQuery) return;
    if (canOpenTab(fromQuery)) {
      setTab(fromQuery);
    }
    // Sincroniza só quando a URL (?secao) muda — não quando maxReachable atualiza,
    // senão Avançar volta para a aba antiga após liberar as seguintes.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- canOpenTab / maxReachable de propósito fora dos deps
  }, [item, secaoParam]);

  const unlockNextTab = () => {
    if (!item) return;
    const currentIndex = internalAgendaTabIndex(tab, item.category);
    setMaxReachableTabIndex((prev) =>
      Math.max(
        prev,
        Math.min(currentIndex + 1, tabDefinitions.length - 1),
      ),
    );
  };

  const tryAdvanceFromTab = (
    from: InternalAgendaItemTab,
    dataValuesOverride?: InternalAgendaItemFormValues,
  ) => {
    if (!item) return;
    const next = nextInternalAgendaTab(from, item.category);
    if (!next) return;
    const statuses = internalAgendaItemTabStatuses({
      dataValues: dataValuesOverride ?? dataForm.getValues(),
      audienceValues: participantsForm.getValues(),
      item,
      documentCount: documents.length,
    });
    if (
      !statuses ||
      !internalAgendaCanAdvanceFromTab(from, statuses, item.category)
    ) {
      setError(
        from === "dados"
          ? "Preencha os dados obrigatórios antes de avançar."
          : from === "documentos"
            ? "Anexe pelo menos um documento antes de avançar."
            : from === "enquetes"
              ? "Crie uma enquete antes de avançar."
              : from === "repertorio"
                ? "Selecione pelo menos uma música antes de avançar."
                : from === "audio"
                  ? "Informe o áudio tema antes de avançar."
                  : "Conclua esta etapa antes de avançar.",
      );
      if (from === "dados") {
        void dataForm.trigger();
      }
      if (from === "participantes") {
        void participantsForm.trigger();
      }
      return;
    }
    setError(null);
    unlockNextTab();
    selectTab(next);
  };

  const createPoll = async () => {
    if (!canMutate || pollBusy || item?.pollEventId) return;
    setPollBusy(true);
    try {
      const updated = await createInternalAgendaPollEvent(itemId);
      setItem(updated);
      refreshMaxReachableTabIndex(updated, documents.length);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível criar a enquete."));
    } finally {
      setPollBusy(false);
    }
  };

  const watchedData = useWatch({ control: dataForm.control });
  const watchedAudience = useWatch({ control: participantsForm.control });

  const tabOptions = useMemo(() => {
    if (!item) return tabDefinitions;
    const statuses = internalAgendaItemTabStatuses({
      dataValues: (watchedData ??
        dataForm.getValues()) as InternalAgendaItemFormValues,
      audienceValues: {
        ...participantsForm.getValues(),
        ...(watchedAudience ?? {}),
      } as PollEventAudienceFormValues,
      item,
      documentCount: documents.length,
    });
    return tabDefinitions.map((option) => ({
      ...option,
      completionStatus:
        statuses[option.value] === "complete" ? ("complete" as const) : undefined,
    }));
  }, [
    documents.length,
    item,
    tabDefinitions,
    watchedData,
    watchedAudience,
    dataForm,
    participantsForm,
  ]);

  const activePanelId =
    tabDefinitions.find((option) => option.value === tab)?.panelId ??
    "internal-agenda-item-panel";

  if (loading) {
    return <MusicLoader label="Carregando item…" />;
  }

  if (!item) {
    return (
      <p className="text-sm text-[var(--danger)]" role="alert">
        {error ?? "Item não encontrado."}
      </p>
    );
  }

  const isDraft = item.status === "draft";
  const isPublished = item.status === "published";
  const isCancelled = item.status === "cancelled";
  const canEditCoreData = canMutate && isDraft;
  const canEditAttachments = canMutate && !isCancelled;
  const participantAudienceMode = !canMutate || isCancelled
    ? "none"
    : isPublished
      ? "add-only"
      : "replace";

  return (
    <section className="mx-auto w-full space-y-5">
      <header className="space-y-2">
        <Link
          href="/gestao/secretaria/agenda-interna"
          className="text-sm text-[var(--primary)] underline-offset-2 hover:underline"
        >
          ← Agenda e eventos
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">
          {item.title.trim() || "Novo evento"}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          {item.categoryName} ·{" "}
          {item.status === "published"
            ? "Publicado"
            : item.status === "cancelled"
              ? "Cancelado"
              : "Rascunho"}{" "}
          ·{" "}
          {item.visibility === "public" ? "Público" : "Interno"}
          {viewOnly ? " · Visualização" : ""}
        </p>
      </header>

      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}

      <ResponsiveTabs
        label="Seções do item"
        options={tabOptions}
        value={tab}
        onChange={handleTabChange}
        canSelectTab={(value) => canOpenTab(value)}
      >
        <div
          id={activePanelId}
          role="tabpanel"
          className="min-w-0 p-3 sm:p-4"
        >
          {tab === "dados" ? (
            <FormProvider {...dataForm}>
              <form
                className="space-y-4"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                }}
              >
                <InternalAgendaDadosTab
                  canUpdate={canEditCoreData}
                  saving={dataSaving}
                  hideReturnToList={viewOnly}
                  categoryOptions={categoryOptions}
                  onCancel={() => dataForm.reset(itemToFormValues(item))}
                  onSaveDraftClose={async () => {
                    await dataForm.handleSubmit(async (values) => {
                      const ok = await persistData(values);
                      if (ok) {
                        window.location.assign(
                          "/gestao/secretaria/agenda-interna",
                        );
                      }
                    })();
                  }}
                  onAdvance={async () => {
                    await dataForm.handleSubmit(
                      async (values) => {
                        const ok = await persistData(values);
                        if (!ok) return;
                        tryAdvanceFromTab("dados", values);
                      },
                      () => {
                        setError(
                          "Preencha os dados obrigatórios antes de avançar.",
                        );
                      },
                    )();
                  }}
                />
              </form>
            </FormProvider>
          ) : null}

          {tab === "participantes" ? (
            <FormProvider {...participantsForm}>
              <InternalAgendaParticipantsTab
                itemId={itemId}
                item={item}
                canUpdate={canMutate && !isCancelled}
                audienceEditMode={participantAudienceMode}
                busy={participantsBusy}
                onBusyChange={setParticipantsBusy}
                onItemUpdated={async (updated) => {
                  setItem(updated);
                  const notificationBody =
                    participantsForm.getValues("notificationBody");
                  participantsForm.reset(
                    await participantsFormValuesFromItem(
                      updated,
                      notificationBody,
                    ),
                  );
                }}
                onCancel={async () => {
                  const notificationBody =
                    participantsForm.getValues("notificationBody");
                  participantsForm.reset(
                    await participantsFormValuesFromItem(
                      item,
                      notificationBody,
                    ),
                  );
                }}
                onBack={() => selectTab("dados")}
                onSaveDraftClose={() => {
                  window.location.assign("/gestao/secretaria/agenda-interna");
                }}
                onAdvance={() => {
                  tryAdvanceFromTab("participantes");
                }}
              />
            </FormProvider>
          ) : null}

          {tab === "documentos" ? (
            <InternalAgendaDocumentsTab
              itemId={itemId}
              item={item}
              canUpdate={canEditAttachments}
              canDelete={can(roles, "documents", "delete", permissions)}
              onBack={() => {
                const previous = previousInternalAgendaTab(
                  "documentos",
                  item.category,
                );
                if (previous) selectTab(previous);
              }}
              onCancel={() => {
                window.location.assign(INTERNAL_AGENDA_LIST_HREF);
              }}
              onSaveDraftClose={() => {
                window.location.assign(INTERNAL_AGENDA_LIST_HREF);
              }}
              onAdvance={() => tryAdvanceFromTab("documentos")}
              onDocumentsChange={() => void load()}
            />
          ) : null}

          {tab === "enquetes" ? (
            <div className="space-y-4">
              {item.pollEventId ? (
                <PollEventWorkspace
                  eventId={item.pollEventId}
                  embedded
                />
              ) : canEditAttachments ? (
                <button
                  type="button"
                  className="btn-primary min-h-11 px-4"
                  disabled={pollBusy}
                  onClick={() => void createPoll()}
                >
                  {pollBusy ? "Criando…" : "Criar enquete para este item"}
                </button>
              ) : (
                <p className="text-[var(--muted)]">Nenhuma enquete vinculada.</p>
              )}
              <InternalAgendaTabFooter
                canUpdate={canEditAttachments}
                busy={pollBusy}
                onBack={() => {
                  const previous = previousInternalAgendaTab(
                    "enquetes",
                    item.category,
                  );
                  if (previous) selectTab(previous);
                }}
                onCancel={() => {
                  window.location.assign(INTERNAL_AGENDA_LIST_HREF);
                }}
                onSaveDraftClose={() => {
                  window.location.assign(INTERNAL_AGENDA_LIST_HREF);
                }}
                onAdvance={() => tryAdvanceFromTab("enquetes")}
              />
            </div>
          ) : null}

          {tab === "repertorio" ? (
            <InternalAgendaRepertoireTab
              itemId={itemId}
              item={item}
              canUpdate={canEditCoreData}
              onBack={() => {
                const previous = previousInternalAgendaTab(
                  "repertorio",
                  item.category,
                );
                if (previous) selectTab(previous);
              }}
              onCancel={() => {
                window.location.assign(INTERNAL_AGENDA_LIST_HREF);
              }}
              onSaveDraftClose={() => {
                window.location.assign(INTERNAL_AGENDA_LIST_HREF);
              }}
              onAdvance={() => tryAdvanceFromTab("repertorio")}
              onItemUpdated={(updated) => {
                setItem(updated);
                refreshMaxReachableTabIndex(updated, documents.length);
              }}
            />
          ) : null}

          {tab === "audio" ? (
            <InternalAgendaThemeAudioTab
              itemId={itemId}
              item={item}
              canUpdate={canEditCoreData}
              onBack={() => {
                const previous = previousInternalAgendaTab("audio", item.category);
                if (previous) selectTab(previous);
              }}
              onCancel={() => {
                window.location.assign(INTERNAL_AGENDA_LIST_HREF);
              }}
              onSaveDraftClose={() => {
                window.location.assign(INTERNAL_AGENDA_LIST_HREF);
              }}
              onAdvance={() => tryAdvanceFromTab("audio")}
              onItemUpdated={(updated) => {
                setItem(updated);
                refreshMaxReachableTabIndex(updated, documents.length);
              }}
            />
          ) : null}

          {tab === "publicacao" ? (
            <InternalAgendaPublicationTab
              itemId={itemId}
              item={item}
              canUpdate={canEditCoreData}
              hideViewActions={viewOnly}
              listHref={INTERNAL_AGENDA_LIST_HREF}
              onBack={() => {
                const previous = previousInternalAgendaTab(
                  "publicacao",
                  item.category,
                );
                if (previous) selectTab(previous);
              }}
              onSaved={(updated) => {
                setItem(updated);
                setPublicationSettingsSnapshot(
                  publicationSettingsFromDraft(updated.publicationDraft),
                );
                refreshMaxReachableTabIndex(updated, documents.length);
              }}
              onPublish={(settings) => {
                setPublicationSettingsSnapshot(settings);
                void (async () => {
                  if (!item) return;
                  try {
                    const baseAudience =
                      await resolveParticipantsAudienceDefaults(item);
                    const { recipients } =
                      await listInternalAgendaParticipantStatuses(itemId);
                    setPublishDefaultAudience(
                      mergeParticipantRecipientsIntoAudience(
                        baseAudience,
                        recipients,
                      ),
                    );
                  } catch {
                    setPublishDefaultAudience(
                      pollEventAudienceFromSnapshot(
                        item.participantAudience as Parameters<
                          typeof pollEventAudienceFromSnapshot
                        >[0],
                      ),
                    );
                  }
                  setPublishOpen(true);
                })();
              }}
            />
          ) : null}

          {viewOnly ? (
            <InternalAgendaViewCloseBar listHref={INTERNAL_AGENDA_LIST_HREF} />
          ) : null}
        </div>
      </ResponsiveTabs>

      <InternalAgendaPublishDialog
        open={publishOpen}
        itemId={itemId}
        itemTitle={item.title}
        itemDescription={item.description}
        itemVisibility={item.visibility}
        publicationSettings={publicationSettingsSnapshot}
        defaultAudience={
          publishDefaultAudience ??
          pollEventAudienceFromSnapshot(
            item.participantAudience as Parameters<
              typeof pollEventAudienceFromSnapshot
            >[0],
          )
        }
        participantCount={item.participantCount}
        onClose={() => setPublishOpen(false)}
        onPublished={() => void load()}
      />
    </section>
  );
}