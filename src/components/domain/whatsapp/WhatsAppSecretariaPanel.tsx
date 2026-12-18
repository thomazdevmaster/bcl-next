"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";

import { FormStageActions } from "@/components/forms/FormStageActions";
import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormView } from "@/components/forms/core/FormView";
import { FIELD_STATUS, type ValidationState } from "@/components/forms/core";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { GestaoSectionHeader } from "@/components/gestao/GestaoSectionHeader";
import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { WhatsAppInboxPanel } from "@/components/domain/whatsapp/WhatsAppInboxPanel";
import {
  IconSelect,
  type IconSelectOption,
} from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  getWhatsAppEvents,
  getWhatsAppStatus,
  sendWhatsAppTestMessage,
} from "@/domains/whatsapp/api";
import {
  type WhatsAppTestMessageValues,
  whatsAppTestMessageSchema,
} from "@/domains/whatsapp/schemas/test-message.schema";
import type {
  WhatsAppStatus,
  WhatsAppWebhookEvent,
} from "@/domains/whatsapp/types";
import { formatPhoneNumber } from "@/lib/formatPhone";
import { failureMessage } from "@/lib/userMessages";

const EMPTY_SELECT_OPTION: IconSelectOption<string> = {
  value: "",
  label: "Selecione…",
  icon: "more_horiz",
};

const KIND_OPTIONS: IconSelectOption<string>[] = [
  EMPTY_SELECT_OPTION,
  {
    value: "hello_world",
    label: "Template hello_world (primeiro contato)",
    icon: "mark_chat_unread",
  },
  {
    value: "text",
    label: "Texto livre (janela de 24 horas)",
    icon: "chat",
  },
];

const defaults: WhatsAppTestMessageValues = {
  to: "",
  kind: "hello_world",
  body: "Olá! Esta é uma mensagem de teste da secretaria da Banda Carmelitana.",
};

const SECRETARIA_TAB_OPTIONS = [
  {
    value: "conversas",
    label: "Conversas",
    icon: "forum",
    tabId: "whatsapp-tab-conversas",
    panelId: "whatsapp-panel-conversas",
  },
  {
    value: "integracao",
    label: "Integração",
    icon: "settings",
    tabId: "whatsapp-tab-integracao",
    panelId: "whatsapp-panel-integracao",
  },
] as const;

