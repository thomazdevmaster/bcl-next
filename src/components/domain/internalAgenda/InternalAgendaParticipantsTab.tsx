"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { DocumentPublishNotificationFields } from "@/components/domain/documents/DocumentPublishNotificationFields";
import { MusicLoader } from "@/components/MusicLoader";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";
import {
  listInternalAgendaParticipantStatuses,
  setInternalAgendaParticipants,
  updateInternalAgendaItem,
} from "@/domains/internalAgenda/api";
import { formatInternalAgendaAttendanceStatus } from "@/domains/internalAgenda/attendanceLabels";
import {
  audienceHasSelection,
  audienceSyncKey,
  emptyAudienceRequest,
} from "@/domains/internalAgenda/participantsAudienceSync";
import {
  canResendInternalAgendaInvite,
  formatInternalAgendaInviteSentAt,
} from "@/domains/internalAgenda/inviteCooldown";
import type { InternalAgendaParticipantsFormValues } from "@/domains/internalAgenda/schemas/participants.schema";
import type {
  InternalAgendaItemDetail,
  InternalAgendaParticipantRow,
} from "@/domains/internalAgenda/types";
import {
  pollEventAudienceFromSnapshot,
  toPollEventAudienceRequest,
} from "@/domains/polls/schemas/pollEventAudience.schema";
import { userFacingError } from "@/lib/userMessages";

import { InternalAgendaInviteDialog } from "./InternalAgendaInviteDialog";
import { InternalAgendaSkipStepCheckbox } from "./InternalAgendaSkipStepCheckbox";

export type InternalAgendaParticipantAudienceEditMode =
  | "none"
  | "replace"
  | "add-only";

type Props = {
  itemId: number;
  item: InternalAgendaItemDetail;
  canUpdate: boolean;
  audienceEditMode: InternalAgendaParticipantAudienceEditMode;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onItemUpdated: (item: InternalAgendaItemDetail) => void;
  onCancel: () => void;
  onBack: () => void;
  onSaveDraftClose: () => void;
  onAdvance: () => void;
};

