"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { RoleDetailPanel } from "@/components/domain/roles/RoleDetailPanel";
import { RoleUsersDialog } from "@/components/domain/roles/RoleUsersDialog";
import { MusicLoader } from "@/components/MusicLoader";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { hasRole } from "@/core/auth/roles";
import { useAuth } from "@/contexts/AuthContext";
import {
  addRoleUser,
  createRole,
  deleteRole,
  fetchRolesCatalog,
  listRoleAccounts,
  listRoles,
  removeRoleUser,
  updateRole,
} from "@/domains/roles/api";
import type { RoleFormValues } from "@/domains/roles/schemas/role.schema";
import { sanitizeRolePermissions } from "@/domains/roles/permissionsMatrix";
import type {
  RoleAccount,
  RoleMember,
  RoleRecord,
  RolesCatalogGroup,
} from "@/domains/roles/types";
import { userFacingError } from "@/lib/userMessages";

export default function PapeisPage() {
  const { roles, isLoggedIn } = useAuth();
  const router = useRouter();
  const admin = hasRole(roles, "admin");

  const [catalog, setCatalog] = useState<RolesCatalogGroup[]>([]);
  const [roleList, setRoleList] = useState<RoleRecord[]>([]);
  const [accounts, setAccounts] = useState<RoleAccount[]>([]);
  const [selectedId, setSelectedId] = useState<string | "new" | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [roleQuery, setRoleQuery] = useState("");
  const [usersOpen, setUsersOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = roleList.find((role) => role.id === selectedId) ?? null;

  const filteredRoles = useMemo(() => {
    const normalized = roleQuery.trim().toLocaleLowerCase("pt-BR");
    if (!normalized) return roleList;
    return roleList.filter((role) => {
      const haystack =
        `${role.name} ${role.code} ${role.createdBy ?? ""}`.toLocaleLowerCase(
          "pt-BR",
        );
      return haystack.includes(normalized);
    });
  }, [roleList, roleQuery]);

  useEffect(() => {
    if (isLoggedIn && !admin) router.replace("/");
  }, [admin, isLoggedIn, router]);

  useEffect(() => {
    if (!admin) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all([fetchRolesCatalog(), listRoles(), listRoleAccounts()])
      .then(([groups, nextRoles, users]) => {
        if (!active) return;
        setCatalog(groups);
        setRoleList(nextRoles);
        setAccounts(users);
        setSelectedId((current) => current ?? nextRoles[0]?.id ?? null);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (active) setError(userFacingError(caught));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [admin]);

  const replaceRole = (updated: RoleRecord) => {
    setRoleList((current) => {
      const exists = current.some((role) => role.id === updated.id);
      return exists
        ? current.map((role) => (role.id === updated.id ? updated : role))
        : [...current, updated];
    });
  };

  const openRole = (id: string | "new") => {
    setUsersOpen(false);
    setSelectedId(id);
    setMobileDetailOpen(true);
  };

  const closeMobileDetail = () => {
    setMobileDetailOpen(false);
    if (selectedId === "new") {
      setSelectedId(roleList[0]?.id ?? null);
    }
  };

  const save = async (values: RoleFormValues) => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        code: values.code,
        name: values.name,
        description: values.description,
        permissions: sanitizeRolePermissions(values.permissions, catalog),
      };
      const saved =
        selectedId === "new"
          ? await createRole(payload)
          : await updateRole(String(selectedId), payload);
      replaceRole(saved);
      setSelectedId(saved.id);
      setMobileDetailOpen(true);
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!selected) return;
    setSaving(true);
    setError(null);
    try {
      await deleteRole(selected.id);
      const next = roleList.filter((role) => role.id !== selected.id);
      setRoleList(next);
      setSelectedId(next[0]?.id ?? null);
      setConfirmDelete(false);
      setUsersOpen(false);
      setMobileDetailOpen(false);
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
    }
  };

  const linkUser = async (account: RoleAccount) => {
    if (!selected) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await addRoleUser(selected.id, account.id);
      replaceRole(updated);
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
    }
  };

  const unlinkUser = async (member: RoleMember) => {
    if (!selected) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await removeRoleUser(selected.id, member.id);
      replaceRole(updated);
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
    }
  };

  if (!admin) return null;

  const roleCountLabel =
    roleList.length === 1
      ? "1 papel cadastrado"
      : `${roleList.length} papéis cadastrados`;

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-4 min-[960px]:min-h-[calc(100dvh-8rem)]">
      <header
        className={`flex flex-wrap items-end justify-between gap-3 ${
          mobileDetailOpen ? "max-[959px]:hidden" : ""
        }`}
      >
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            Acesso
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Papéis e Permissões
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{roleCountLabel}</p>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            Cada papel cadastrado (sistema ou personalizado) recebe permissões do
            catálogo de telas e CRUDs. O Administrador mantém acesso total.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary inline-flex min-h-11 items-center gap-1 px-4"
          onClick={() => openRole("new")}
        >
          <span className="material-icons text-xl" aria-hidden="true">
            add
          </span>
          Novo papel
        </button>
      </header>

      {error && !selectedId ? (
        <div
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      {loading ? (
        <MusicLoader label="Carregando papéis…" />
      ) : (
        <div className="grid min-h-0 flex-1 gap-4 min-[960px]:grid-cols-[minmax(16rem,20rem)_minmax(0,1fr)] min-[960px]:gap-6">
          <aside
            className={`flex min-h-0 flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-[var(--shadow-soft)] sm:p-4 ${
              mobileDetailOpen ? "max-[959px]:hidden" : ""
            }`}
          >
            <label className="relative block">
              <span className="sr-only">Buscar papel</span>
              <span
                className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xl text-[var(--muted)]"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={roleQuery}
                onChange={(event) => setRoleQuery(event.target.value)}
                placeholder="Buscar papel…"
                className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] pr-3 pl-11 text-sm"
              />
            </label>

            <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain">
              {filteredRoles.map((role) => {
                const selectedRole = role.id === selectedId;
                return (
                  <li key={role.id}>
                    <button
                      type="button"
                      className={`flex min-h-14 w-full items-center gap-2 rounded-xl border px-3 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${
                        selectedRole
                          ? "border-[var(--color-brand)] bg-[var(--color-brand-soft)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--accent)]"
                      }`}
                      onClick={() => openRole(role.id)}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{role.name}</span>
                          {selectedRole ? (
                            <span className="rounded-full bg-[var(--color-brand)]/15 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-[var(--color-brand-strong)] uppercase">
                              Selecionado
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-xs text-[var(--muted)]">
                          {role.code} · {role.users.length} usuário
                          {role.users.length === 1 ? "" : "s"}
                          {role.createdBy ? ` · ${role.createdBy}` : ""}
                        </span>
                      </span>
                      <span
                        className="material-icons shrink-0 text-xl text-[var(--muted)]"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {filteredRoles.length === 0 ? (
              <p className="px-1 text-sm text-[var(--muted)]">
                Nenhum papel encontrado.
              </p>
            ) : (
              <p className="px-1 text-xs text-[var(--muted)] min-[960px]:hidden">
                Selecione um papel para gerenciar permissões
              </p>
            )}
          </aside>

          <div
            className={`min-h-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-[var(--shadow-soft)] sm:p-5 ${
              mobileDetailOpen
                ? "max-[959px]:block"
                : "max-[959px]:hidden"
            }`}
          >
            {selectedId ? (
              <RoleDetailPanel
                catalog={catalog}
                selectedId={selectedId}
                selected={selected}
                saving={saving}
                error={error}
                showBack
                onBack={closeMobileDetail}
                onCancel={closeMobileDetail}
                onSubmit={save}
                onDelete={() => setConfirmDelete(true)}
                onOpenUsers={() => setUsersOpen(true)}
              />
            ) : (
              <p className="rounded-xl border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
                Selecione um papel ou crie um novo.
              </p>
            )}
          </div>
        </div>
      )}

      <RoleUsersDialog
        open={usersOpen && selected != null}
        role={selected}
        accounts={accounts}
        busy={saving}
        onClose={() => setUsersOpen(false)}
        onAdd={linkUser}
        onRemove={unlinkUser}
      />

      <ConfirmationDialog
        open={confirmDelete}
        title="Excluir papel"
        description={
          selected
            ? `Excluir o papel ${selected.name}? Usuários perderão esse perfil.`
            : ""
        }
        confirmLabel="Excluir"
        danger
        busy={saving}
        confirmBeforeClose={false}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void remove()}
      />
    </section>
  );
}
