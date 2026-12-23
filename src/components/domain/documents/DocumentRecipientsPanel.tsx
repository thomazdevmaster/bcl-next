"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { documentAwarenessDeadlinePassed } from "@/domains/documents/awarenessDeadline";
import { getDocument, listDocumentRecipients } from "@/domains/documents/api";
import {
  buildRecipientNotificationHistory,
  groupRecipientNotificationHistory,
  recipientAwarenessSituation,
  recipientAwarenessSituationLabel,
  type RecipientNotificationHistoryRow,
} from "@/domains/documents/recipientNotificationHistory";
import type { DocumentRecord, DocumentRecipientStatus } from "@/domains/documents/types";
import { formatDocumentDateTime } from "@/domains/documents/documentFormat";
import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";
import { userFacingError } from "@/lib/userMessages";

import { DocumentIgnoreAwarenessDialog } from "./DocumentIgnoreAwarenessDialog";
import { DocumentRecipientHistoryRowActions } from "./DocumentRecipientHistoryRowActions";
import { DocumentResendNotificationDialog } from "./DocumentResendNotificationDialog";

function recipientDisplayName(recipient: DocumentRecipientStatus): string {
  return (
    recipient.displayName?.trim() ||
    recipient.username?.trim() ||
    `Usuário ${recipient.userId}`
  );
}

function RecipientPresenceName({
  recipient,
  className = "",
}: {
  recipient: DocumentRecipientStatus;
  className?: string;
}) {
  return (
    <PersonPresenceLabel
      userId={recipient.userId}
      displayName={recipientDisplayName(recipient)}
      lastSeenAt={recipient.lastSeenAt}
      className={`font-medium text-[var(--foreground)] ${className}`.trim()}
    />
  );
}

function formatDeadlineCell(
  deadline: string | null | undefined,
  highlightOverdue: boolean,
): { label: string; className: string } {
  if (!deadline?.trim()) {
    return { label: "—", className: "text-[var(--muted)]" };
  }
  const overdue = highlightOverdue && documentAwarenessDeadlinePassed(deadline);
  return {
    label: formatDocumentDateTime(deadline),
    className: overdue
      ? "font-medium text-[var(--destructive)]"
      : "text-[var(--foreground)]",
  };
}

function awarenessAtForRow(
  row: RecipientNotificationHistoryRow,
  requiresAwareness: boolean,
): string {
  if (!requiresAwareness) {
    return "—";
  }
  const situation = recipientAwarenessSituation(row, requiresAwareness);
  if (situation === "aware") {
    const awareAt =
      row.notification?.awareAt ??
      (row.isLatestForRecipient ? row.recipient.awareAt : null);
    return awareAt ? formatDocumentDateTime(awareAt) : "—";
  }
  if (situation === "declined") {
    const declinedAt =
      row.notification?.awarenessDeclinedAt ??
      (row.isLatestForRecipient ? row.recipient.awarenessDeclinedAt : null);
    return declinedAt ? formatDocumentDateTime(declinedAt) : "—";
  }
  return "—";
}

function situationClass(situation: ReturnType<typeof recipientAwarenessSituation>) {
  if (situation === "pending") {
    return "font-medium text-[var(--destructive)]";
  }
  if (situation === "declined") {
    return "font-medium text-[var(--destructive)]";
  }
  if (situation === "ignored" || situation === "unanswered") {
    return "text-[var(--muted)]";
  }
  return "text-[var(--foreground)]";
}

