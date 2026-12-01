"use client";

import { useMemo, useState } from "react";

import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import type { RoleAccount, RoleMember, RoleRecord } from "@/domains/roles/types";

type RoleUsersDialogProps = {
  open: boolean;
  role: RoleRecord | null;
  accounts: RoleAccount[];
  busy?: boolean;
  onClose: () => void;
  onAdd: (account: RoleAccount) => Promise<void> | void;
  onRemove: (member: RoleMember) => Promise<void> | void;
};

export function RoleUsersDialog({
  open,
  role,
  accounts,
  busy = false,
  onClose,
  onAdd,
  onRemove,
}: RoleUsersDialogProps) {
  const [query, setQuery] = useState("");
  const [pendingRemove, setPendingRemove] = useState<RoleMember | null>(null);

  const linkedIds = useMemo(
    () => new Set((role?.users ?? []).map((member) => member.id)),
    [role?.users],
  );

  const visibleAccounts = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    const filtered = normalized
      ? accounts.filter((account) =>
          `${account.name} ${account.username} ${account.email ?? ""}`
            .toLocaleLowerCase("pt-BR")
            .includes(normalized),
        )
      : accounts;
    return [...filtered].sort((left, right) => {
      const leftLinked = linkedIds.has(left.id) ? 0 : 1;
      const rightLinked = linkedIds.has(right.id) ? 0 : 1;
      if (leftLinked !== rightLinked) return leftLinked - rightLinked;
      return left.name.localeCompare(right.name, "pt-BR");
    });
  }, [accounts, linkedIds, query]);

  const memberCount = role?.users.length ?? 0;

  return (
    <>
      <EntityDialog
        open={open}
        title={role ? `Usuários · ${role.name}` : "Usuários"}
        description={
          role
            ? `${memberCount} usuário${memberCount === 1 ? "" : "s"} com este papel. Inclua ou remova contas abaixo.`
            : undefined
        }
        size="lg"
        placement="mobile-full"
        confirmBeforeClose={false}
        onClose={() => {
          setQuery("");
          setPendingRemove(null);
          onClose();
        }}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-5">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Buscar</span>
            <input
              className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3"
              placeholder="Nome, usuário ou e-mail"
              value={query}
              disabled={!role || busy}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <ul className="max-h-[min(60dvh,28rem)] space-y-2 overflow-y-auto pr-1">
            {visibleAccounts.map((account) => {
              const linked = linkedIds.has(account.id);
              return (
                <li key={account.id}>
                  <IconCheckbox
                    checked={linked}
                    disabled={!role || busy}
                    icon="person"
                    label={`${account.name} (@${account.username}${account.email ? ` · ${account.email}` : ""})`}
                    onChange={(checked) => {
                      if (!role) return;
                      if (checked) {
                        void onAdd(account);
                        return;
                      }
                      const member =
                        role.users.find((item) => item.id === account.id) ?? {
                          id: account.id,
                          name: account.name,
                          email: account.email ?? "",
                        };
                      setPendingRemove(member);
                    }}
                  />
                </li>
              );
            })}
            {visibleAccounts.length === 0 ? (
              <li className="rounded-xl border border-dashed border-[var(--border)] px-4 py-6 text-center text-sm text-[var(--muted)]">
                Nenhum usuário encontrado.
              </li>
            ) : null}
          </ul>
        </div>
      </EntityDialog>

      <ConfirmationDialog
        open={pendingRemove != null}
        title="Remover usuário do papel"
        description={
          pendingRemove
            ? `Remover ${pendingRemove.name} do papel ${role?.name ?? ""}?`
            : ""
        }
        confirmLabel="Remover"
        danger
        busy={busy}
        confirmBeforeClose={false}
        onClose={() => setPendingRemove(null)}
        onConfirm={() => {
          if (!pendingRemove) return;
          const member = pendingRemove;
          setPendingRemove(null);
          void onRemove(member);
        }}
      />
    </>
  );
}
