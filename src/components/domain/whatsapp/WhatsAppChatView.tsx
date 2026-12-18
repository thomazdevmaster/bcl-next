"use client";

import Link from "next/link";

import { buildDocumentShareUrl } from "@/domains/documents/documentShareUrl";
import type { WhatsAppThreadMessage } from "@/domains/whatsapp/api";

import {
  deliveryStatusLabel,
  formatWhatsAppTimestamp,
} from "./whatsappChatFormat";

type Props = {
  messages: WhatsAppThreadMessage[];
  emptyLabel?: string;
};

export function WhatsAppChatView({ messages, emptyLabel }: Props) {
  if (messages.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-sm text-[var(--muted)]" role="status">
        {emptyLabel ?? "Nenhuma mensagem nesta conversa."}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2 px-3 py-4 sm:px-4">
      {messages.map((message) => {
        const outbound = message.direction === "outbound";
        return (
          <li
            key={message.id}
            className={`flex ${outbound ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[min(100%,20rem)] rounded-2xl px-3 py-2 text-sm shadow-sm sm:max-w-md ${
                outbound
                  ? "rounded-br-md bg-[#d9fdd3] text-[#111b21] dark:bg-emerald-900/50 dark:text-[var(--text)]"
                  : "rounded-bl-md border border-[var(--border)] bg-[var(--card)]"
              }`}
            >
              {message.templateName ? (
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                  Template · {message.templateName}
                </p>
              ) : null}
              <p className="whitespace-pre-wrap break-words">
                {message.body ?? "—"}
              </p>
              <p
                className={`mt-1 flex flex-wrap items-center justify-end gap-x-1.5 text-[11px] ${
                  outbound ? "text-emerald-900/70 dark:text-[var(--muted)]" : "text-[var(--muted)]"
                }`}
              >
                <span>{outbound ? "" : "Recebida · "}</span>
                <span>{formatWhatsAppTimestamp(message.sentAt)}</span>
                {outbound && message.deliveryStatus ? (
                  <span>· {deliveryStatusLabel(message.deliveryStatus)}</span>
                ) : null}
                {message.dryRun ? <span>· simulação</span> : null}
              </p>
              {message.dryRun && message.cloudApiRequest != null ? (
                <details className="mt-2 text-xs">
                  <summary className="cursor-pointer font-medium text-[var(--muted)]">
                    Payload Cloud API
                  </summary>
                  <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-black/5 p-2 text-[10px] leading-snug dark:bg-white/5">
                    {JSON.stringify(message.cloudApiRequest, null, 2)}
                  </pre>
                </details>
              ) : null}
              {message.documentId != null ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  <Link
                    href={buildDocumentShareUrl(message.documentId)}
                    className="inline-flex min-h-9 items-center rounded-lg border border-[var(--border)] px-2.5 text-xs font-semibold"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver documento
                  </Link>
                  {message.requiresAwareness ? (
                    <Link
                      href={buildDocumentShareUrl(message.documentId)}
                      className="inline-flex min-h-9 items-center rounded-lg bg-[var(--primary)] px-2.5 text-xs font-semibold text-white"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Dar ciência
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}