export function InternalAgendaParticipantsTab({
  itemId,
  item,
  canUpdate,
  audienceEditMode,
  busy,
  onBusyChange,
  onItemUpdated,
  onCancel,
  onBack,
  onSaveDraftClose,
  onAdvance,
}: Props) {
  const router = useRouter();
  const form = useFormContext<InternalAgendaParticipantsFormValues>();
  const [recipients, setRecipients] = useState<InternalAgendaParticipantRow[]>(
    [],
  );
  const [loadingRecipients, setLoadingRecipients] = useState(true);
  const [recipientsError, setRecipientsError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteUserIds, setInviteUserIds] = useState<number[] | undefined>();
  const [skipBusy, setSkipBusy] = useState(false);
  const lastSyncedAudienceKeyRef = useRef<string | null>(null);
  const participantsDeferred = Boolean(item.participantsSkipped);

  const watchedRoleKeys = useWatch({ control: form.control, name: "roleKeys" });
  const watchedUserIds = useWatch({ control: form.control, name: "userIds" });
  const watchedBoardMembers = useWatch({
    control: form.control,
    name: "boardMembers",
  });
  const watchedAssociateCategoryIds = useWatch({
    control: form.control,
    name: "associateCategoryIds",
  });

  const audienceKey = useMemo(
    () =>
      audienceSyncKey({
        roleKeys: watchedRoleKeys ?? [],
        userIds: watchedUserIds ?? [],
        boardMembers: Boolean(watchedBoardMembers),
        associateCategoryIds: watchedAssociateCategoryIds ?? [],
      }),
    [
      watchedAssociateCategoryIds,
      watchedBoardMembers,
      watchedRoleKeys,
      watchedUserIds,
    ],
  );

  const loadRecipients = useCallback(async () => {
    setLoadingRecipients(true);
    setRecipientsError(null);
    try {
      const data = await listInternalAgendaParticipantStatuses(itemId);
      setRecipients(data.recipients);
      setSelectedIds((prev) =>
        prev.filter((id) => data.recipients.some((row) => row.userId === id)),
      );
    } catch (caught) {
      setRecipientsError(
        userFacingError(caught, "Não foi possível carregar participantes."),
      );
    } finally {
      setLoadingRecipients(false);
    }
  }, [itemId]);

  useEffect(() => {
    void loadRecipients();
  }, [loadRecipients, item.participantCount]);

  useEffect(() => {
    if (item.participantCount < 1) {
      lastSyncedAudienceKeyRef.current = null;
      return;
    }
    lastSyncedAudienceKeyRef.current = audienceSyncKey(
      pollEventAudienceFromSnapshot(
        item.participantAudience as Parameters<
          typeof pollEventAudienceFromSnapshot
        >[0],
      ),
    );
  }, [item.id, item.participantCount, item.participantAudience]);

  useEffect(() => {
    if (audienceEditMode !== "replace") return;
    if (participantsDeferred) return;
    if (audienceKey === lastSyncedAudienceKeyRef.current) return;

    const handle = window.setTimeout(() => {
      void (async () => {
        const values = form.getValues();
        const selection = {
          roleKeys: values.roleKeys,
          userIds: values.userIds,
          boardMembers: values.boardMembers,
          associateCategoryIds: values.associateCategoryIds,
        };
        onBusyChange(true);
        setRecipientsError(null);
        try {
          const updated = await setInternalAgendaParticipants(
            itemId,
            audienceHasSelection(selection)
              ? toPollEventAudienceRequest(values)
              : emptyAudienceRequest,
            "replace",
          );
          lastSyncedAudienceKeyRef.current = audienceKey;
          onItemUpdated(updated);
          await loadRecipients();
        } catch (caught) {
          setRecipientsError(
            userFacingError(caught, "Não foi possível atualizar a lista."),
          );
        } finally {
          onBusyChange(false);
        }
      })();
    }, 400);

    return () => window.clearTimeout(handle);
  }, [
    audienceEditMode,
    audienceKey,
    form,
    itemId,
    loadRecipients,
    onBusyChange,
    onItemUpdated,
    participantsDeferred,
  ]);

  const persistSkip = async (participantsSkipped: boolean) => {
    if (!canUpdate) return;
    setSkipBusy(true);
    setRecipientsError(null);
    try {
      const updated = await updateInternalAgendaItem(itemId, {
        participantsSkipped,
      });
      onItemUpdated(updated);
    } catch (caught) {
      setRecipientsError(
        userFacingError(caught, "Não foi possível atualizar a opção de envio."),
      );
    } finally {
      setSkipBusy(false);
    }
  };

  const allSelected =
    recipients.length > 0 && selectedIds.length === recipients.length;

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : recipients.map((row) => row.userId));
  };

  const toggleOne = (userId: number) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const syncFormToRecipientList = useCallback(
    async (rows: InternalAgendaParticipantRow[]) => {
      const remainingUserIds = rows.map((row) => String(row.userId));
      form.setValue("roleKeys", [], { shouldValidate: true });
      form.setValue("boardMembers", false, { shouldValidate: true });
      form.setValue("associateCategoryIds", [], { shouldValidate: true });
      form.setValue("userIds", remainingUserIds, { shouldValidate: true });
      const updated = await setInternalAgendaParticipants(
        itemId,
        rows.length
          ? {
              roleKeys: [],
              userIds: rows.map((row) => row.userId),
              boardMembers: false,
              associateCategoryIds: [],
            }
          : emptyAudienceRequest,
        "replace",
      );
      lastSyncedAudienceKeyRef.current = audienceSyncKey({
        roleKeys: [],
        userIds: remainingUserIds,
        boardMembers: false,
        associateCategoryIds: [],
      });
      onItemUpdated(updated);
    },
    [form, itemId, onItemUpdated],
  );

  const removeSelected = async () => {
    if (!canUpdate || busy || selectedIds.length === 0) return;
    onBusyChange(true);
    setRecipientsError(null);
    try {
      await setInternalAgendaParticipants(
        itemId,
        {
          roleKeys: [],
          userIds: selectedIds,
          boardMembers: false,
          associateCategoryIds: [],
        },
        "remove",
      );
      const data = await listInternalAgendaParticipantStatuses(itemId);
      setRecipients(data.recipients);
      setSelectedIds([]);
      await syncFormToRecipientList(data.recipients);
    } catch (caught) {
      setRecipientsError(userFacingError(caught, "Não foi possível remover."));
    } finally {
      onBusyChange(false);
    }
  };

  const openInvite = (userIds?: number[]) => {
    setInviteUserIds(userIds);
    setInviteOpen(true);
  };

  const sendInviteDirect = (userIds?: number[]) => {
    openInvite(userIds);
  };

  const defaultInviteTitle = useMemo(
    () => item.title.trim() || "Evento da agenda interna",
    [item.title],
  );

  const selectedCount = selectedIds.length;
  const selectionLabel =
    selectedCount === 1
      ? "1 selecionado"
      : `${selectedCount} selecionados`;

  const addParticipantsFromForm = async () => {
    if (audienceEditMode !== "add-only" || busy) return;
    const values = form.getValues();
    const selection = {
      roleKeys: values.roleKeys,
      userIds: values.userIds,
      boardMembers: values.boardMembers,
      associateCategoryIds: values.associateCategoryIds,
    };
    if (!audienceHasSelection(selection)) {
      setRecipientsError("Selecione ao menos uma pessoa ou grupo para adicionar.");
      return;
    }
    onBusyChange(true);
    setRecipientsError(null);
    try {
      const updated = await setInternalAgendaParticipants(
        itemId,
        toPollEventAudienceRequest(values),
        "add",
      );
      onItemUpdated(updated);
      form.setValue("roleKeys", [], { shouldValidate: true });
      form.setValue("boardMembers", false, { shouldValidate: true });
      form.setValue("associateCategoryIds", [], { shouldValidate: true });
      form.setValue("userIds", [], { shouldValidate: true });
      await loadRecipients();
    } catch (caught) {
      setRecipientsError(
        userFacingError(caught, "Não foi possível adicionar participantes."),
      );
    } finally {
      onBusyChange(false);
    }
  };

  const canInviteSelection = useMemo(() => {
    if (selectedIds.length === 0) return false;
    return recipients
      .filter((row) => selectedIds.includes(row.userId))
      .some((row) => canResendInternalAgendaInvite(row.invitedAt));
  }, [recipients, selectedIds]);

  return (
    <div className="space-y-5">
      {canUpdate && item.status === "draft" ? (
        <InternalAgendaSkipStepCheckbox
          checked={participantsDeferred}
          disabled={busy || skipBusy}
          label="Não selecionar participantes agora"
          description={
            item.visibility === "internal"
              ? "Você pode avançar no cadastro. Para publicar um evento interno, será necessário selecionar participantes."
              : "Você pode avançar no cadastro e voltar depois para convidar pessoas."
          }
          onChange={(checked) => void persistSkip(checked)}
        />
      ) : null}

      {audienceEditMode === "replace" && !participantsDeferred ? (
        <div className="space-y-4 rounded-xl border border-[var(--border)] p-4">
          <DocumentPublishNotificationFields
            audienceOnly
            audienceHeadingTitle="Audiência"
            audienceHeadingDescription="Quem será notificado do evento."
            notificationEntityLabel="evento"
          />
          {busy ? (
            <p className="text-sm text-[var(--muted)]" aria-live="polite">
              Atualizando lista…
            </p>
          ) : null}
        </div>
      ) : null}

      {audienceEditMode === "add-only" && !participantsDeferred ? (
        <div className="space-y-4 rounded-xl border border-[var(--border)] p-4">
          <DocumentPublishNotificationFields
            audienceOnly
            audienceHeadingTitle="Adicionar participantes"
            audienceHeadingDescription="Novos integrantes receberão o convite automaticamente."
            notificationEntityLabel="evento"
          />
          <button
            type="button"
            className="btn-primary min-h-11 px-4 text-sm"
            disabled={busy || skipBusy}
            onClick={() => void addParticipantsFromForm()}
          >
            {busy ? "Adicionando…" : "Adicionar à lista"}
          </button>
        </div>
      ) : null}

      {recipientsError ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {recipientsError}
        </p>
      ) : null}

      {loadingRecipients ? (
        <MusicLoader label="Carregando participantes…" />
      ) : (
        <div className="space-y-3">
          {canUpdate && selectedCount > 0 ? (
            <div
              className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center"
              role="toolbar"
              aria-label="Ações para participantes selecionados"
            >
              <p className="text-sm font-medium text-[var(--foreground)]">
                {selectionLabel}
              </p>
              {audienceEditMode === "replace" ? (
                <button
                  type="button"
                  className="btn-outline-primary min-h-11 px-4 text-sm"
                  disabled={busy}
                  onClick={() => void removeSelected()}
                >
                  Remover selecionados
                </button>
              ) : null}
              <button
                type="button"
                className="btn-outline-primary min-h-11 px-4 text-sm"
                disabled={busy || !canInviteSelection}
                title={
                  canInviteSelection
                    ? undefined
                    : "Aguarde 3 dias desde o último convite dos selecionados."
                }
                onClick={() => sendInviteDirect(selectedIds)}
              >
                {selectedCount === 1 ? "Enviar convite" : "Enviar convites"}
              </button>
            </div>
          ) : null}
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--surface-muted)] text-xs uppercase text-[var(--muted)]">
              <tr>
                <th className="w-12 px-3 py-2">
                  <IconCheckbox
                    hideLabel
                    label="Selecionar todos"
                    checked={allSelected}
                    onChange={toggleAll}
                    disabled={!canUpdate || recipients.length === 0}
                  />
                </th>
                <th className="px-3 py-2">Pessoa</th>
                <th className="px-3 py-2">Presença</th>
                <th className="px-3 py-2">Ciência</th>
                <th className="px-3 py-2">Justificativa</th>
                <th className="px-3 py-2">Último convite</th>
              </tr>
            </thead>
            <tbody>
              {recipients.map((row) => {
                return (
                  <tr
                    key={row.userId}
                    className="border-t border-[var(--border)]"
                  >
                    <td className="px-3 py-2 align-top">
                      <IconCheckbox
                        hideLabel
                        label={`Selecionar ${row.displayName ?? row.userId}`}
                        checked={selectedIds.includes(row.userId)}
                        onChange={() => toggleOne(row.userId)}
                        disabled={!canUpdate}
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      <PersonPresenceLabel
                        userId={row.userId}
                        displayName={
                          row.displayName ?? `Usuário #${row.userId}`
                        }
                        lastSeenAt={row.lastSeenAt}
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      {formatInternalAgendaAttendanceStatus(
                        row.attendanceStatus,
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {row.awarenessAt ? "Registrada" : "—"}
                    </td>
                    <td className="max-w-xs px-3 py-2 align-top text-[var(--muted)]">
                      {row.justification?.trim() || "—"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 align-top">
                      {formatInternalAgendaInviteSentAt(row.invitedAt)}
                    </td>
                  </tr>
                );
              })}
              {recipients.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-8 text-center text-[var(--muted)]"
                  >
                    Nenhum participante na lista.
                    {participantsDeferred
                      ? " Desmarque a opção acima para selecionar pessoas."
                      : audienceEditMode === "replace"
                        ? " Ajuste a audiência acima para incluir pessoas."
                        : audienceEditMode === "add-only"
                          ? " Use o formulário acima para adicionar participantes."
                          : ""}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {canUpdate && item.status === "draft" ? (
        <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
            disabled={busy || skipBusy}
            onClick={onBack}
          >
            Voltar
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold"
            disabled={busy || skipBusy}
            onClick={() => {
              onCancel();
              router.push("/gestao/secretaria/agenda-interna");
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-outline-primary min-h-11 px-4 text-sm font-semibold"
            disabled={busy || skipBusy}
            onClick={onSaveDraftClose}
          >
            Salvar rascunho e fechar
          </button>
          <button
            type="button"
            className="btn-primary min-h-11 px-5 text-sm font-semibold"
            disabled={busy || skipBusy}
            onClick={onAdvance}
          >
            Avançar
          </button>
        </div>
      ) : null}

      <InternalAgendaInviteDialog
        open={inviteOpen}
        itemId={itemId}
        userIds={inviteUserIds}
        defaultTitle={defaultInviteTitle}
        defaultBody={form.watch("notificationBody")}
        defaultNotificationTitle={form.watch("notificationTitle")}
        onClose={() => {
          setInviteOpen(false);
          setInviteUserIds(undefined);
        }}
        onSent={async () => {
          await loadRecipients();
        }}
        onItemUpdated={onItemUpdated}
      />
    </div>
  );
}