function HistoryTableRow({
  row,
  requiresAwareness,
  requiresAttendance,
  canManageResend,
  canIgnoreAwareness,
  showRecipientCell,
  recipientRowSpan,
  isContinuationRow,
  onRequestResend,
  onRequestIgnore,
}: {
  row: RecipientNotificationHistoryRow;
  requiresAwareness: boolean;
  requiresAttendance: boolean;
  canManageResend: boolean;
  canIgnoreAwareness: boolean;
  showRecipientCell: boolean;
  recipientRowSpan: number;
  isContinuationRow: boolean;
  onRequestResend: (recipient: DocumentRecipientStatus) => void;
  onRequestIgnore: (recipient: DocumentRecipientStatus) => void;
}) {
  const situation = recipientAwarenessSituation(row, requiresAwareness);
  const pendingAwareness = situation === "pending";
  const deadline = row.notification?.awarenessDeadline;
  const deadlineCell = formatDeadlineCell(
    deadline,
    pendingAwareness && row.isLatestForRecipient,
  );
  const situationLabel = recipientAwarenessSituationLabel(situation);
  const attendanceLabel =
    requiresAttendance && row.isLatestForRecipient
      ? row.recipient.attendanceConfirmed
        ? "Presença confirmada"
        : "Aguardando presença"
      : null;

  return (
    <tr
      className={
        isContinuationRow
          ? "border-b border-[var(--border)]/60 bg-[var(--background)]/50 last:border-0"
          : "border-b border-[var(--border)]/60 last:border-0"
      }
    >
      {showRecipientCell ? (
        <td
          rowSpan={recipientRowSpan}
          className="border-r border-[var(--border)] bg-[var(--card)] px-3 py-3 align-top"
        >
          <RecipientPresenceName recipient={row.recipient} />
          {row.recipient.username?.trim() ? (
            <p className="text-xs text-[var(--muted)]">
              @{row.recipient.username.trim()}
            </p>
          ) : null}
          {recipientRowSpan > 1 ? (
            <p className="mt-2 text-xs text-[var(--muted)]">
              {recipientRowSpan} notificações
            </p>
          ) : null}
        </td>
      ) : null}
      <td className="max-w-[12rem] px-3 py-3 align-top break-words">
        {row.notification?.title?.trim() || "—"}
      </td>
      <td className="whitespace-nowrap px-3 py-3 align-top">
        {row.notification?.sentAt
          ? formatDocumentDateTime(row.notification.sentAt)
          : "—"}
      </td>
      {requiresAwareness ? (
        <td className={`whitespace-nowrap px-3 py-3 align-top ${deadlineCell.className}`}>
          {deadlineCell.label}
        </td>
      ) : null}
      {requiresAwareness ? (
        <td className="whitespace-nowrap px-3 py-3 align-top">
          {awarenessAtForRow(row, requiresAwareness)}
        </td>
      ) : null}
      <td className={`px-3 py-3 align-top text-sm ${situationClass(situation)}`}>
        <p>{situationLabel}</p>
        {attendanceLabel ? (
          <p className="mt-1 text-[var(--foreground)]">{attendanceLabel}</p>
        ) : null}
        {(row.notification?.awarenessIgnoreJustification ||
          (row.isLatestForRecipient && row.recipient.awarenessIgnoreJustification)) ? (
          <p className="mt-1 text-xs text-[var(--muted)]">
            {row.notification?.awarenessIgnoreJustification ??
              row.recipient.awarenessIgnoreJustification}
          </p>
        ) : null}
        {(row.notification?.awarenessDeclineJustification ||
          (row.isLatestForRecipient && row.recipient.awarenessDeclineJustification)) ? (
          <p className="mt-1 text-xs text-[var(--muted)]">
            <span className="font-medium text-[var(--foreground)]">
              Justificativa:{" "}
            </span>
            {row.notification?.awarenessDeclineJustification ??
              row.recipient.awarenessDeclineJustification}
          </p>
        ) : null}
      </td>
      <td className="px-3 py-3 align-top">
        <div className="flex justify-center">
          <DocumentRecipientHistoryRowActions
            row={row}
            requiresAwareness={requiresAwareness}
            canManageResend={canManageResend}
            canIgnoreAwareness={canIgnoreAwareness}
            onRequestResend={onRequestResend}
            onRequestIgnore={onRequestIgnore}
          />
        </div>
      </td>
    </tr>
  );
}

