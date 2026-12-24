"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconSelect } from "@/components/shared/IconSelect";
import { TableRowActions } from "@/components/tables/core/TableRowActions";
import { TableView } from "@/components/tables/core/TableView";
import { createCrudTableRowActions } from "@/components/tables/core/table-actions";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import type { CrudResource } from "@/core/auth/permissions";
import { hasRole, roleLabels } from "@/core/auth/roles";
import { getDomain } from "@/domains/catalog";
import {
  type CrudColumn,
  type CrudOption,
  type CrudOptionSource,
  getCrudConfig,
  getCrudFormStages,
  getValue,
  isDomainCrudFormResource,
} from "@/domains/crudConfig";
import type { Person } from "@/domains/people/types";
import { filterPeopleForRole } from "@/domains/people/visibility";
import { filterSongRecordsForCatalog } from "@/domains/songs/catalogAccess";
import {
  collectSongGenres,
  genreSuggestionKey,
} from "@/domains/songs/genreSuggestions";
import { apiFetch } from "@/lib/api";
import { gestaoDeepLinkParam } from "@/lib/deepLink/gestaoDeepLinkParams";
import { useGestaoDeepLink } from "@/lib/deepLink/useGestaoDeepLink";
import { sealPassword } from "@/lib/passwordCipher";
import { failureMessage, userFacingError } from "@/lib/userMessages";

import { DomainGuard } from "./DomainGuard";
import { EntityForm, type EntityFormDynamicChoices } from "./EntityForm";
import { uniqueFieldsForResource, withAudit } from "./crudWorkspaceHelpers";
import { AssociateUpdateLinkDialog } from "./AssociateUpdateLinkDialog";
import {
  useAssociateCategoryChoices,
  useInstrumentChoices,
  usePeopleChoices,
  usePresentationSongChoices,
} from "./domainWorkspaceChoiceHooks";
import { formatCell, songHasScore } from "./formatCell";
import {
  ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS,
  associateIsMinorWithoutGuardian,
  associateMinorGuardianHoverTitle,
  notifyGuardianPendingChanged,
} from "@/domains/associates/guardianPending";
import {
  ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY,
  createAssociateTableColumns,
} from "./associates/associateTableColumns";
import { AssociatePersonDocumentsPanel } from "./associates/AssociatePersonDocumentsPanel";
import { createDomainTableColumns } from "./table-columns";
import { UsersWorkspace } from "./users/UsersWorkspace";

export { loadPresentationSongChoices } from "./domainWorkspaceChoiceHooks";

interface DomainWorkspaceProps {
  resource: CrudResource;
  /** Render inside a caller-owned titled workspace. */
  hideHeader?: boolean;
  /** Esconde o botão Novo (cadastro via outro fluxo). */
  hideCreateAction?: boolean;
  /** Noun used by the create action and dialog when embedded in a workspace. */
  createNoun?: string;
  /** @deprecated Columns and fields now come from the domain CRUD configuration. */
  entityFields?: string[];
}

type DialogMode = "create" | "view" | "edit" | null;

const buttonMotion =
  "transition-[transform,background-color,color,border-color,box-shadow] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";
const controlMotion =
  "transition-[border-color,background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none";

/** Opção de pessoa com o que o formulário precisa para filtrar (sem conta, não é a própria). */
interface PersonChoice extends CrudOption {
  hasUser: boolean;
}

interface IssuedPassword {
  name: string;
  username: string;
  password: string;
}

export function DomainWorkspace(props: DomainWorkspaceProps) {
  if (props.resource === "users") return <UsersWorkspace />;
  return <GenericDomainWorkspace {...props} />;
}

