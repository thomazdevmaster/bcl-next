"use client";

import { useCallback, useEffect, useState } from "react";

import { WhatsAppChatView } from "@/components/domain/whatsapp/WhatsAppChatView";
import {
  getUserWhatsAppMessages,
  getUserWhatsAppSession,
  sendUserWhatsAppMessage,
} from "@/domains/whatsapp/api";
import { failureMessage } from "@/lib/userMessages";

type Props = {
  userId: number;
  canSend: boolean;
};

export function UserWhatsAppThread({ userId, canSend }: Props) {
  const [messages, setMessages] = useState<Awaited<ReturnType<typeof getUserWhatsAppMessages>>>([]);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [optedIn, setOptedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [rows, session] = await Promise.all([
        getUserWhatsAppMessages(userId),
        getUserWhatsAppSession(userId),
      ]);
      setMessages(rows);
      setSessionOpen(session.sessionOpen);
      setOptedIn(session.optedIn);
    } catch (caught) {
      setError(
        failureMessage(caught, "Não foi possível carregar as mensagens do WhatsApp."),
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const submit = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      const sent = await sendUserWhatsAppMessage(userId, body);
      setMessages((current) => [...current, sent]);
      setDraft("");
      setSessionOpen(true);
    } catch (caught) {
      setError(failureMessage(caught, "Não foi possível enviar a mensagem."));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="space-y-4 p-4 sm:p-6">
      <div>
        <h3 className="text-lg font-semibold">WhatsApp</h3>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Histórico do número cadastrado na pessoa.{" "}
          {optedIn ? "Aceite ativo." : "Sem aceite do canal."}
          {!sessionOpen ? " Janela de 24 h fechada — só templates automáticos." : ""}
        </p>
      </div>

      {error ? (
        <p className="rounded-lg bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-[var(--muted)]" role="status">
          Carregando mensagens…
        </p>
      ) : (
        <div className="max-h-96 overflow-y-auto rounded-xl border border-[var(--border)]">
          <WhatsAppChatView messages={messages} />
        </div>
      )}

      {canSend ? (
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor={`whatsapp-draft-${userId}`}>
            Nova mensagem
          </label>
          <textarea
            id={`whatsapp-draft-${userId}`}
            rows={3}
            className="min-h-24 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
            value={draft}
            disabled={!sessionOpen || sending}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            type="button"
            className="btn-primary min-h-11 rounded-lg px-4 text-sm font-semibold disabled:opacity-60"
            disabled={!sessionOpen || sending || !draft.trim()}
            onClick={() => void submit()}
          >
            {sending ? "Enviando…" : "Enviar no WhatsApp"}
          </button>
          {!sessionOpen ? (
            <p className="text-xs text-[var(--muted)]">
              Texto livre só dentro da janela de 24 h após a pessoa escrever para o número da banda.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}