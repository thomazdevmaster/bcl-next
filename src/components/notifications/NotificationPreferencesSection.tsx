"use client";

import { useCallback, useEffect, useState } from "react";

import {
  IconSelect,
  type IconSelectOption,
} from "@/components/shared/IconSelect";
import { useAuth } from "@/contexts/AuthContext";
import { NOTIFICATION_PREFERENCES_INVALIDATE_EVENT } from "@/core/notifications/preferenceEvents";
import { can } from "@/core/auth/permissions";
import {
  getNotificationPreferences,
  saveNotificationPreferences,
} from "@/domains/notifications/api";
import { notificationPreferencesSchema } from "@/domains/notifications/schemas/preferences.schema";
import {
  NOTIFICATION_TYPES,
  NOTIFICATION_TYPE_LABELS,
  type NotificationPreferences,
  type NotificationType,
} from "@/domains/notifications/types";

type Values = Record<
  NotificationType,
  {
    portalEnabled: boolean;
    emailEnabled: boolean;
    pushEnabled: boolean;
    whatsappEnabled: boolean;
  }
>;

const NOTIFICATION_MODULES: Record<NotificationType, string> = {
  signup_approval_pending: "Usuários",
  signup_incomplete: "Usuários",
  signup_completed: "Usuários",
  password_changed: "Conta",
  password_reset_pending: "Conta",
  admin_message: "Gestão",
  blog_post_published: "Blog",
  agenda_event_published: "Agenda",
  repertoire_song_created: "Repertório",
  document_file: "Secretaria",
  internal_agenda_invitation: "Secretaria",
  internal_agenda_cancelled: "Secretaria",
  poll_published: "Secretaria",
  poll_results_available: "Secretaria",
  board_message: "Diretoria",
  rehearsal_reminder: "Ensaios",
  associate_profile_updated: "Associados",
  registration_expiring: "Conta",
  registration_expired: "Conta",
  registration_inactive: "Conta",
  privacy_request_received: "Secretaria",
  community_story_submitted: "Secretaria",
  community_story_awaiting_author: "Relatos da comunidade",
  community_story_revision_requested: "Relatos da comunidade",
  community_story_published: "Relatos da comunidade",
};

type PreferenceVisibility =
  | "account"
  | "users:approve"
  | "associates:update"
  | "privacy:read"
  | "admin"
  | "required";

const NOTIFICATION_PREFERENCE_VISIBILITY: Record<
  NotificationType,
  PreferenceVisibility
> = {
  signup_approval_pending: "users:approve",
  signup_incomplete: "users:approve",
  signup_completed: "users:approve",
  password_changed: "account",
  password_reset_pending: "users:approve",
  admin_message: "required",
  blog_post_published: "account",
  agenda_event_published: "account",
  repertoire_song_created: "admin",
  document_file: "account",
  internal_agenda_invitation: "account",
  internal_agenda_cancelled: "account",
  poll_published: "account",
  poll_results_available: "account",
  board_message: "admin",
  rehearsal_reminder: "admin",
  associate_profile_updated: "associates:update",
  registration_expiring: "account",
  registration_expired: "account",
  registration_inactive: "account",
  privacy_request_received: "privacy:read",
  community_story_submitted: "admin",
  community_story_awaiting_author: "account",
  community_story_revision_requested: "account",
  community_story_published: "account",
};

function defaults(): Values {
  return Object.fromEntries(
    NOTIFICATION_TYPES.map((type) => [
      type,
      { portalEnabled: true, emailEnabled: true, pushEnabled: true, whatsappEnabled: false },
    ]),
  ) as Values;
}

function fromResponse(items: NotificationPreferences[]): Values {
  const next = defaults();
  items.forEach((item) => {
    next[item.type] = {
      portalEnabled: item.type === "admin_message" || item.portalEnabled,
      emailEnabled: item.emailEnabled,
      pushEnabled: item.pushEnabled,
      whatsappEnabled: item.whatsappEnabled,
    };
  });
  return next;
}

