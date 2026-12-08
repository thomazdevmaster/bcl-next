"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";

import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import { listAssociateCategories } from "@/domains/associates/api";
import { listRoleOptions } from "@/domains/roles/api";
import { previewDocumentAudience } from "@/domains/documents/api";
import {
  toDocumentPublishPayload,
  type DocumentPublishFormValues,
} from "@/domains/documents/schemas/documentPublish.schema";
import type { Person } from "@/domains/people/types";
import { personFullName } from "@/domains/people/types";
import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

import {
  buildDocumentNotifyAudienceProfileOptions,
  mergeDocumentAudienceProfileSelection,
  splitDocumentAudienceProfileSelection,
} from "./documentNotifyRoles";

export function DocumentPublishNotificationFields({
  mode = "publish",
  documentId,
  audienceOnly = false,
  previewAudienceFn = previewDocumentAudience,
  notificationEntityLabel = "documento",
}: {
  mode?: "publish" | "notify";
  documentId?: number | null;
  /** Enquetes e outros avisos sem ciência/presença. */
  audienceOnly?: boolean;
  previewAudienceFn?: (
    audience: ReturnType<typeof toDocumentPublishPayload>["audience"],
  ) => Promise<{ recipientCount: number }>;
  notificationEntityLabel?: string;
}) {
  const isNotify = mode === "notify";
  const form = useFormContext<DocumentPublishFormValues>();
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewPending, setPreviewPending] = useState(false);
  const [accounts, setAccounts] = useState<
    { value: string; label: string; icon: string }[]
  >([]);
  const [categoryOptions, setCategoryOptions] = useState<
    { value: string; label: string; icon: string }[]
  >([]);
  const [roleCatalog, setRoleCatalog] = useState<
    Array<{ code: string; name: string }>
  >([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const sendNotification = form.watch("sendNotification");
  const watchedAudience = form.watch([
    "roleKeys",
    "userIds",
    "boardMembers",
    "associateCategoryIds",
  ]);
  const selectedRoles = form.watch("roleKeys");
  const boardMembers = form.watch("boardMembers");
  const audienceProfiles = mergeDocumentAudienceProfileSelection(
    selectedRoles,
    boardMembers,
  );
  const roleKeysError = form.formState.errors.roleKeys?.message;
  const profileOptions = useMemo(
    () =>
      buildDocumentNotifyAudienceProfileOptions(roleCatalog, selectedRoles),
    [roleCatalog, selectedRoles],
  );

  useEffect(() => {
    let active = true;
    setRolesLoading(true);
    setRolesError(null);
    void Promise.all([
      listRoleOptions(),
      apiFetch<
        Array<
          Pick<Person, "firstName" | "lastName" | "userId"> & {
            user?: { username?: string } | null;
          }
        >
      >("/people"),
      listAssociateCategories(),
    ])
      .then(([roles, people, categories]) => {
        if (!active) return;
        setRoleCatalog(
          roles.map((role) => ({ code: role.code, name: role.name })),
        );
        const accountOptions = people.flatMap((person) => {
          if (person.userId == null || person.userId === "") return [];
          const name = personFullName(person);
          const username = person.user?.username?.trim();
          return [
            {
              value: String(person.userId),
              label: username ? `${name} (${username})` : name,
              icon: "person",
            },
          ];
        });
        accountOptions.sort((a, b) =>
          a.label.localeCompare(b.label, "pt-BR"),
        );
        setAccounts(accountOptions);
        setCategoryOptions(
          categories
            .filter((item) => item.active)
            .map((item) => ({
              value: String(item.id),
              label: item.name,
              icon: "category",
            })),
        );
      })
      .catch(() => {
        if (!active) return;
        setRoleCatalog([]);
        setAccounts([]);
        setCategoryOptions([]);
        setRolesError("Não foi possível carregar os papéis.");
      })
      .finally(() => {
        if (active) setRolesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [documentId]);

  const refreshPreview = useCallback(async () => {
    if (!sendNotification && !isNotify) {
      setPreviewCount(null);
      setPreviewError(null);
      return;
    }
    const values = form.getValues();
    const payload = toDocumentPublishPayload(values);
    setPreviewPending(true);
    setPreviewError(null);
    try {
      const result = await previewAudienceFn(payload.audience);
      setPreviewCount(result.recipientCount);
    } catch (caught) {
      setPreviewCount(null);
      setPreviewError(
        userFacingError(caught, "Não foi possível calcular os destinatários."),
      );
    } finally {
      setPreviewPending(false);
    }
  }, [form, isNotify, previewAudienceFn, sendNotification]);

  useEffect(() => {
    if (!sendNotification && !isNotify) return;
    const handle = window.setTimeout(() => {
      void refreshPreview();
    }, 400);
    return () => window.clearTimeout(handle);
  }, [isNotify, sendNotification, watchedAudience, refreshPreview]);

  return (
    <div className="space-y-8 p-4 sm:p-6">
      {!audienceOnly ? (
      <FormStageBlock title="Opções" surface="plain">
        <div className="flex flex-col gap-4">
          <IconCheckbox
            name="requiresAwareness"
            label="Exige ciência dos destinatários"
            icon="fact_check"
            checked={form.watch("requiresAwareness")}
            onChange={(value) =>
              form.setValue("requiresAwareness", value, { shouldTouch: true })
            }
          />
          <IconCheckbox
            name="requiresAttendance"
            label="Exige confirmação de presença"
            icon="event_available"
            checked={form.watch("requiresAttendance")}
            onChange={(value) =>
              form.setValue("requiresAttendance", value, { shouldTouch: true })
            }
          />
          <FormStageField<DocumentPublishFormValues>
            name="awarenessDeadline"
            label="Prazo para ciência"
            type="date"
            optionalMessage="Opcional. Só faz sentido com ciência ou presença."
          />
        </div>
      </FormStageBlock>
      ) : null}

      <FormStageBlock
        title="Notificação"
        description="Quem recebe o aviso no portal e o texto exibido na central de notificações."
        surface="plain"
      >
        {!isNotify ? (
          <IconCheckbox
            name="sendNotification"
            label="Enviar notificação aos destinatários"
            icon="notifications"
            checked={sendNotification}
            onChange={(value) => {
              form.setValue("sendNotification", value, { shouldTouch: true });
              if (!value) {
                form.setValue("roleKeys", []);
                form.setValue("userIds", []);
                form.setValue("boardMembers", false);
                form.setValue("associateCategoryIds", []);
              }
            }}
          />
        ) : (
          <p className="text-sm text-[var(--muted)]">
            Será criada uma nova notificação no portal; destinatários anteriores
            não são avisados de novo, a menos que façam parte desta audiência.
          </p>
        )}
        {sendNotification || isNotify ? (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <FormStageField<DocumentPublishFormValues>
                name="notificationTitle"
                label="Título da notificação"
                type="text"
                maxLength={120}
                optionalMessage={`Se vazio, usamos o título do ${notificationEntityLabel}.`}
              />
              <FormStageField<DocumentPublishFormValues>
                name="notificationBody"
                label="Mensagem da notificação"
                type="textarea"
                optionalMessage={`Se vazio, usamos o texto principal do ${notificationEntityLabel}.`}
              />
            </div>

            <div className="flex flex-col gap-5 border-t border-[var(--border)] pt-5">
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Audiência
              </p>
              <p className="-mt-3 text-sm text-[var(--muted)]">
                Combine papéis de conta, categorias de associado e pessoas.
                Pelo menos um filtro é obrigatório.
              </p>

              <fieldset className="flex flex-col gap-2 border-0 p-0">
                <legend className="text-sm font-medium text-[var(--foreground)]">
                  Papéis e diretoria
                </legend>
                <p className="text-sm text-[var(--muted)]">
                  Perfis de acesso no portal e a opção Diretoria (quem tem cargo
                  no quadro cadastrado).
                </p>
                <IconSelect
                  id="document-notify-roles"
                  label="Papéis e diretoria"
                  multiple
                  allowEmptySelection
                  options={profileOptions}
                  disabled={rolesLoading}
                  value={audienceProfiles}
                  invalid={Boolean(roleKeysError)}
                  describedBy={
                    [
                      rolesError ? "document-notify-roles-load-error" : null,
                      roleKeysError ? "document-notify-roles-error" : null,
                    ]
                      .filter(Boolean)
                      .join(" ") || undefined
                  }
                  selectedSummary={(selected) =>
                    selected.length === 0
                      ? "Selecione…"
                      : selected.length === 1
                        ? "1 selecionado"
                        : `${selected.length} selecionados`
                  }
                  onChange={(value) => {
                    const split = splitDocumentAudienceProfileSelection(value);
                    form.setValue("roleKeys", split.roleKeys, {
                      shouldValidate: true,
                    });
                    form.setValue("boardMembers", split.boardMembers, {
                      shouldValidate: true,
                    });
                  }}
                />
                {rolesLoading ? (
                  <p className="text-sm text-[var(--muted)]">
                    Carregando papéis…
                  </p>
                ) : null}
                {rolesError ? (
                  <p
                    id="document-notify-roles-load-error"
                    className="text-sm text-[var(--destructive)]"
                    role="alert"
                  >
                    {rolesError}
                  </p>
                ) : null}
                {roleKeysError ? (
                  <p
                    id="document-notify-roles-error"
                    className="text-sm text-[var(--destructive)]"
                    role="alert"
                  >
                    {roleKeysError}
                  </p>
                ) : null}
              </fieldset>

              <fieldset className="flex flex-col gap-2 border-0 p-0">
                <legend className="text-sm font-medium text-[var(--foreground)]">
                  Categorias de associado
                </legend>
                <p className="text-sm text-[var(--muted)]">
                  Opcional. Restringe a associados ativos nessas categorias.
                </p>
                <IconSelect
                  id="document-notify-categories"
                  label="Categorias de associado"
                  multiple
                  allowEmptySelection
                  options={categoryOptions}
                  value={form.watch("associateCategoryIds")}
                  selectedSummary={(selected) =>
                    selected.length === 0
                      ? "Selecione…"
                      : selected.length === 1
                        ? "1 selecionada"
                        : `${selected.length} selecionadas`
                  }
                  onChange={(value) =>
                    form.setValue("associateCategoryIds", [...value], {
                      shouldValidate: true,
                    })
                  }
                />
              </fieldset>

              <fieldset className="flex flex-col gap-2 border-0 p-0">
                <legend className="text-sm font-medium text-[var(--foreground)]">
                  Pessoas específicas
                </legend>
                <p className="text-sm text-[var(--muted)]">
                  Contas cadastradas no portal. A lista mostra nome e usuário.
                </p>
                <IconSelect
                  id="document-notify-people"
                  label="Pessoas específicas"
                  multiple
                  allowEmptySelection
                  options={accounts}
                  value={form.watch("userIds")}
                  selectedSummary={(selected) =>
                    selected.length === 0
                      ? "Selecione…"
                      : selected.length === 1
                        ? "1 selecionado"
                        : `${selected.length} selecionados`
                  }
                  onChange={(value) =>
                    form.setValue("userIds", [...value], {
                      shouldValidate: true,
                    })
                  }
                />
              </fieldset>

              <p
                className="rounded-xl bg-[var(--muted)]/10 px-3 py-2.5 text-sm text-[var(--muted)]"
                aria-live="polite"
              >
                {previewPending
                  ? "Calculando destinatários…"
                  : previewError
                    ? previewError
                    : previewCount != null
                      ? `${previewCount} destinatário(s) (sem contar você).`
                      : "Ajuste a audiência para ver a estimativa."}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            {isNotify
              ? null
              : "O documento ficará publicado sem aviso no portal."}
          </p>
        )}
      </FormStageBlock>
    </div>
  );
}