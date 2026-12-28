import {
  AUTHENTICATED_ROLES,
  ROLE_LABEL,
  type AuthenticatedRole,
} from "@/core/auth/roles";
import { TableCellBadgeRow } from "@/components/tables/cells/TableCellBadgeRow";
import {
  statusBadgeClass,
  statusBadgeTone,
  type StatusBadgeTone,
  STATUS_BADGE_PILL,
} from "@/components/shared/statusBadgeTone";
import {
  enrollmentSituationClass,
  enrollmentSituationLabel,
} from "@/domains/enrollments/enrollmentSituation";

const ROLE_BADGE_TONE: Record<AuthenticatedRole, StatusBadgeTone> = {
  amigos: "violet",
  aluno: "sky",
  musico: "fuchsia",
  socio: "emerald",
  secretario: "amber",
  maestro: "orange",
  admin: "rose",
};

const CATEGORY_BADGE_TONES: StatusBadgeTone[] = [
  "blue",
  "teal",
  "indigo",
  "cyan",
  "lime",
  "pink",
];

function categoryBadgeClass(slugOrName: string): string {
  let hash = 0;
  for (const char of slugOrName) {
    hash = (hash * 31 + char.charCodeAt(0)) | 0;
  }
  const tone = CATEGORY_BADGE_TONES[Math.abs(hash) % CATEGORY_BADGE_TONES.length];
  return statusBadgeClass(tone, STATUS_BADGE_PILL);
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
  const tooltipLabel = sorted
    .map((role) => ROLE_LABEL[role as AuthenticatedRole] ?? role)
    .join(", ");
  return (
    <TableCellBadgeRow tooltipLabel={tooltipLabel}>
      {sorted.map((role) => {
        const key = role as AuthenticatedRole;
        const tone = ROLE_BADGE_TONE[key];
        const className = tone
          ? statusBadgeClass(tone)
          : "bcl-status-badge bcl-status-badge--muted";
        return (
          <span key={role} className={`shrink-0 ${className}`}>
            {ROLE_LABEL[key] ?? role}
          </span>
        );
      })}
    </TableCellBadgeRow>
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
    <span className={categoryBadgeClass(key)}>
      {name}
    </span>
  );
}

const ASSOCIATION_STATUS_TONE: Record<string, StatusBadgeTone> = {
  active: "emerald",
  inactive: "neutral",
};

export function AssociationStatusBadge({ value }: { value: unknown }) {
  const key = String(value ?? "");
  const tone = ASSOCIATION_STATUS_TONE[key];
  if (!tone) return <span className="text-[var(--muted)]">—</span>;
  const label = key === "active" ? "Ativo" : "Inativo";
  return (
    <span className={statusBadgeClass(tone, STATUS_BADGE_PILL)}>
      {label}
    </span>
  );
}

function draftUserPending(row: Record<string, unknown>): boolean {
  if (row.isUser === true || row.hasUser === true) return false;
  return row.registrationDraftCreateUser === true;
}

export function UserAccountBadge({
  isUser,
  row,
}: {
  isUser: unknown;
  row?: Record<string, unknown>;
}) {
  const hasAccount = isUser === true;
  if (!hasAccount && row && draftUserPending(row)) {
    return (
      <span className={statusBadgeClass("violet", STATUS_BADGE_PILL)}>
        Rascunho
      </span>
    );
  }
  return (
    <span
      className={statusBadgeClass(
        hasAccount ? "emerald" : "red",
        STATUS_BADGE_PILL,
      )}
    >
      {hasAccount ? "Sim" : "Não"}
    </span>
  );
}

export function EnrollmentSituationBadge({ value }: { value: unknown }) {
  const key = String(value ?? "");
  if (!key) {
    return <span className="text-[var(--muted)]">—</span>;
  }
  return (
    <span className={enrollmentSituationClass(key)}>
      {enrollmentSituationLabel(key)}
    </span>
  );
}

export function RegistrationDraftSituationBadge({
  pending,
}: {
  pending: unknown;
}) {
  if (pending !== true) {
    return <span className="text-[var(--muted)]">—</span>;
  }
  return (
    <span
      className={statusBadgeClass("violet", STATUS_BADGE_PILL)}
      title="Cadastro do assistente ainda não finalizado — use Continuar cadastro"
    >
      Rascunho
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
      className={statusBadgeClass(enabled ? "emerald" : "amber", STATUS_BADGE_PILL)}
    >
      {enabled ? "Habilitado" : "Desabilitado"}
    </span>
  );
}
