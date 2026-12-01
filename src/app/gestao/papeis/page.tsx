"use client";

import { useEffect, useState } from "react";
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
  const [usersOpen, setUsersOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = roleList.find((role) => role.id === selectedId) ?? null;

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

  const save = async (values: RoleFormValues) => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        code: values.code,
        name: values.name,
        description: values.description,
        permissions: values.permissions,
      };
      const saved =
        selectedId === "new"
          ? await createRole(payload)
          : await updateRole(String(selectedId), payload);
      replaceRole(saved);
      setSelectedId(saved.id);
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

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            Acesso
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Papéis</h1>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">
            Somente o administrador cria papéis, edita permissões de telas e
            entidades e vincula usuários. O papel Administrador permanece com
            acesso total.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary min-h-11"
          onClick={() => {
            setUsersOpen(false);
            setSelectedId("new");
          }}
        >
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
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <ul className="space-y-2">
            {roleList.map((role) => (
              <li key={role.id}>
                <button
                  type="button"
                  className={`min-h-11 w-full rounded-xl border px-4 py-3 text-left ${
                    role.id === selectedId
                      ? "border-[var(--color-brand)] bg-[var(--card)]"
                      : "border-[var(--border)] bg-[var(--card)]"
                  }`}
                  onClick={() => {
                    setUsersOpen(false);
                    setSelectedId(role.id);
                  }}
                >
                  <span className="block font-semibold">{role.name}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {role.code} · {role.users.length} usuário
                    {role.users.length === 1 ? "" : "s"}
                    {role.createdBy ? ` · ${role.createdBy}` : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selectedId ? (
            <RoleDetailPanel
              catalog={catalog}
              selectedId={selectedId}
              selected={selected}
              saving={saving}
              error={error}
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