function HistoryMobileNotificationRow({
  row,
  requiresAwareness,
  requiresAttendance,
  canManageResend,
  canIgnoreAwareness,
  onRequestResend,
  onRequestIgnore,
}: {
  row: RecipientNotificationHistoryRow;
  requiresAwareness: boolean;
  requiresAttendance: boolean;
  canManageResend: boolean;
  canIgnoreAwareness: boolean;
  onRequestResend: (recipient: DocumentRecipientStatus) => void;
  onRequestIgnore: (recipient: DocumentRecipientStatus) => void;
}) {
  const situation = recipientAwarenessSituation(row, requiresAwareness);
  const pendingAwareness = situation === "pending";
  const deadline = row.notification?.awarenessDeadline;
  const deadlineCell = formatDeadlineCell(
    deadline,
    pendingAwareness && row.isLatestForRecipient,
  );

  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-medium text-[var(--foreground)]">
          {row.notification?.title?.trim() || "Sem notificação registrada"}
        </p>
        <DocumentRecipientHistoryRowActions
          row={row}
          requiresAwareness={requiresAwareness}
          canManageResend={canManageResend}
          canIgnoreAwareness={canIgnoreAwareness}
          onRequestResend={onRequestResend}
          onRequestIgnore={onRequestIgnore}
        />
      </div>
      <dl className="mt-2 grid gap-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-[var(--muted)]">Enviada em</dt>
          <dd className="text-right">
            {row.notification?.sentAt
              ? formatDocumentDateTime(row.notification.sentAt)
              : "—"}
          </dd>
        </div>
        {requiresAwareness ? (
          <div className="flex justify-between gap-3">
            <dt className="text-[var(--muted)]">Prazo de ciência</dt>
            <dd className={`text-right ${deadlineCell.className}`}>
              {deadlineCell.label}
            </dd>
          </div>
        ) : null}
        {requiresAwareness ? (
          <div className="flex justify-between gap-3">
            <dt className="text-[var(--muted)]">Ciência em</dt>
            <dd className="text-right">
              {awarenessAtForRow(row, requiresAwareness)}
            </dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-3">
          <dt className="text-[var(--muted)]">Situação</dt>
          <dd className={`text-right ${situationClass(situation)}`}>
            {recipientAwarenessSituationLabel(situation)}
          </dd>
        </div>
        {requiresAttendance && row.isLatestForRecipient ? (
          <div className="flex justify-between gap-3">
            <dt className="text-[var(--muted)]">Presença</dt>
            <dd className="text-right">
              {row.recipient.attendanceConfirmed
                ? "Confirmada"
                : "Aguardando"}
            </dd>
          </div>
        ) : null}
      </dl>
      {row.isLatestForRecipient && row.recipient.awarenessIgnoreJustification ? (
        <p className="mt-2 text-xs text-[var(--muted)]">
          {row.recipient.awarenessIgnoreJustification}
        </p>
      ) : null}
      {(row.notification?.awarenessDeclineJustification ||
        (row.isLatestForRecipient && row.recipient.awarenessDeclineJustification)) ? (
        <p className="mt-2 text-xs text-[var(--muted)]">
          <span className="font-medium text-[var(--foreground)]">
            Justificativa:{" "}
          </span>
          {row.notification?.awarenessDeclineJustification ??
            row.recipient.awarenessDeclineJustification}
        </p>
      ) : null}
    </li>
  );
}

function HistoryMobileUserGroup({
  recipient,
  rows,
  requiresAwareness,
  requiresAttendance,
  canManageResend,
  canIgnoreAwareness,
  onRequestResend,
  onRequestIgnore,
}: {
  recipient: DocumentRecipientStatus;
  rows: RecipientNotificationHistoryRow[];
  requiresAwareness: boolean;
  requiresAttendance: boolean;
  canManageResend: boolean;
  canIgnoreAwareness: boolean;
  onRequestResend: (recipient: DocumentRecipientStatus) => void;
  onRequestIgnore: (recipient: DocumentRecipientStatus) => void;
}) {
  return (
    <li className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="border-b border-[var(--border)] bg-[var(--background)]/60 px-4 py-3">
        <RecipientPresenceName
          recipient={recipient}
          className="font-semibold"
        />
        {recipient.username?.trim() ? (
          <p className="text-xs text-[var(--muted)]">@{recipient.username.trim()}</p>
        ) : null}
        {rows.length > 1 ? (
          <p className="mt-1 text-xs text-[var(--muted)]">
            {rows.length} notificações no histórico
          </p>
        ) : null}
      </div>
      <ul className="divide-y divide-[var(--border)]">
        {rows.map((row) => (
          <HistoryMobileNotificationRow
            key={row.key}
            row={row}
            requiresAwareness={requiresAwareness}
            requiresAttendance={requiresAttendance}
            canManageResend={canManageResend}
            canIgnoreAwareness={canIgnoreAwareness}
            onRequestResend={onRequestResend}
            onRequestIgnore={onRequestIgnore}
          />
        ))}
      </ul>
    </li>
  );
}

export function DocumentRecipientsPanel({
  record,
  canManageAwareness,
  onRecordChange,
}: {
  record: DocumentRecord;
  canManageAwareness: boolean;
  onRecordChange?: (next: DocumentRecord) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recipients, setRecipients] = useState<DocumentRecipientStatus[]>([]);
  const [summary, setSummary] = useState<{
    awarenessPending?: number;
    awarenessConfirmed?: number;
    awarenessIgnored?: number;
    awarenessDeclined?: number;
    attendancePending?: number;
    attendanceConfirmed?: number;
  }>({});
  const [ignoreTarget, setIgnoreTarget] = useState<DocumentRecipientStatus | null>(
    null,
  );
  const [resendTarget, setResendTarget] = useState<DocumentRecipientStatus | null>(
    null,
  );
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const requiresAwareness = Boolean(record.requiresAwareness);
  const requiresAttendance = Boolean(record.requiresAttendance);
  const deadlinePassed = documentAwarenessDeadlinePassed(record.awarenessDeadline);
  const canIgnoreAwareness =
    canManageAwareness && requiresAwareness && deadlinePassed;
  const canManageResend =
    canManageAwareness && record.status !== "draft" && record.hasFile;

  const historyRows = useMemo(
    () => buildRecipientNotificationHistory(recipients),
    [recipients],
  );
  const historyGroups = useMemo(
    () => groupRecipientNotificationHistory(historyRows),
    [historyRows],
  );

  const loadRecipients = useCallback(() => {
    if (!record.id) return Promise.resolve();
    setLoading(true);
    setError(null);
    return listDocumentRecipients(record.id)
      .then((response) => {
        setRecipients(response.recipients);
        setSummary({
          awarenessPending: response.awarenessPending,
          awarenessConfirmed: response.awarenessConfirmed,
          awarenessIgnored: response.awarenessIgnored,
          awarenessDeclined: response.awarenessDeclined,
          attendancePending: response.attendancePending,
          attendanceConfirmed: response.attendanceConfirmed,
        });
      })
      .catch((caught) => {
        setError(
          userFacingError(caught, "Não foi possível carregar os destinatários."),
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [record.id]);

  useEffect(() => {
    void loadRecipients();
  }, [loadRecipients]);

  const handleIgnored = async () => {
    await loadRecipients();
    if (onRecordChange) {
      const updated = await getDocument(record.id);
      onRecordChange(updated);
    }
  };

  const handleResent = async (recipient: DocumentRecipientStatus) => {
    setActionSuccess(null);
    setActionError(null);
    await loadRecipients();
    if (onRecordChange) {
      const updated = await getDocument(record.id);
      onRecordChange(updated);
    }
    setActionSuccess(
      `Notificação reenviada para ${recipientDisplayName(recipient)}${
        requiresAwareness ? ", com o prazo de ciência atualizado" : ""
      }.`,
    );
  };

  if (!requiresAwareness && !requiresAttendance) {
    return null;
  }

  return (
    <section
      className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
      aria-label="Histórico de notificações aos destinatários"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Histórico de notificações
        </h3>
        <div className="flex flex-wrap gap-2 text-xs text-[var(--muted)]">
          {requiresAwareness ? (
            <span>
              Ciência: {summary.awarenessConfirmed ?? 0} cientes
              {(summary.awarenessDeclined ?? 0) > 0
                ? `, ${summary.awarenessDeclined} não concordaram`
                : ""}
              {(summary.awarenessIgnored ?? 0) > 0
                ? `, ${summary.awarenessIgnored} ignoradas`
                : ""}
              , {summary.awarenessPending ?? 0} pendentes
            </span>
          ) : null}
          {requiresAttendance ? (
            <span>
              Presença: {summary.attendanceConfirmed ?? 0} confirmadas,{" "}
              {summary.attendancePending ?? 0} pendentes
            </span>
          ) : null}
        </div>
      </div>
      {canManageAwareness && requiresAwareness && !deadlinePassed ? (
        <p className="text-xs text-[var(--muted)]">
          Após o prazo de ciência, você poderá dispensar destinatários que
          permanecerem pendentes, com justificativa.
        </p>
      ) : null}
      {actionSuccess ? (
        <p className="text-sm text-[var(--foreground)]" role="status">
          {actionSuccess}
        </p>
      ) : null}
      {actionError ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {actionError}
        </p>
      ) : null}
      {loading ? <MusicLoader label="Carregando destinatários…" /> : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      {!loading && !error ? (
        historyRows.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Nenhum destinatário registrado.</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-xl border border-[var(--border)] md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--muted)]">
                  <tr>
                    <th className="px-3 py-3 font-semibold">Destinatário</th>
                    <th className="px-3 py-3 font-semibold">Notificação</th>
                    <th className="px-3 py-3 font-semibold">Enviada em</th>
                    {requiresAwareness ? (
                      <th className="px-3 py-3 font-semibold">Prazo de ciência</th>
                    ) : null}
                    {requiresAwareness ? (
                      <th className="px-3 py-3 font-semibold">Ciência em</th>
                    ) : null}
                    <th className="px-3 py-3 font-semibold">Situação</th>
                    <th className="px-3 py-3 text-center font-semibold">Ações</th>
                  </tr>
                </thead>
                {historyGroups.map((group, groupIndex) => (
                  <tbody
                    key={group.recipient.userId}
                    className={
                      groupIndex > 0
                        ? "border-t-2 border-[var(--border)]"
                        : undefined
                    }
                  >
                    {group.rows.map((row, rowIndex) => (
                      <HistoryTableRow
                        key={row.key}
                        row={row}
                        requiresAwareness={requiresAwareness}
                        requiresAttendance={requiresAttendance}
                        canManageResend={canManageResend}
                        canIgnoreAwareness={canIgnoreAwareness}
                        showRecipientCell={rowIndex === 0}
                        recipientRowSpan={group.rows.length}
                        isContinuationRow={rowIndex > 0}
                        onRequestResend={setResendTarget}
                        onRequestIgnore={setIgnoreTarget}
                      />
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
            <ul className="grid gap-4 md:hidden">
              {historyGroups.map((group) => (
                <HistoryMobileUserGroup
                  key={group.recipient.userId}
                  recipient={group.recipient}
                  rows={group.rows}
                  requiresAwareness={requiresAwareness}
                  requiresAttendance={requiresAttendance}
                  canManageResend={canManageResend}
                  canIgnoreAwareness={canIgnoreAwareness}
                  onRequestResend={setResendTarget}
                  onRequestIgnore={setIgnoreTarget}
                />
              ))}
            </ul>
          </>
        )
      ) : null}
      <DocumentIgnoreAwarenessDialog
        documentId={record.id}
        recipient={ignoreTarget}
        open={Boolean(ignoreTarget)}
        onClose={() => setIgnoreTarget(null)}
        onIgnored={handleIgnored}
      />
      <DocumentResendNotificationDialog
        record={record}
        recipient={resendTarget}
        open={Boolean(resendTarget)}
        onClose={() => setResendTarget(null)}
        onResent={handleResent}
      />
    </section>
  );
}