function GenericDomainWorkspace({
  resource,
  hideHeader = false,
  hideCreateAction = false,
  createNoun = "cadastro",
}: DomainWorkspaceProps) {
  const domain = getDomain(resource);
  const config = getCrudConfig(resource);
  const createLabel = `Novo ${createNoun}`;
  const { roles, permissions, user } = useAuth();
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [rememberedGenres, setRememberedGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [associateDialogTab, setAssociateDialogTab] = useState<
    "profile" | "documents"
  >("profile");
  const [selected, setSelected] = useState<Record<string, unknown> | null>(
    null,
  );
  const [initialValues, setInitialValues] = useState<Record<string, unknown>>(
    config.defaults,
  );
  const [deleteTarget, setDeleteTarget] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [bulkDeleteTargets, setBulkDeleteTargets] = useState<
    Record<string, unknown>[] | null
  >(null);
  const [issuedPassword, setIssuedPassword] = useState<IssuedPassword | null>(
    null,
  );
  const [roleChoices, setRoleChoices] = useState<CrudOption[] | null>(null);
  const [choices, setChoices] = useState<EntityFormDynamicChoices>({
    people: null,
    instruments: null,
    songs: null,
    songsLoading: false,
    songsError: null,
    associateCategories: null,
    associateCategoriesLoading: false,
    associateCategoriesError: null,
  });
  const [associateCategoriesRequest, setAssociateCategoriesRequest] =
    useState(0);
  const [songsRequest, setSongsRequest] = useState(0);
  const [linkTarget, setLinkTarget] = useState<Record<string, unknown> | null>(
    null,
  );
  const canCreate =
    !hideCreateAction && can(roles, resource, "create", permissions);
  const canUpdate = can(roles, resource, "update", permissions);
  const canDelete = can(roles, resource, "delete", permissions);
  const canManageLinks = can(roles, resource, "manage_links", permissions);
  const managesRoles = hasRole(roles, "admin");

  const sources = useMemo(() => {
    const needed = new Set<CrudOptionSource>();
    for (const field of config.fields) {
      if (field.optionsSource) needed.add(field.optionsSource);
    }
    return needed;
  }, [config.fields]);
  const needsPeople =
    sources.has("people") || sources.has("people-without-user");
  const needsInstruments = sources.has("instruments");
  const needsSongs = sources.has("songs");
  const needsAssociateCategories = sources.has("associate-categories");

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let rows = await apiFetch<Record<string, unknown>[]>(
        `/${domain.apiResource}`,
      );
      if (resource === "songs") {
        rows = filterSongRecordsForCatalog(rows, roles, permissions);
      }
      setItems(rows);
      if (resource === "associates") {
        notifyGuardianPendingChanged();
      }
    } catch (caught) {
      setError(
        failureMessage(
          caught,
          "Não foi possível carregar os registros. Confirme se a API está rodando.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [domain.apiResource, permissions, resource, roles]);

  useEffect(() => {
    // A listagem precisa iniciar quando o workspace monta.

    void Promise.resolve().then(fetchItems);
  }, [fetchItems]);

  useEffect(() => {
    if (resource !== "users" || !managesRoles) return;
    let active = true;
    apiFetch<Array<{ code: string; name: string }>>("/roles")
      .then((data) => {
        if (active)
          setRoleChoices(
            data.map((role) => ({ value: role.code, label: role.name })),
          );
      })
      .catch(() => {
        if (active) setRoleChoices(null);
      });
    return () => {
      active = false;
    };
  }, [managesRoles, resource]);

  usePeopleChoices(needsPeople, setChoices);
  useInstrumentChoices(needsInstruments, setChoices);
  useAssociateCategoryChoices(
    needsAssociateCategories,
    associateCategoriesRequest,
    setChoices,
  );
  usePresentationSongChoices(
    needsSongs && dialogMode !== null,
    songsRequest,
    setChoices,
  );

  const retryAssociateCategories = () =>
    setAssociateCategoriesRequest((current) => current + 1);
  const retrySongs = () => {
    setChoices((current) => ({
      ...current,
      songsLoading: true,
      songsError: null,
    }));
    setSongsRequest((current) => current + 1);
  };

  // Depois de salvar uma pessoa, a lista de pessoas usada nos selects precisa refletir a conta nova.
  const refreshPeopleChoices = (saved: Record<string, unknown>) => {
    if (!needsPeople) return;
    setChoices((current) => {
      if (!current.people) return current;
      const id = String(saved.id);
      const entry: PersonChoice = {
        value: id,
        label:
          `${String(saved.firstName ?? "")} ${String(saved.lastName ?? "")}`.trim() ||
          id,
        hasUser: saved.userId != null && saved.userId !== "",
      };
      const exists = current.people.some((person) => person.value === id);
      return {
        ...current,
        people: exists
          ? current.people.map((person) =>
              person.value === id ? entry : person,
            )
          : [...current.people, entry],
      };
    });
  };

  const genreSuggestions = useMemo(
    () =>
      resource === "songs"
        ? collectSongGenres(items, rememberedGenres)
        : [],
    [items, rememberedGenres, resource],
  );
  const rememberGenre = (genre: string) => {
    const key = genreSuggestionKey(genre);
    if (!key) return;
    setRememberedGenres((current) =>
      current.some((item) => genreSuggestionKey(item) === key)
        ? current
        : [...current, genre.trim()],
    );
  };

  const rows = useMemo(() => {
    let visibleItems = config.filter ? items.filter(config.filter) : items;
    if (resource === "people") {
      visibleItems = filterPeopleForRole(
        visibleItems as unknown as Person[],
        roles,
        permissions,
      ) as unknown as Record<string, unknown>[];
    }
    return visibleItems;
  }, [config, items, permissions, resource, roles]);

  const tableColumns = useMemo(() => {
    if (resource === "associates") {
      return createAssociateTableColumns(
        (row, path, format) =>
          formatCell(
            row,
            { path, label: path, format: format as CrudColumn["format"] },
            roleChoices,
            choices.people,
          ),
        roleChoices,
      );
    }
    return createDomainTableColumns(
      config.columns,
      (row, column) => formatCell(row, column, roleChoices, choices.people),
      resource,
    );
  }, [choices.people, config.columns, resource, roleChoices]);

  const openCreate = () => {
    setSelected(null);
    setInitialValues({ ...config.defaults });
    setError(null);
    setDialogMode("create");
  };

  const openItem = useCallback(
    (item: Record<string, unknown>, mode: "view" | "edit") => {
      setAssociateDialogTab("profile");
      setSelected(item);
      setInitialValues({
        ...config.defaults,
        ...(config.toForm ? config.toForm(item) : item),
      });
      setError(null);
      setDialogMode(mode);
    },
    [config],
  );

  const openAssociateDocuments = useCallback(
    (item: Record<string, unknown>) => {
      setSelected(item);
      setInitialValues({
        ...config.defaults,
        ...(config.toForm ? config.toForm(item) : item),
      });
      setError(null);
      setAssociateDialogTab("documents");
      setDialogMode("view");
    },
    [config],
  );

  useGestaoDeepLink({
    param: gestaoDeepLinkParam(resource),
    items,
    loading,
    onOpen: openItem,
  });

  const getRowActions = useCallback(
    (row: Record<string, unknown>, includeView: boolean, mobile = false) => {
      const hasScore = resource === "songs" && songHasScore(row);
      const extras = [];
      if (resource === "songs" && (hasScore || !mobile)) {
        extras.push({
          id: "study",
          label: "Estudar",
          icon: "school",
          href: hasScore ? "/score_playground" : undefined,
          onSelect: () => window.location.assign("/score_playground"),
          disabled: !hasScore,
          disabledTitle: "Sem partitura",
        });
      }
      if (resource === "associates" && canManageLinks) {
        extras.push({
          id: "update-link",
          label: "Gerar link de atualização",
          icon: "link",
          onSelect: () => setLinkTarget(row),
        });
      }
      if (
        resource === "associates" &&
        can(roles, "associates", "read", permissions) &&
        can(roles, "documents", "read", permissions)
      ) {
        extras.push({
          id: "person-documents",
          label: "Documentos",
          icon: "folder_shared",
          onSelect: () => openAssociateDocuments(row),
        });
      }
      if (
        resource === "associates" &&
        can(roles, "enrollments", "create", permissions) &&
        row.canStartEnrollment !== false
      ) {
        const enrollmentHref = `/gestao/secretaria/matriculas/nova?associado=${encodeURIComponent(String(row.id ?? ""))}`;
        extras.push({
          id: "start-enrollment",
          label: "Efetivar matrícula",
          icon: "school",
          href: enrollmentHref,
          onSelect: () => window.location.assign(enrollmentHref),
        });
      }
      const registrationDraftId = row.registrationDraftId;
      if (
        resource === "associates" &&
        can(roles, "associate_registrations", "update", permissions) &&
        registrationDraftId != null &&
        String(registrationDraftId).trim() !== ""
      ) {
        const draftHref = `/gestao/associados/rascunhos/${encodeURIComponent(String(registrationDraftId))}`;
        extras.unshift({
          id: "continue-registration",
          label: "Continuar cadastro",
          icon: "edit_note",
          href: draftHref,
          onSelect: () => window.location.assign(draftHref),
        });
      }
      const showView = includeView || resource === "associates";
      return createCrudTableRowActions({
        extras,
        view: showView
          ? { onSelect: () => openItem(row, "view") }
          : undefined,
        edit: canUpdate ? { onSelect: () => openItem(row, "edit") } : undefined,
        remove: canDelete
          ? {
              onSelect: () => setDeleteTarget(row),
              disabled:
                resource === "users" && String(row.id) === String(user?.id),
              disabledTitle: "Não é possível excluir o usuário da sessão.",
            }
          : undefined,
      });
    },
    [
      canDelete,
      canManageLinks,
      canUpdate,
      openAssociateDocuments,
      openItem,
      permissions,
      resource,
      roles,
      user?.id,
    ],
  );

  const renderRowActions = useCallback(
    (row: Record<string, unknown>) => (
      <TableRowActions
        actions={getRowActions(row, resource === "associates")}
      />
    ),
    [getRowActions, resource],
  );

  const dismissEntityDialog = useCallback(() => {
    setDialogMode(null);
    setSelected(null);
    setError(null);
  }, []);

  const closeDialog = () => {
    if (saving) return;
    dismissEntityDialog();
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setError(null);
    const errors: Record<string, string> = {};
    for (const uniqueField of uniqueFieldsForResource(resource)) {
      const candidate = normalizeUniqueValue(values[uniqueField]);
      if (
        candidate &&
        items.some(
          (item) =>
            item.id !== selected?.id &&
            normalizeUniqueValue(getValue(item, uniqueField)) === candidate,
        )
      ) {
        errors[uniqueField] = "Já existe um registro com este valor.";
      }
    }

    if (Object.keys(errors).length > 0) return errors;

    setSaving(true);
    setError(null);
    let didPersist = false;
    try {
      const mapped = config.toPayload
        ? config.toPayload(values, selected ?? undefined)
        : withAudit(values, selected ?? undefined);
      const payload: Record<string, unknown> =
        dialogMode === "create" ? mapped : { ...selected, ...mapped };
      // Senhas de usuário são cifradas antes de serem enviadas à API.
      if (typeof payload.password === "string") {
        if (!payload.password) {
          delete payload.password;
        } else {
          payload.password = await sealPassword(payload.password);
        }
      }
      const endpoint =
        dialogMode === "create"
          ? `/${domain.apiResource}`
          : `/${domain.apiResource}/${String(selected?.id)}`;
      const saved = await apiFetch<Record<string, unknown>>(endpoint, {
        method: dialogMode === "create" ? "POST" : "PUT",
        body: JSON.stringify(payload),
      });
      const temporaryPassword =
        typeof saved.temporaryPassword === "string"
          ? saved.temporaryPassword
          : "";
      const stored = { ...saved };
      delete stored.temporaryPassword;
      setItems((current) =>
        dialogMode === "create"
          ? [stored, ...current]
          : current.map((item) => (item.id === stored.id ? stored : item)),
      );
      if (resource === "people") refreshPeopleChoices(stored);
      if (resource === "users" && dialogMode === "create") {
        setChoices((current) => ({
          ...current,
          people:
            current.people?.map((person) =>
              person.value === String(stored.personId)
                ? { ...person, hasUser: true }
                : person,
            ) ?? null,
        }));
      }
      if (temporaryPassword) {
        const account = stored.user as
          Record<string, unknown> | null | undefined;
        setIssuedPassword({
          name: config.itemLabel(stored),
          username: String(stored.username ?? account?.username ?? ""),
          password: temporaryPassword,
        });
      }
      didPersist = true;
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
      if (didPersist) dismissEntityDialog();
    }
  };

  const handleDelete = async () => {
    const targets = bulkDeleteTargets ?? (deleteTarget ? [deleteTarget] : []);
    if (targets.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const results = await Promise.allSettled(
        targets.map((target) =>
          apiFetch<void>(`/${domain.apiResource}/${String(target.id)}`, {
            method: "DELETE",
          }),
        ),
      );
      const deletedIds = targets
        .filter((_, index) => results[index].status === "fulfilled")
        .map((target) => target.id);
      const failedTargets = targets.filter(
        (_, index) => results[index].status === "rejected",
      );
      if (deletedIds.length > 0) {
        setItems((current) =>
          current.filter((item) => !deletedIds.includes(item.id)),
        );
      }
      if (failedTargets.length > 0) {
        const failure = results.find((result) => result.status === "rejected");
        setError(
          userFacingError(
            failure?.status === "rejected" ? failure.reason : undefined,
            `Não foi possível excluir ${failedTargets.length} registro(s).`,
          ),
        );
        if (bulkDeleteTargets) setBulkDeleteTargets(failedTargets);
      } else {
        setBulkDeleteTargets(null);
        setDeleteTarget(null);
      }
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DomainGuard resource={resource}>
      <section className="mx-auto space-y-6">
        {!hideHeader ? (
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                Domínio
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                {domain.label}
              </h1>
              <p className="mt-2 max-w-2xl text-[var(--muted)]">
                {domain.description}
              </p>
            </div>
            {canCreate && (
              <div className="hidden min-[960px]:block">
                <button
                  type="button"
                  className={`btn-primary min-h-11 ${buttonMotion}`}
                  onClick={openCreate}
                >
                  {createLabel}
                </button>
              </div>
            )}
          </header>
        ) : null}

        {hideHeader && canCreate ? (
          <div className="mb-3 hidden justify-end min-[960px]:flex">
            <button
              type="button"
              className={`btn-primary min-h-11 ${buttonMotion}`}
              onClick={openCreate}
            >
              {createLabel}
            </button>
          </div>
        ) : null}

        {!hideHeader ? (
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)]">
              <p className="text-sm text-[var(--muted)]">Seu perfil</p>
              <p className="text-lg font-semibold">{roleLabels(roles)}</p>
            </article>
            <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)]">
              <p className="text-sm text-[var(--muted)]">Registros visíveis</p>
              <p className="text-lg font-semibold">
                {loading ? "…" : rows.length}
              </p>
            </article>
            <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)]">
              <p className="text-sm text-[var(--muted)]">Escrita</p>
              <p className="text-lg font-semibold">
                {canCreate ? "Permitida" : "Somente leitura"}
              </p>
            </article>
          </div>
        ) : null}

        <article className="rounded-xl bg-[var(--card)]">
          <div className="p-4">
            <TableView
              tableId={resource}
              data={rows}
              columns={tableColumns}
              initialColumnVisibility={
                resource === "associates"
                  ? ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY
                  : undefined
              }
              getRowId={(row, index) => String(row.id ?? index)}
              loading={loading}
              error={error}
              onRefresh={() => void fetchItems()}
              globalFilterLabel={`Buscar ${domain.label.toLocaleLowerCase("pt-BR")}`}
              emptyMessage={`Nenhum registro de ${domain.label.toLocaleLowerCase("pt-BR")} encontrado.`}
              noResultsMessage="Nenhum registro corresponde à busca ou aos filtros."
              getRowLabel={(row) => config.itemLabel(row)}
              getRowTitle={
                resource === "associates"
                  ? (row) => associateMinorGuardianHoverTitle(row)
                  : undefined
              }
              mobilePrimaryLabel={
                resource === "people" ? "Informações de" : undefined
              }
              getMobilePrimary={
                resource === "users"
                    ? (row) =>
                        String(
                          row.personName ??
                            row.name ??
                            row.username ??
                            "Usuário",
                        )
                    : resource === "associates"
                      ? (row) => {
                          const name = String(
                            row.fullName ??
                              `${String(row.firstName ?? "")} ${String(row.lastName ?? "")}`.trim(),
                          );
                          if (associateIsMinorWithoutGuardian(row)) {
                            return (
                              <span
                                className={
                                  ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS
                                }
                              >
                                {name}
                              </span>
                            );
                          }
                          return name;
                        }
                      : resource === "people"
                        ? (row) =>
                            String(
                              row.fullName ??
                                `${String(row.firstName ?? "")} ${String(row.lastName ?? "")}`.trim(),
                            )
                      : resource === "patrimony"
                        ? (row) => String(row.name ?? "—")
                        : resource === "songs"
                          ? (row) => String(row.title ?? "—")
                          : undefined
              }
              getMobilePrimaryLabel={
                resource === "users" || resource === "associates"
                  ? (row) => {
                      if (resource === "associates") {
                        const label = String(
                          row.enrollmentNumber ?? "Inscrição",
                        );
                        if (associateIsMinorWithoutGuardian(row)) {
                          return (
                            <span
                              className={
                                ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS
                              }
                            >
                              {label}
                            </span>
                          );
                        }
                        return label;
                      }
                      return String(row.username ?? "Usuário");
                    }
                  : resource === "patrimony"
                      ? (row) => String(row.code ?? "Código")
                      : resource === "songs"
                        ? (row) => String(row.composer ?? "Compositor")
                        : undefined
              }
              mobilePrimaryAction={
                canCreate ? (
                  <button
                    type="button"
                    className={"btn-primary min-h-11 w-full " + buttonMotion}
                    onClick={openCreate}
                  >
                    {createLabel}
                  </button>
                ) : undefined
              }
              mobileSelectionEnabled={canDelete}
              onDeleteSelected={(targets, clearSelection) => {
                if (!canDelete || targets.length === 0) return;
                clearSelection();
                setBulkDeleteTargets(targets);
                setDeleteTarget(null);
              }}
              renderRowActions={renderRowActions}
              renderMobileRowActions={(row) =>
                getRowActions(row, resource === "associates", true)
              }
              toolbarLabels={{
                section: `Controles de ${domain.label.toLocaleLowerCase("pt-BR")}`,
              }}
            />
          </div>
        </article>
      </section>

      <EntityDialog
        open={dialogMode !== null}
        title={
          dialogMode === "create"
            ? hideHeader
              ? createLabel
              : `Novo ${config.singular}`
            : dialogMode === "edit"
              ? `Editar ${config.itemLabel(selected ?? {})}`
              : dialogMode === "view"
                ? config.itemLabel(selected ?? {})
                : config.singular
        }
        size="xl"
        placement="mobile-full"
        closeOnBackdropClick
        onClose={closeDialog}
      >
        {dialogMode && isDomainCrudFormResource(resource) ? (
          resource === "associates" && selected?.id != null ? (
            <div className="flex min-h-0 flex-col gap-4">
              <IconSelect
                label="Seção"
                value={associateDialogTab}
                onChange={(value) =>
                  setAssociateDialogTab(value as "profile" | "documents")
                }
                options={[
                  {
                    value: "profile",
                    label: "Cadastro",
                    icon: "badge",
                  },
                  {
                    value: "documents",
                    label: "Documentos pessoais",
                    icon: "folder_shared",
                  },
                ]}
              />
              {associateDialogTab === "documents" ? (
                <AssociatePersonDocumentsPanel
                  associateId={Number(selected.id)}
                  associateLabel={config.itemLabel(selected)}
                />
              ) : (
                <EntityForm
                  key={`${resource}:${dialogMode}:${String(selected.id)}:profile`}
                  resource={resource}
                  fields={config.fields.filter(
                    (field) =>
                      (field.name !== "createUser" &&
                        field.name !== "username") ||
                      can(roles, "users", "create", permissions),
                  )}
                  values={initialValues}
                  readOnly={dialogMode === "view"}
                  editing={dialogMode === "edit"}
                  saving={saving}
                  error={error}
                  dynamicChoices={choices}
                  stages={getCrudFormStages(resource)}
                  genreSuggestions={genreSuggestions}
                  onRememberGenre={rememberGenre}
                  onSubmit={handleSave}
                  onRetrySongs={retrySongs}
                  onRetryAssociateCategories={retryAssociateCategories}
                  onEdit={
                    dialogMode === "view" && canUpdate && selected
                      ? () => openItem(selected, "edit")
                      : undefined
                  }
                />
              )}
            </div>
          ) : (
            <EntityForm
              key={`${resource}:${dialogMode}:${String(selected?.id ?? "novo")}`}
              resource={resource}
              fields={config.fields.filter(
                (field) =>
                  ((field.name !== "createUser" && field.name !== "username") ||
                    resource === "users" ||
                    can(roles, "users", "create", permissions)) &&
                  (field.name !== "notifyAll" ||
                    (dialogMode !== "view" &&
                      (dialogMode === "create" ||
                        selected?.status !== "scheduled" ||
                        selected?.isPublic !== true))),
              )}
              values={initialValues}
              readOnly={dialogMode === "view"}
              editing={dialogMode === "edit"}
              saving={saving}
              error={error}
              dynamicChoices={choices}
              stages={getCrudFormStages(resource)}
              genreSuggestions={genreSuggestions}
              onRememberGenre={rememberGenre}
              onSubmit={handleSave}
              onRetrySongs={retrySongs}
              onRetryAssociateCategories={retryAssociateCategories}
              onEdit={
                dialogMode === "view" && canUpdate && selected
                  ? () => openItem(selected, "edit")
                  : undefined
              }
            />
          )
        ) : null}
      </EntityDialog>

      {(deleteTarget || bulkDeleteTargets) && (
        <ConfirmationDialog
          open
          title={
            bulkDeleteTargets
              ? `Excluir ${bulkDeleteTargets.length} registro(s)`
              : `Excluir ${config.singular}`
          }
          description={
            bulkDeleteTargets
              ? "Confirma a exclusão dos registros selecionados? Esta ação não pode ser desfeita."
              : `Confirma a exclusão de ${config.itemLabel(deleteTarget ?? {})}? Esta ação não pode ser desfeita.`
          }
          confirmLabel={saving ? "Excluindo…" : "Excluir"}
          danger
          busy={saving}
          closeOnBackdropClick={!saving}
          onClose={() => {
            setDeleteTarget(null);
            setBulkDeleteTargets(null);
          }}
          onConfirm={() => void handleDelete()}
        />
      )}

      {linkTarget ? (
        <AssociateUpdateLinkDialog
          open
          associateId={String(linkTarget.id)}
          associateName={config.itemLabel(linkTarget)}
          associateFirstName={
            linkTarget.firstName != null ? String(linkTarget.firstName) : undefined
          }
          associatePhone={
            linkTarget.phone != null ? String(linkTarget.phone) : undefined
          }
          onClose={() => setLinkTarget(null)}
        />
      ) : null}

      {issuedPassword && (
        <EntityDialog
          open
          title="Acesso criado"
          description={`Envie o usuário e a senha inicial para ${issuedPassword.name}. A senha não será mostrada de novo e precisa ser trocada no primeiro acesso.`}
          size="sm"
          onClose={() => setIssuedPassword(null)}
        >
          <div className="max-h-[70dvh] overflow-y-auto p-6">
            <label className="mt-4 flex flex-col gap-1.5 text-sm">
              Usuário
              <input
                readOnly
                value={issuedPassword.username}
                className={`min-h-11 font-mono ${controlMotion}`}
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
            <label className="mt-3 flex flex-col gap-1.5 text-sm">
              Senha
              <input
                readOnly
                value={issuedPassword.password}
                className={`min-h-11 font-mono ${controlMotion}`}
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                className={`btn-outline-primary min-h-11 ${buttonMotion}`}
                onClick={() => {
                  void navigator.clipboard
                    .writeText(
                      `Usuário: ${issuedPassword.username}\nSenha: ${issuedPassword.password}`,
                    )
                    .catch(() => undefined);
                }}
              >
                Copiar
              </button>
              <button
                type="button"
                className={`btn-primary min-h-11 ${buttonMotion}`}
                onClick={() => setIssuedPassword(null)}
              >
                Já anotei
              </button>
            </div>
          </div>
        </EntityDialog>
      )}
    </DomainGuard>
  );
}

function normalizeUniqueValue(value: unknown): string {
  return String(value ?? "")
    .replace(/[.\-\s/]/g, "")
    .trim()
    .toLocaleLowerCase("pt-BR");
}