export function NotificationPreferencesSection() {
  const auth = useAuth();
  const isAdmin = auth.roles.includes("admin");
  const canApproveUsers = can(auth.roles, "users", "approve", auth.permissions);
  const canUpdateAssociates = can(
    auth.roles,
    "associates",
    "update",
    auth.permissions,
  );
  const canReadPrivacy = can(auth.roles, "privacy", "read", auth.permissions);
  const visibleTypes = NOTIFICATION_TYPES.filter((type) => {
    const visibility = NOTIFICATION_PREFERENCE_VISIBILITY[type];
    if (visibility === "required") return false;
    if (isAdmin) return true;
    if (visibility === "users:approve") return canApproveUsers;
    if (visibility === "associates:update") return canUpdateAssociates;
    if (visibility === "privacy:read") return canReadPrivacy;
    return visibility === "account";
  });
  const [values, setValues] = useState<Values | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setValues(fromResponse(await getNotificationPreferences()));
    } catch {
      setError("Não foi possível carregar suas preferências de notificação.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void load();
    });
    const onInvalidate = () => {
      void load();
    };
    window.addEventListener(NOTIFICATION_PREFERENCES_INVALIDATE_EVENT, onInvalidate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(
        NOTIFICATION_PREFERENCES_INVALIDATE_EVENT,
        onInvalidate,
      );
    };
  }, [load]);

  const savePortalSelection = async (selectedTypes: NotificationType[]) => {
    if (!values || saving) return;
    const previous = values;
    const selectedSet = new Set(selectedTypes);
    const next = { ...values };
    visibleTypes.forEach((type) => {
      next[type] = {
        ...next[type],
        portalEnabled: selectedSet.has(type),
      };
    });
    await persistPreferences(next, previous);
  };

  const saveWhatsAppSelection = async (selectedTypes: NotificationType[]) => {
    if (!values || saving) return;
    const previous = values;
    const selectedSet = new Set(selectedTypes);
    const next = { ...values };
    visibleTypes.forEach((type) => {
      next[type] = {
        ...next[type],
        whatsappEnabled: selectedSet.has(type),
      };
    });
    await persistPreferences(next, previous);
  };

  const savePushSelection = async (selectedTypes: NotificationType[]) => {
    if (!values || saving) return;
    const previous = values;
    const selectedSet = new Set(selectedTypes);
    const next = { ...values };
    visibleTypes.forEach((type) => {
      next[type] = {
        ...next[type],
        pushEnabled: selectedSet.has(type),
      };
    });
    await persistPreferences(next, previous);
  };

  const persistPreferences = async (
    next: Values,
    previous: Values,
  ) => {
    const parsed = notificationPreferencesSchema.safeParse(next);
    if (!parsed.success) {
      setError("Confira as preferências selecionadas.");
      return;
    }

    setValues(next);
    setSaving(true);
    setError(null);
    setStatus(null);
    try {
      const payload = NOTIFICATION_TYPES.map((preferenceType) => ({
        type: preferenceType,
        ...next[preferenceType],
      }));
      setValues(fromResponse(await saveNotificationPreferences(payload)));
      setStatus("Preferências salvas.");
    } catch {
      setValues(previous);
      setError(
        "Não foi possível salvar. Suas preferências anteriores foram mantidas.",
      );
    } finally {
      setSaving(false);
    }
  };

  const options: IconSelectOption<NotificationType>[] = visibleTypes.map(
    (type) => ({
      value: type,
      label: `${NOTIFICATION_MODULES[type]} · ${NOTIFICATION_TYPE_LABELS[type]}`,
    }),
  );

  return (
    <section
      className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)] sm:p-6"
      aria-labelledby="notification-preferences-title"
    >
      <div>
        <h2
          id="notification-preferences-title"
          className="text-xl font-semibold"
        >
          Notificações
        </h2>
        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
          Escolha quais avisos quer receber no portal. As opções disponíveis
          dependem das permissões da sua conta.
        </p>
      </div>

      {error ? (
        <p
          className="mt-4 rounded-lg bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <p className="sr-only" role="status" aria-live="polite">
        {status ?? (saving ? "Salvando preferências…" : "")}
      </p>

      {loading ? (
        <p className="mt-5 text-sm text-[var(--muted)]" role="status">
          Carregando preferências…
        </p>
      ) : null}
      {!loading && !values && !error ? (
        <button
          type="button"
          className="mt-4 min-h-11 rounded-lg border border-[var(--border)] px-4"
          onClick={() => {
            void load();
          }}
        >
          Tentar novamente
        </button>
      ) : null}

      {values ? (
        <div className="mt-5" aria-busy={saving}>
          <IconSelect
            label="Avisos que quero receber"
            options={options}
            value={visibleTypes.filter((type) => values[type].portalEnabled)}
            multiple
            allowEmptySelection
            selectedSummary={(selected) =>
              selected.length === 0
                ? "Nenhum aviso selecionado"
                : `${selected.length} ${selected.length === 1 ? "aviso selecionado" : "avisos selecionados"}`
            }
            disabled={saving}
            onChange={(selectedTypes) => {
              void savePortalSelection(selectedTypes);
            }}
          />
          <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
            Os avisos marcados na lista serão recebidos no portal.
          </p>
          <div className="mt-6">
            <IconSelect
              label="Avisos no celular (barra de notificações)"
              options={options}
              value={visibleTypes.filter((type) => values[type].pushEnabled)}
              multiple
              allowEmptySelection
              selectedSummary={(selected) =>
                selected.length === 0
                  ? "Nenhum push selecionado"
                  : `${selected.length} ${selected.length === 1 ? "tipo no celular" : "tipos no celular"}`
              }
              disabled={saving}
              onChange={(selectedTypes) => {
                void savePushSelection(selectedTypes);
              }}
            />
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              Requer permissão do navegador. No iPhone, adicione o site à Tela de
              Início.
            </p>
          </div>
          <div className="mt-6">
            <IconSelect
              label="Avisos no WhatsApp"
              options={options}
              value={visibleTypes.filter((type) => values[type].whatsappEnabled)}
              multiple
              allowEmptySelection
              selectedSummary={(selected) =>
                selected.length === 0
                  ? "Nenhum tipo no WhatsApp"
                  : `${selected.length} ${selected.length === 1 ? "tipo no WhatsApp" : "tipos no WhatsApp"}`
              }
              disabled={saving}
              onChange={(selectedTypes) => {
                void saveWhatsAppSelection(selectedTypes);
              }}
            />
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              Ao ativar o WhatsApp, todos os tipos ficam ligados por padrão;
              desmarque o que não quiser. Requer aceite do canal e telefone
              válido no cadastro da pessoa.
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
