"use client";

import { useEffect, useId, useMemo, useState } from "react";

import { RoleAccessSwitch } from "@/components/domain/roles/RoleAccessSwitch";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import {
  buildPermissionWorkspaceGroups,
  hasPermission,
  resourceHasAnyPermission,
  setResourceAccess,
  togglePermission,
  type PermissionWorkspaceCard,
} from "@/domains/roles/permissionsMatrix";
import type { RolesCatalogGroup } from "@/domains/roles/types";

type RolePermissionsMatrixProps = {
  catalog: RolesCatalogGroup[];
  permissions: string[];
  locked?: boolean;
  disabled?: boolean;
  onChange: (permissions: string[]) => void;
};

export function RolePermissionsMatrix({
  catalog,
  permissions,
  locked = false,
  disabled = false,
  onChange,
}: RolePermissionsMatrixProps) {
  const groups = useMemo(
    () => buildPermissionWorkspaceGroups(catalog),
    [catalog],
  );
  const [activeGroupId, setActiveGroupId] = useState(groups[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [onlyActive, setOnlyActive] = useState(false);
  const searchId = useId();
  const readOnly = locked || disabled;

  useEffect(() => {
    if (groups.length === 0) {
      setActiveGroupId("");
      return;
    }
    if (!groups.some((group) => group.id === activeGroupId)) {
      setActiveGroupId(groups[0].id);
    }
  }, [activeGroupId, groups]);

  const activeGroup = groups.find((group) => group.id === activeGroupId);

  const visibleCards = useMemo(() => {
    if (!activeGroup) return [];
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    return activeGroup.cards.filter((card) => {
      if (onlyActive && !resourceHasAnyPermission(permissions, card.resource)) {
        return false;
      }
      if (!normalized) return true;
      const haystack = `${card.label} ${card.hint}`.toLocaleLowerCase("pt-BR");
      return haystack.includes(normalized);
    });
  }, [activeGroup, onlyActive, permissions, query]);

  if (groups.length === 0) {
    return (
      <p className="text-sm text-[var(--muted)]">
        Catálogo de permissões indisponível.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Áreas de permissão"
        className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {groups.map((group) => {
          const selected = group.id === activeGroupId;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`inline-flex min-h-11 shrink-0 flex-col items-start justify-center rounded-xl px-4 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${
                selected
                  ? "bg-[var(--color-brand)] text-[var(--primary-foreground)] shadow-sm"
                  : "bg-[var(--card-secondary)] text-[var(--foreground)] hover:bg-[var(--accent)]"
              }`}
              onClick={() => setActiveGroupId(group.id)}
            >
              <span className="text-xs font-bold tracking-wide uppercase">
                {group.label}
              </span>
              <span
                className={`text-[0.7rem] font-medium ${
                  selected
                    ? "text-[var(--primary-foreground)]/85"
                    : "text-[var(--muted)]"
                }`}
              >
                {group.cards.length} recurso
                {group.cards.length === 1 ? "" : "s"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1" htmlFor={searchId}>
          <span className="sr-only">Buscar recurso</span>
          <span
            className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xl text-[var(--muted)]"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar recurso…"
            className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] pr-3 pl-11 text-sm"
          />
        </label>
        <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 sm:justify-start">
          <span className="text-sm font-medium text-[var(--foreground)]">
            Mostrar só ativos
          </span>
          <RoleAccessSwitch
            checked={onlyActive}
            label="Mostrar só ativos"
            onChange={setOnlyActive}
          />
        </div>
      </div>

      <div
        role="tabpanel"
        aria-label={activeGroup?.label ?? "Permissões"}
        className="space-y-3"
      >
        {visibleCards.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            Nenhum recurso encontrado neste filtro.
          </p>
        ) : (
          visibleCards.map((card) => (
            <PermissionResourceCard
              key={card.resource}
              card={card}
              permissions={permissions}
              readOnly={readOnly}
              onChange={onChange}
            />
          ))
        )}
      </div>
    </div>
  );
}

function PermissionResourceCard({
  card,
  permissions,
  readOnly,
  onChange,
}: {
  card: PermissionWorkspaceCard;
  permissions: string[];
  readOnly: boolean;
  onChange: (permissions: string[]) => void;
}) {
  const accessOn = card.hasAccessToggle
    ? hasPermission(permissions, card.resource, "read")
    : true;
  const actionsLocked = Boolean(card.hasAccessToggle && !accessOn);
  const hintId = useId();
  const crudActions = card.actions.filter((action) => action.kind === "crud");
  const specialActions = card.actions.filter(
    (action) => action.kind === "special",
  );

  return (
    <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-tight">
            {card.label}
          </h3>
          {card.hint ? (
            <p className="mt-1 text-sm text-[var(--muted)]">{card.hint}</p>
          ) : null}
        </div>
        {card.hasAccessToggle ? (
          <div className="flex min-h-11 shrink-0 items-center justify-between gap-3 sm:justify-end">
            <span className="text-sm font-medium text-[var(--foreground)]">
              Acessar tela
            </span>
            <RoleAccessSwitch
              checked={accessOn}
              disabled={readOnly}
              label={`${card.label}: Acessar tela`}
              onChange={(checked) =>
                onChange(setResourceAccess(permissions, card.resource, checked))
              }
            />
          </div>
        ) : null}
      </div>

      {card.actions.length > 0 ? (
        <div
          className={`mt-4 space-y-3 border-t border-[var(--border)] pt-3 ${
            actionsLocked ? "opacity-55" : ""
          }`}
        >
          {actionsLocked ? (
            <p id={hintId} className="text-xs text-[var(--muted)]">
              Ative &quot;Acessar tela&quot; para liberar ações
            </p>
          ) : null}

          {crudActions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {crudActions.map((action) => {
                const checked = hasPermission(
                  permissions,
                  card.resource,
                  action.action,
                );
                const accessibleName = `${card.label}: ${action.label}`;
                return (
                  <div
                    key={action.action}
                    className={`flex min-h-11 min-w-[7.5rem] flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 text-sm font-semibold transition-colors sm:flex-none ${
                      checked
                        ? "border-[var(--success)] bg-[var(--success)]/5"
                        : ""
                    } ${readOnly || actionsLocked ? "opacity-60" : ""}`}
                  >
                    <span
                      className="material-icons shrink-0 text-lg"
                      aria-hidden="true"
                    >
                      {action.action === "create"
                        ? "add_circle"
                        : action.action === "update"
                          ? "edit"
                          : "delete"}
                    </span>
                    <span className="min-w-0 flex-1" aria-hidden="true">
                      {action.label}
                    </span>
                    <IconCheckbox
                      checked={checked}
                      disabled={readOnly || actionsLocked}
                      hideLabel
                      label={accessibleName}
                      aria-describedby={actionsLocked ? hintId : undefined}
                      onChange={() => {
                        if (readOnly || actionsLocked) return;
                        onChange(
                          togglePermission(
                            permissions,
                            card.resource,
                            action.action,
                          ),
                        );
                      }}
                    />
                  </div>
                );
              })}
            </div>
          ) : null}

          {specialActions.length > 0 ? (
            <div className="flex flex-col gap-2">
              {specialActions.map((action) => {
                const checked = hasPermission(
                  permissions,
                  card.resource,
                  action.action,
                );
                return (
                  <div
                    key={action.action}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 text-sm font-semibold transition-colors ${
                      checked
                        ? "border-[var(--success)] bg-[var(--success)]/5"
                        : ""
                    } ${readOnly || actionsLocked ? "opacity-60" : ""}`}
                  >
                    <span
                      className="material-icons shrink-0 text-lg"
                      aria-hidden="true"
                    >
                      {action.icon ?? "tune"}
                    </span>
                    <span className="min-w-0 flex-1" aria-hidden="true">
                      {action.label}
                    </span>
                    <IconCheckbox
                      checked={checked}
                      disabled={readOnly || actionsLocked}
                      hideLabel
                      label={`${card.label}: ${action.label}`}
                      aria-describedby={actionsLocked ? hintId : undefined}
                      onChange={() => {
                        if (readOnly || actionsLocked) return;
                        onChange(
                          togglePermission(
                            permissions,
                            card.resource,
                            action.action,
                          ),
                        );
                      }}
                    />
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
