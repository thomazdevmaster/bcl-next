"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { findNotificationRecipients } from "@/domains/notifications/api";
import type { NotificationRecipient } from "@/domains/notifications/types";
import {
  getUserWhatsAppSession,
  getWhatsAppConversationContext,
  getWhatsAppConversationMessages,
  getWhatsAppConversations,
  sendWhatsAppConversationMessage,
  type WhatsAppConversationSummary,
  type WhatsAppThreadMessage,
} from "@/domains/whatsapp/api";
import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";
import { failureMessage } from "@/lib/userMessages";

import { WhatsAppChatView } from "./WhatsAppChatView";
import { deliveryStatusLabel, formatWhatsAppTimestamp } from "./whatsappChatFormat";

type Props = {
  canSend: boolean;
};

const POLL_MS = 20_000;

export function WhatsAppInboxPanel({ canSend }: Props) {
  const [conversations, setConversations] = useState<WhatsAppConversationSummary[]>([]);
  const [selectedWaId, setSelectedWaId] = useState<string | null>(null);
  const [headerName, setHeaderName] = useState<string>("");
  const [headerLastSeenAt, setHeaderLastSeenAt] = useState<string | null>(null);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [optedIn, setOptedIn] = useState(false);
  const [linkedUserId, setLinkedUserId] = useState<number | null>(null);
  const [messages, setMessages] = useState<WhatsAppThreadMessage[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<NotificationRecipient[]>([]);
  const [searching, setSearching] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const loadList = useCallback(async () => {
    try {
      const rows = await getWhatsAppConversations();
      setConversations(rows);
    } catch (caught) {
      setError(failureMessage(caught, "Não foi possível carregar as conversas."));
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadChat = useCallback(async (waId: string) => {
    setLoadingChat(true);
    setError(null);
    try {
      const [ctx, rows] = await Promise.all([
        getWhatsAppConversationContext(waId),
        getWhatsAppConversationMessages(waId),
      ]);
      setHeaderName(ctx.displayName);
      setHeaderLastSeenAt(ctx.lastSeenAt ?? null);
      setSessionOpen(ctx.sessionOpen);
      setOptedIn(ctx.optedIn);
      setLinkedUserId(ctx.userId);
      setMessages(rows);
    } catch (caught) {
      setError(failureMessage(caught, "Não foi possível carregar a conversa."));
    } finally {
      setLoadingChat(false);
    }
  }, []);

  useEffect(() => {
    void loadList();
    const timer = window.setInterval(() => {
      void loadList();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [loadList]);

  useEffect(() => {
    if (!selectedWaId) return;
    void loadChat(selectedWaId);
    const timer = window.setInterval(() => {
      void loadChat(selectedWaId);
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [selectedWaId, loadChat]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!newChatOpen) return;
    const term = search.trim();
    if (term.length < 2) {
      setSearchResults([]);
      return;
    }
    const handle = window.setTimeout(() => {
      setSearching(true);
      void findNotificationRecipients(term)
        .then(setSearchResults)
        .catch(() => setSearchResults([]))
        .finally(() => setSearching(false));
    }, 300);
    return () => window.clearTimeout(handle);
  }, [search, newChatOpen]);

  const openConversation = (waId: string) => {
    setSelectedWaId(waId);
    setNewChatOpen(false);
  };

  const startChatWithUser = async (recipient: NotificationRecipient) => {
    setError(null);
    try {
      const session = await getUserWhatsAppSession(recipient.id);
      if (!session.waId) {
        setError(
          `${recipient.name} não tem telefone válido no cadastro. Atualize a pessoa antes de conversar.`,
        );
        return;
      }
      openConversation(session.waId);
    } catch (caught) {
      setError(failureMessage(caught, "Não foi possível abrir a conversa."));
    }
  };

  const submitMessage = async () => {
    const body = draft.trim();
    if (!body || !selectedWaId || sending) return;
    setSending(true);
    setError(null);
    try {
      const sent = await sendWhatsAppConversationMessage(selectedWaId, body);
      setMessages((current) => [...current, sent]);
      setDraft("");
      setSessionOpen(true);
      void loadList();
    } catch (caught) {
      setError(failureMessage(caught, "Não foi possível enviar a mensagem."));
    } finally {
      setSending(false);
    }
  };

  const showListOnMobile = !selectedWaId;

  return (
    <div className="space-y-3">
      {error ? (
        <p className="rounded-lg bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex min-h-[min(70dvh,640px)] flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)] lg:grid lg:min-h-[560px] lg:grid-cols-[minmax(260px,320px)_1fr] lg:flex-row">
        <aside
          className={`flex flex-col border-[var(--border)] lg:border-r ${
            showListOnMobile ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--accent)]/40 px-3 py-3">
            <h2 className="text-base font-semibold">Conversas</h2>
            <button
              type="button"
              className="inline-flex min-h-10 items-center rounded-xl bg-[var(--primary)] px-3 text-sm font-semibold text-white"
              onClick={() => {
                setNewChatOpen(true);
                setSearch("");
                setSearchResults([]);
              }}
            >
              Nova
            </button>
          </div>
          {loadingList ? (
            <p className="p-4 text-sm text-[var(--muted)]" role="status">
              Carregando…
            </p>
          ) : conversations.length === 0 ? (
            <p className="p-4 text-sm text-[var(--muted)]">
              Nenhuma conversa ainda. Use Nova ou aguarde mensagens no webhook.
            </p>
          ) : (
            <ul className="max-h-[50dvh] flex-1 overflow-y-auto lg:max-h-none">
              {conversations.map((row) => {
                const active = row.waId === selectedWaId;
                return (
                  <li key={row.waId}>
                    <button
                      type="button"
                      className={`flex w-full min-h-14 flex-col gap-0.5 border-b border-[var(--border)] px-3 py-3 text-left transition hover:bg-[var(--accent)] ${
                        active ? "bg-[var(--accent)]" : ""
                      }`}
                      onClick={() => openConversation(row.waId)}
                    >
                      <PersonPresenceLabel
                        userId={row.userId}
                        displayName={row.displayName}
                        lastSeenAt={row.lastSeenAt}
                        className="truncate font-semibold"
                      />
                      <span className="line-clamp-2 text-xs text-[var(--muted)]">
                        {row.lastDirection === "outbound" ? "Você: " : ""}
                        {row.lastBody}
                      </span>
                      <span className="text-[11px] text-[var(--muted)]">
                        {formatWhatsAppTimestamp(row.lastAt)}
                        {row.lastDirection === "outbound" && row.lastDeliveryStatus
                          ? ` · ${deliveryStatusLabel(row.lastDeliveryStatus)}`
                          : ""}
                        {row.sessionOpen ? " · janela aberta" : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section
          className={`flex min-h-0 flex-1 flex-col ${
            showListOnMobile ? "hidden lg:flex" : "flex"
          }`}
        >
          {!selectedWaId ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-[var(--muted)]">
              Selecione uma conversa ou inicie uma nova com um associado.
            </div>
          ) : (
            <>
              <header className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--accent)]/30 px-3 py-2">
                <button
                  type="button"
                  className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[var(--border)] lg:hidden"
                  aria-label="Voltar para conversas"
                  onClick={() => setSelectedWaId(null)}
                >
                  ←
                </button>
                <div className="min-w-0 flex-1">
                  <PersonPresenceLabel
                    userId={linkedUserId}
                    displayName={headerName || "Conversa"}
                    lastSeenAt={headerLastSeenAt}
                    className="truncate font-semibold"
                  />
                  <p className="truncate text-xs text-[var(--muted)]">
                    {optedIn ? "Opt-in ativo" : "Sem opt-in"}
                    {sessionOpen ? " · pode responder em texto livre" : " · só templates automáticos"}
                  </p>
                </div>
                {linkedUserId != null ? (
                  <Link
                    href={`/gestao/associados?conta=${linkedUserId}&modo=ver`}
                    className="shrink-0 text-xs font-semibold text-[var(--primary)] underline"
                  >
                    Ficha
                  </Link>
                ) : null}
              </header>

              <div className="flex-1 overflow-y-auto bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M0 0h60v60H0z%22 fill=%22%23f4f1ea%22/%3E%3Cpath d=%22M10 10h4v4h-4z%22 fill=%22%23e8e4dc%22 opacity=%22.5%22/%3E%3C/svg%3E')] dark:bg-[var(--background)]">
                {loadingChat ? (
                  <p className="p-4 text-sm text-[var(--muted)]" role="status">
                    Carregando mensagens…
                  </p>
                ) : (
                  <WhatsAppChatView messages={messages} />
                )}
                <div ref={chatEndRef} />
              </div>

              {canSend ? (
                <footer className="border-t border-[var(--border)] p-3">
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      className="min-h-11 flex-1 resize-none rounded-2xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
                      placeholder={
                        sessionOpen
                          ? "Escreva uma mensagem…"
                          : "Janela de 24 h fechada"
                      }
                      value={draft}
                      disabled={!sessionOpen || sending}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          void submitMessage();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[var(--primary)] text-white disabled:opacity-50"
                      disabled={!sessionOpen || sending || !draft.trim()}
                      aria-label="Enviar mensagem"
                      onClick={() => void submitMessage()}
                    >
                      {sending ? "…" : "➤"}
                    </button>
                  </div>
                  {!sessionOpen ? (
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      Peça para a pessoa enviar qualquer mensagem ao número da banda ou dispare
                      documento/aviso pelo portal (template).
                    </p>
                  ) : null}
                </footer>
              ) : null}
            </>
          )}
        </section>
      </div>

      {newChatOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-new-chat-title"
        >
          <div className="max-h-[80dvh] w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <h3 id="whatsapp-new-chat-title" className="font-semibold">
                Nova conversa
              </h3>
              <button
                type="button"
                className="min-h-10 min-w-10 rounded-lg border border-[var(--border)]"
                aria-label="Fechar"
                onClick={() => setNewChatOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="p-4">
              <label className="text-sm font-medium" htmlFor="whatsapp-user-search">
                Buscar conta aprovada
              </label>
              <input
                id="whatsapp-user-search"
                type="search"
                className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3"
                placeholder="Nome ou usuário…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                autoComplete="off"
              />
              {searching ? (
                <p className="mt-2 text-sm text-[var(--muted)]">Buscando…</p>
              ) : null}
              <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto">
                {search.trim().length >= 2 && !searching && searchResults.length === 0 ? (
                  <li className="text-sm text-[var(--muted)]">Nenhuma conta encontrada.</li>
                ) : null}
                {searchResults.map((recipient) => (
                  <li key={recipient.id}>
                    <button
                      type="button"
                      className="flex min-h-11 w-full flex-col rounded-lg px-2 py-2 text-left hover:bg-[var(--accent)]"
                      onClick={() => void startChatWithUser(recipient)}
                    >
                      <span className="font-medium">{recipient.name}</span>
                      <span className="text-xs text-[var(--muted)]">@{recipient.username}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}