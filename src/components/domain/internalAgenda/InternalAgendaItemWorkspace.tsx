"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  updateInternalAgendaItem,
} from "@/domains/internalAgenda/api";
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
import { pollEventAudienceFromSnapshot } from "@/domains/polls/schemas/pollEventAudience.schema";
import { publicationSettingsFromDraft } from "@/domains/internalAgenda/schemas/publicationSettings.schema";
import { InternalAgendaTabFooter } from "./InternalAgendaTabFooter";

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

const INTERNAL_AGENDA_ITEM_TABS = new Set<InternalAgendaItemTab>([
  "dados",
  "participantes",
  "documentos",
  "enquetes",
  "repertorio",
  "audio",
  "publicacao",
]);

function internalAgendaTabFromQuery(
  value: string | null,
): InternalAgendaItemTab | null {
  if (!value || !INTERNAL_AGENDA_ITEM_TABS.has(value as InternalAgendaItemTab)) {
    return null;
  }
  return value as InternalAgendaItemTab;
}

export function InternalAgendaItemWorkspace({ itemId }: { itemId: number }) {
  const searchParams = useSearchParams();
  const { roles, permissions } = useAuth();
  const canUpdate = can(roles, "internal_agenda", "update", permissions);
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
    if (!canUpdate || item?.status !== "draft") return false;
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

  const handleTabChange = (next: InternalAgendaItemTab) => {
    if (!item) return;
    if (!canSelectInternalAgendaTab(next, maxReachableTabIndex, item.category))
      return;
    setTab(next);
  };

  useEffect(() => {
    if (!item) return;
    const fromQuery = internalAgendaTabFromQuery(searchParams.get("secao"));
    if (!fromQuery) return;
    if (
      canSelectInternalAgendaTab(
        fromQuery,
        maxReachableTabIndex,
        item.category,
      )
    ) {
      setTab(fromQuery);
    }
  }, [item, maxReachableTabIndex, searchParams]);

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

  const resolveTabStatuses = useCallback(() => {
    if (!item) return null;
    return internalAgendaItemTabStatuses({
      dataValues: dataForm.getValues(),
      audienceValues: participantsForm.getValues(),
      item,
      documentCount: documents.length,
    });
  }, [dataForm, documents.length, item, participantsForm]);

  const tryAdvanceFromTab = (from: InternalAgendaItemTab) => {
    if (!item) return;
    const next = nextInternalAgendaTab(from, item.category);
    if (!next) return;
    const statuses = resolveTabStatuses();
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
    setTab(next);
  };

  const createPoll = async () => {
    if (!canUpdate || pollBusy || item?.pollEventId) return;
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
      audienceValues:
        watchedAudience ?? participantsForm.getValues(),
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
  const canEditCoreData = canUpdate && isDraft;
  const canEditAttachments = canUpdate && !isCancelled;
  const participantAudienceMode = !canUpdate || isCancelled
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
          ← Agenda interna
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
        canSelectTab={(value) =>
          canSelectInternalAgendaTab(
            value,
            maxReachableTabIndex,
            item.category,
          )
        }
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
                        tryAdvanceFromTab("dados");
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
                canUpdate={canUpdate && !isCancelled}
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
                onBack={() => setTab("dados")}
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
                if (previous) setTab(previous);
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
                  if (previous) setTab(previous);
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
                if (previous) setTab(previous);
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
                if (previous) setTab(previous);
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
              listHref={INTERNAL_AGENDA_LIST_HREF}
              onBack={() => {
                const previous = previousInternalAgendaTab(
                  "publicacao",
                  item.category,
                );
                if (previous) setTab(previous);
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
                setPublishOpen(true);
              }}
            />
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
        defaultAudience={pollEventAudienceFromSnapshot(
          item.participantAudience as Parameters<
            typeof pollEventAudienceFromSnapshot
          >[0],
        )}
        onClose={() => setPublishOpen(false)}
        onPublished={() => void load()}
      />
    </section>
  );
}