function flagLabel(ok: boolean, on: string, off: string): string {
  return ok ? on : off;
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

export function WhatsAppSecretariaPanel() {
  const { roles, permissions } = useAuth();
  const allowed = can(roles, "whatsapp", "read", permissions);
  const canSend = can(roles, "whatsapp", "create", permissions);

  const [status, setStatus] = useState<WhatsAppStatus | null>(null);
  const [events, setEvents] = useState<WhatsAppWebhookEvent[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  const form = useForm<WhatsAppTestMessageValues>({
    defaultValues: defaults,
    resolver: zodResolver(whatsAppTestMessageSchema),
    mode: "onTouched",
  });
  const kind = useWatch({ control: form.control, name: "kind" });
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"conversas" | "integracao">("conversas");

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [nextStatus, nextEvents] = await Promise.all([
        getWhatsAppStatus(),
        getWhatsAppEvents(),
      ]);
      setStatus(nextStatus);
      setEvents(nextEvents);
    } catch (caught) {
      setLoadError(
        failureMessage(caught, "Não foi possível carregar o estado do WhatsApp."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) return;
    void reload();
  }, [allowed, reload]);

  if (!allowed) {
    return (
      <section className="mx-auto w-full max-w-4xl p-4 sm:p-6">
        <p
          className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted)]"
          role="status"
        >
          Você não tem permissão para acessar o canal WhatsApp.
        </p>
      </section>
    );
  }

  const onCopy = async (label: string, value: string) => {
    const ok = await copyText(value);
    setCopied(ok ? label : null);
  };

  const submit = async (values: WhatsAppTestMessageValues) => {
    setSending(true);
    setSendError(null);
    setSendSuccess(null);
    try {
      const result = await sendWhatsAppTestMessage({
        to: values.to,
        kind: values.kind,
        body: values.body,
      });
      setSendSuccess(
        result.dryRun
          ? `Simulação local para ${result.to}${
              result.messageId ? ` (id ${result.messageId})` : ""
            }. Nenhuma mensagem foi enviada à Meta.`
          : `Teste aceito pela Meta para ${result.to}${
              result.messageId ? ` (id ${result.messageId})` : ""
            }. A entrega aparece nos eventos do webhook quando o número responder.`,
      );
      void reload();
    } catch (caught) {
      setSendError(
        failureMessage(caught, "Não foi possível enviar a mensagem de teste."),
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6">
      <GestaoSectionHeader
        eyebrow="Secretaria"
        title="WhatsApp"
        description="Conversas com associados e configuração do canal Cloud API."
      />

      <ResponsiveTabs
        label="Áreas do WhatsApp"
        options={SECRETARIA_TAB_OPTIONS}
        value={activeTab}
        onChange={setActiveTab}
        variant="embedded"
        className="border-0 bg-transparent shadow-none"
      >
        <div className="space-y-5 pt-2">
          {activeTab === "conversas" ? (
            <WhatsAppInboxPanel canSend={canSend} />
          ) : null}

          {activeTab === "integracao" ? (
            <>
      {loading ? (
        <p className="text-sm text-[var(--muted)]" role="status">
          Carregando configuração…
        </p>
      ) : null}
      {loadError ? (
        <p
          className="rounded-lg bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
          role="alert"
        >
          {loadError}
        </p>
      ) : null}

      {status?.dryRun ? (
        <p
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-[var(--text)]"
          role="status"
        >
          <strong>Modo simulação ativo.</strong> A API grava fila e thread com o JSON que iria à
          Cloud API, sem chamar a Meta. Veja{" "}
          <code className="text-xs">docs/dev-whatsapp-dry-run.md</code>.
        </p>
      ) : null}

      {status ? (
        <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:p-6">
          <h2 className="text-lg font-semibold">Estado da integração</h2>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            <li>
              Envio:{" "}
              <strong>
                {status.dryRun
                  ? "simulação (dry-run)"
                  : flagLabel(
                      status.sendConfigured,
                      "token e número configurados",
                      "faltam token ou ID do número",
                    )}
              </strong>
            </li>
            <li>
              Webhook:{" "}
              <strong>
                {flagLabel(
                  status.verifyConfigured,
                  "token de verificação definido",
                  "falta WHATSAPP_VERIFY_TOKEN",
                )}
              </strong>
            </li>
            <li>
              Assinatura:{" "}
              <strong>
                {flagLabel(
                  status.signatureConfigured,
                  "App Secret configurado",
                  "App Secret ainda vazio (aceito só em teste local)",
                )}
              </strong>
            </li>
            <li>
              API Graph: <strong>{status.graphApiVersion}</strong>
            </li>
          </ul>

          <div className="space-y-2">
            <p className="text-sm font-medium">URL de callback</p>
            <p className="break-all rounded-lg border border-[var(--border)] bg-[var(--input)] p-3 text-sm">
              {status.webhookUrl}
            </p>
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--accent)]"
              onClick={() => void onCopy("url", status.webhookUrl)}
            >
              Copiar URL do webhook
            </button>
            {copied === "url" ? (
              <p className="text-sm text-[var(--muted)]" role="status">
                URL copiada.
              </p>
            ) : null}
          </div>

          {status.verifyToken ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">Verificar token</p>
              <p className="break-all rounded-lg border border-[var(--border)] bg-[var(--input)] p-3 text-sm">
                {status.verifyToken}
              </p>
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--accent)]"
                onClick={() => void onCopy("token", status.verifyToken)}
              >
                Copiar token de verificação
              </button>
              {copied === "token" ? (
                <p className="text-sm text-[var(--muted)]" role="status">
                  Token copiado.
                </p>
              ) : null}
            </div>
          ) : null}

          {status.localhostBlocked ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--accent)] p-4 text-sm leading-6">
              <p className="font-semibold">Webhook em localhost</p>
              <p className="mt-2 text-[var(--muted)]">
                A Meta não alcança <code>localhost</code>. O envio de teste
                funciona neste computador, porque a API chama a Graph API. Para
                o webhook, abra um túnel HTTPS apontando para a API local e
                grave a URL pública em{" "}
                <code>WHATSAPP_WEBHOOK_PUBLIC_URL</code>.
              </p>
              <p className="mt-2 break-all">
                Endereço local da API: {status.localWebhookUrl}
              </p>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--card)] p-3 text-xs">
                {`cloudflared tunnel --url http://127.0.0.1:8080\n# URL na Meta e em WHATSAPP_WEBHOOK_PUBLIC_URL:\n# https://<host>.trycloudflare.com/webhooks/whatsapp`}
              </pre>
              <p className="mt-2 text-[var(--muted)]">
                Depois cole no painel da Meta a URL{" "}
                <code>https://…trycloudflare.com/webhooks/whatsapp</code> e o
                mesmo token de verificação.
              </p>
            </div>
          ) : null}

          <p className="text-sm text-[var(--muted)]">
            No painel da Meta, deixe desligado o certificado de cliente. Depois
            de verificar a URL, assine o campo <strong>messages</strong>.
          </p>
        </div>
      ) : null}

      {canSend ? (
        <FormProvider {...form}>
          <FormView
            eyebrow="Teste"
            title="Enviar WhatsApp"
            description="Use um número de teste cadastrado no app da Meta enquanto o aplicativo não estiver publicado."
            onSubmit={form.handleSubmit(submit)}
            noValidate
          >
            {sendError ? (
              <p
                className="rounded-lg bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
                role="alert"
              >
                {sendError}
              </p>
            ) : null}
            {sendSuccess ? (
              <p className="rounded-lg bg-[var(--accent)] p-3 text-sm" role="status">
                {sendSuccess}
              </p>
            ) : null}
            <FormStageBlock
              title="Mensagem de teste"
              description="O template hello_world é o modelo padrão da Meta para o primeiro envio. Texto livre só chega se a pessoa tiver falado com o número nas últimas 24 horas."
            >
              <FormStageField<WhatsAppTestMessageValues>
                name="to"
                label="Telefone de destino"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                formatValue={formatPhoneNumber}
                infoMessage="Número com DDD do celular que vai receber o teste."
              />
              <Controller
                control={form.control}
                name="kind"
                render={({ field, fieldState }) => {
                  const empty = !field.value;
                  const state: ValidationState = fieldState.error
                    ? "invalid"
                    : empty
                      ? "warning"
                      : "valid";
                  const statusStyle = FIELD_STATUS[state];
                  return (
                    <FormFieldValidationShell
                      label="Tipo de envio"
                      name={field.name}
                      required
                      value={field.value}
                      onBlur={field.onBlur}
                      state={state}
                      message={fieldState.error?.message}
                      renderControl={({ id, describedBy, invalid }) => (
                        <IconSelect
                          id={id}
                          label="Tipo de envio"
                          options={KIND_OPTIONS}
                          value={field.value}
                          required
                          invalid={invalid}
                          describedBy={describedBy}
                          onTriggerRef={field.ref}
                          onBlur={field.onBlur}
                          triggerClassName={`${statusStyle.border} pr-3`}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  );
                }}
              />
              {kind === "text" ? (
                <FormStageField<WhatsAppTestMessageValues>
                  name="body"
                  label="Texto da mensagem"
                  type="textarea"
                  rows={4}
                  required
                />
              ) : null}
            </FormStageBlock>
            <FormStageActions
              active={0}
              total={1}
              busy={sending}
              onBack={() => undefined}
              onNext={() => undefined}
              submitLabel="Enviar teste no WhatsApp"
              pendingLabel="Enviando…"
              submitDisabled={!status?.sendConfigured}
            />
            {!status?.sendConfigured ? (
              <p className="text-sm text-[var(--muted)]" role="status">
                Preencha WHATSAPP_ENABLED, WHATSAPP_ACCESS_TOKEN e
                WHATSAPP_PHONE_NUMBER_ID na API para habilitar o envio.
              </p>
            ) : null}
          </FormView>
        </FormProvider>
      ) : null}

      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Eventos do webhook</h2>
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--accent)]"
            onClick={() => void reload()}
          >
            Atualizar eventos
          </button>
        </div>
        {events.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            Nenhum evento recebido ainda. Depois de verificar a URL, use o
            envio de teste do painel da Meta ou mande uma mensagem para o
            número da banda.
          </p>
        ) : (
          <ul className="space-y-3">
            {events.map((event) => (
              <li
                key={event.id}
                className="rounded-xl border border-[var(--border)] p-3 text-sm"
              >
                <p className="font-semibold">
                  {event.field ?? "evento"} · #{event.id}
                </p>
                <p className="text-[var(--muted)]">
                  {event.receivedAt ?? "sem horário"} · assinatura{" "}
                  {event.signatureValid ? "válida" : "não conferida"}
                </p>
                <p className="mt-2 break-all text-[var(--muted)]">
                  {event.preview}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
            </>
          ) : null}
        </div>
      </ResponsiveTabs>
    </section>
  );
}
