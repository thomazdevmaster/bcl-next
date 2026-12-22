import {
  AUTHENTICATED_ROLES,
  ROLE_LABEL,
  type AuthenticatedRole,
} from "@/core/auth/roles";

const ROLE_BADGE_CLASS: Record<AuthenticatedRole, string> = {
  amigos: "border-violet-500/35 bg-violet-500/12 text-violet-900 dark:text-violet-100",
  aluno: "border-sky-500/35 bg-sky-500/12 text-sky-900 dark:text-sky-100",
  musico: "border-fuchsia-500/35 bg-fuchsia-500/12 text-fuchsia-900 dark:text-fuchsia-100",
  socio: "border-emerald-500/35 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100",
  secretario: "border-amber-500/35 bg-amber-500/12 text-amber-950 dark:text-amber-100",
  maestro: "border-orange-500/35 bg-orange-500/12 text-orange-950 dark:text-orange-100",
  admin: "border-rose-500/35 bg-rose-500/12 text-rose-900 dark:text-rose-100",
};

const CATEGORY_BADGE_PALETTE = [
  "border-blue-500/35 bg-blue-500/12 text-blue-900 dark:text-blue-100",
  "border-teal-500/35 bg-teal-500/12 text-teal-900 dark:text-teal-100",
  "border-indigo-500/35 bg-indigo-500/12 text-indigo-900 dark:text-indigo-100",
  "border-cyan-500/35 bg-cyan-500/12 text-cyan-900 dark:text-cyan-100",
  "border-lime-500/35 bg-lime-500/12 text-lime-950 dark:text-lime-100",
  "border-pink-500/35 bg-pink-500/12 text-pink-900 dark:text-pink-100",
] as const;

function categoryBadgeClass(slugOrName: string): string {
  let hash = 0;
  for (const char of slugOrName) {
    hash = (hash * 31 + char.charCodeAt(0)) | 0;
  }
  return CATEGORY_BADGE_PALETTE[Math.abs(hash) % CATEGORY_BADGE_PALETTE.length];
}

function sortRoles(roles: string[]): string[] {
  const order = new Map<string, number>(
    AUTHENTICATED_ROLES.map((role, index) => [role, index]),
  );
  return [...roles].sort((a, b) => (order.get(a) ?? 99) - (order.get(b) ?? 99));
}

export function RoleBadges({ roles }: { roles: unknown }) {
  if (!Array.isArray(roles) || roles.length === 0) {
    return <span className="text-[var(--muted)]">—</span>;
  }
  const sorted = sortRoles(roles.map(String));
  return (
    <div className="flex max-w-md flex-wrap gap-1.5">
      {sorted.map((role) => {
        const key = role as AuthenticatedRole;
        const className =
          ROLE_BADGE_CLASS[key] ??
          "border-[var(--border)] bg-[var(--accent)] text-[var(--foreground)]";
        return (
          <span
            key={role}
            className={`inline-flex min-h-7 max-w-full items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${className}`}
          >
            {ROLE_LABEL[key] ?? role}
          </span>
        );
      })}
    </div>
  );
}

export function AssociateCategoryBadge({
  name,
  slug,
}: {
  name: string;
  slug?: string | null;
}) {
  if (!name.trim()) return <span className="text-[var(--muted)]">—</span>;
  const key = (slug ?? name).trim().toLowerCase();
  return (
    <span
      className={`inline-flex min-h-7 max-w-full items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryBadgeClass(key)}`}
    >
      {name}
    </span>
  );
}

const ASSOCIATION_STATUS_BADGE: Record<
  string,
  { label: string; className: string }
> = {
  active: {
    label: "Ativo",
    className:
      "border-emerald-500/35 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100",
  },
  inactive: {
    label: "Inativo",
    className:
      "border-zinc-500/35 bg-zinc-500/12 text-zinc-800 dark:text-zinc-200",
  },
};

export function AssociationStatusBadge({ value }: { value: unknown }) {
  const key = String(value ?? "");
  const badge = ASSOCIATION_STATUS_BADGE[key];
  if (!badge) return <span className="text-[var(--muted)]">—</span>;
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}

export function UserAccountBadge({ isUser }: { isUser: unknown }) {
  const hasAccount = isUser === true;
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        hasAccount
          ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100"
          : "border-red-500/35 bg-red-500/12 text-red-800 dark:text-red-100"
      }`}
    >
      {hasAccount ? "Sim" : "Não"}
    </span>
  );
}

export function UserActiveBadge({ active }: { active: unknown }) {
  if (active !== true && active !== false) {
    return <span className="text-[var(--muted)]">—</span>;
  }
  const enabled = active === true;
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        enabled
          ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100"
          : "border-amber-500/35 bg-amber-500/12 text-amber-950 dark:text-amber-100"
      }`}
    >
      {enabled ? "Habilitado" : "Desabilitado"}
    </span>
  );
}