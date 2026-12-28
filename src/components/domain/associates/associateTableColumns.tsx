import { createColumnHelper } from "@tanstack/react-table";

import { AdministrativeCompletionBadge } from "@/components/domain/AdministrativeCompletionBadge";
import { formatCell } from "@/components/domain/formatCell";
import { tableFeatures } from "@/components/tables/core/table-features";
import type { TableColumnDef } from "@/components/tables/core/table-features";
import type { CrudOption } from "@/domains/crudConfig";
import { ROLE_LABEL, type Role } from "@/core/auth/roles";
import { getValue } from "@/domains/crudConfig";
import { normalizeFilterSelectCellTokens } from "@/components/tables/filters/tableColumnSelectFilterValues";
import { formatPersonAddress } from "@/domains/people/structuredAddress";
import { fullNameFormValueFromItem } from "@/domains/people/personName";
import {
  evaluateAssociateAdministrativeCompletion,
  type AdministrativeCompletionStatus,
} from "@/domains/users/administrativeCompletion";

import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";

import { AssociateTablePersonCell } from "./AssociateTablePersonCell";
import {
  AssociateCategoryBadge,
  AssociationStatusBadge,
  RoleBadges,
  EnrollmentSituationBadge,
  RegistrationDraftSituationBadge,
  UserAccountBadge,
  UserActiveBadge,
} from "./AssociateTableBadges";
import {
  ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS,
  associateIsMinorWithoutGuardian,
} from "@/domains/associates/guardianPending";
import {
  enrollmentSituationLabel,
  parseEnrollmentSituation,
} from "@/domains/enrollments/enrollmentSituation";
import { formatPresenceAccessLabel } from "@/domains/users/presence";

type AssociateRow = Record<string, unknown>;

function MinorGuardianPendingText({
  row,
  children,
}: {
  row: AssociateRow;
  children: string;
}) {
  if (!associateIsMinorWithoutGuardian(row)) {
    return <>{children}</>;
  }
  return (
    <span className={ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS}>{children}</span>
  );
}

const helper = createColumnHelper<typeof tableFeatures, AssociateRow>();

/** Visibilidade inicial quando não há preferências no localStorage. */
export const ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY: Record<string, boolean> =
  {
    enrollmentNumber: true,
    fullName: true,
    enrollmentSituation: true,
    birthDate: true,
    isUser: true,
    registrationDraftPending: true,
    username: true,
    email: true,
    phone: true,
    address: false,
    roles: true,
    category: true,
    administrativeCompletion: true,
    registeredAt: false,
    lastSeenAt: true,
    status: false,
    userActive: false,
    createdBy: true,
  };

function categoryFromRow(row: AssociateRow): { name: string; slug?: string } {
  const category = row.category;
  if (category && typeof category === "object") {
    const record = category as Record<string, unknown>;
    return {
      name: String(record.name ?? ""),
      slug: record.slug != null ? String(record.slug) : undefined,
    };
  }
  return { name: String(row.categoryName ?? ""), slug: undefined };
}

function associateHasUserAccount(row: AssociateRow): boolean {
  return row.isUser === true || row.hasUser === true;
}

function completionStatusForRow(row: AssociateRow): AdministrativeCompletionStatus {
  return evaluateAssociateAdministrativeCompletion(row);
}

const COMPLETION_EXPORT_LABEL: Record<AdministrativeCompletionStatus, string> =
  {
    complete: "Completo",
    incomplete: "Cadastro incompleto",
    unverified: "Não foi possível verificar",
  };

export function createAssociateTableColumns(
  formatRow: (
    row: AssociateRow,
    path: string,
    format?: string,
  ) => string,
  roleChoices: CrudOption[] | null,
): TableColumnDef<AssociateRow>[] {
  const formatExport = (
    row: AssociateRow,
    path: string,
    format?: string,
  ): string => {
    if (path === "fullName") {
      return fullNameFormValueFromItem(row) || "—";
    }
    if (path === "address") {
      const line = formatPersonAddress(row);
      return line || "—";
    }
    if (path === "category") {
      return categoryFromRow(row).name || "—";
    }
    if (path === "roles") {
      return formatCell(
        row,
        { path: "roles", label: "Perfis", format: "roles" },
        roleChoices,
        null,
      );
    }
    if (path === "status") {
      return formatRow(row, path, "status");
    }
    if (path === "userActive") {
      if (row.userActive === true) return "Habilitado";
      if (row.userActive === false && row.isUser === true) return "Desabilitado";
      return "—";
    }
    if (path === "isUser") {
      if (associateHasUserAccount(row)) return "Sim";
      if (row.registrationDraftCreateUser === true) return "Rascunho";
      return "Não";
    }
    if (path === "registrationDraftPending") {
      return row.registrationDraftPending === true
        ? "Rascunho"
        : "—";
    }
    if (path === "enrollmentSituation") {
      return enrollmentSituationLabel(row.enrollmentSituation);
    }
    if (path === "administrativeCompletion") {
      return COMPLETION_EXPORT_LABEL[completionStatusForRow(row)];
    }
    return formatRow(row, path, format);
  };

  return [
    helper.accessor((row) => String(row.enrollmentNumber ?? ""), {
      id: "enrollmentNumber",
      header: "Inscrição",
      filterFn: "textColumn",
      meta: {
        filterVariant: "text",
        exportValue: (row) => formatExport(row, "enrollmentNumber"),
      },
      cell: ({ row }) => (
        <MinorGuardianPendingText row={row.original}>
          {formatExport(row.original, "enrollmentNumber")}
        </MinorGuardianPendingText>
      ),
    }),
    helper.accessor((row) => fullNameFormValueFromItem(row), {
      id: "fullName",
      header: "Nome",
      filterFn: "textColumn",
      meta: {
        filterVariant: "text",
        exportValue: (row) => formatExport(row, "fullName"),
      },
      cell: ({ row }) => <AssociateTablePersonCell row={row.original} />,
    }),
    helper.accessor(
      (row) => parseEnrollmentSituation(row.enrollmentSituation) || "absent",
      {
        id: "enrollmentSituation",
        header: "Matrícula",
        filterFn: "includesAnyString",
        meta: {
          filterVariant: "select",
          exportValue: (row) => formatExport(row, "enrollmentSituation"),
        },
        cell: ({ row }) => (
          <EnrollmentSituationBadge
            value={row.original.enrollmentSituation ?? "absent"}
          />
        ),
      },
    ),
    helper.accessor((row) => {
      const value = row.birthDate;
      if (!value) return undefined;
      const date = new Date(String(value));
      return Number.isNaN(date.getTime()) ? undefined : date.getTime();
    }, {
      id: "birthDate",
      header: "Data de nascimento",
      meta: {
        filterVariant: "date",
        exportValue: (row) => formatExport(row, "birthDate", "date"),
      },
      cell: ({ row }) => (
        <MinorGuardianPendingText row={row.original}>
          {formatExport(row.original, "birthDate", "date")}
        </MinorGuardianPendingText>
      ),
    }),
    helper.accessor((row) => (associateHasUserAccount(row) ? "sim" : "nao"), {
      id: "isUser",
      header: "Usuário",
      filterFn: "includesAnyString",
      meta: {
        filterVariant: "select",
        exportValue: (row) => formatExport(row, "isUser"),
      },
      cell: ({ row }) => (
        <UserAccountBadge
          isUser={associateHasUserAccount(row.original)}
          row={row.original}
        />
      ),
    }),
    helper.accessor(
      (row) => (row.registrationDraftPending === true ? "rascunho" : ""),
      {
        id: "registrationDraftPending",
        header: "Cadastro",
        filterFn: "includesAnyString",
        meta: {
          filterVariant: "select",
          exportValue: (row) => formatExport(row, "registrationDraftPending"),
        },
        cell: ({ row }) => (
          <RegistrationDraftSituationBadge
            pending={row.original.registrationDraftPending}
          />
        ),
      },
    ),
    helper.accessor((row) => String(row.username ?? ""), {
      id: "username",
      header: "Nome de usuário",
      filterFn: "textColumn",
      meta: {
        filterVariant: "text",
        exportValue: (row) => formatExport(row, "username"),
      },
      cell: ({ row }) => {
        const value = row.original.username;
        return value ? String(value) : <span className="text-[var(--muted)]">—</span>;
      },
    }),
    helper.accessor((row) => String(row.email ?? ""), {
      id: "email",
      header: "E-mail",
      filterFn: "textColumn",
      meta: {
        filterVariant: "text",
        exportValue: (row) => formatExport(row, "email"),
      },
      cell: ({ row }) => formatExport(row.original, "email"),
    }),
    helper.accessor((row) => String(row.phone ?? ""), {
      id: "phone",
      header: "Telefone",
      filterFn: "textColumn",
      meta: {
        filterVariant: "text",
        exportValue: (row) => formatExport(row, "phone", "phone"),
      },
      cell: ({ row }) => formatExport(row.original, "phone", "phone"),
    }),
    helper.accessor((row) => formatPersonAddress(row), {
      id: "address",
      header: "Endereço",
      enableSorting: false,
      filterFn: "textColumn",
      meta: {
        filterVariant: "text",
        defaultCellTextLayout: "wrap",
        exportValue: (row) => formatExport(row, "address"),
      },
      cell: ({ row }) => {
        const line = formatPersonAddress(row.original);
        return line ? (
          <span className="block min-w-0 text-sm">{line}</span>
        ) : (
          <span className="text-[var(--muted)]">—</span>
        );
      },
    }),
    helper.accessor((row) => (Array.isArray(row.roles) ? [...row.roles] : []), {
      id: "roles",
      header: "Perfis",
      filterFn: "includesAnyStringInCell",
      sortingFn: (rowA, rowB, columnId) => {
        const join = (row: typeof rowA) =>
          normalizeFilterSelectCellTokens(row.getValue(columnId))
            .sort((a, b) => a.localeCompare(b, "pt-BR"))
            .join(",");
        return join(rowA).localeCompare(join(rowB), "pt-BR");
      },
      meta: {
        filterVariant: "select",
        filterSelectFacet: "arrayElements",
        filterSelectOptionLabel: (role) => ROLE_LABEL[role as Role] ?? role,
        exportValue: (row) => formatExport(row, "roles"),
      },
      cell: ({ row }) => <RoleBadges roles={row.original.roles} />,
    }),
    helper.accessor((row) => categoryFromRow(row).name, {
      id: "category",
      header: "Categoria de associado",
      filterFn: "includesAnyString",
      meta: {
        filterVariant: "select",
        exportValue: (row) => formatExport(row, "category"),
      },
      cell: ({ row }) => {
        const { name, slug } = categoryFromRow(row.original);
        return <AssociateCategoryBadge name={name} slug={slug} />;
      },
    }),
    helper.display({
      id: "administrativeCompletion",
      header: "Complemento",
      enableSorting: false,
      enableGrouping: false,
      meta: {
        filterVariant: "select",
        exportValue: (row) => formatExport(row, "administrativeCompletion"),
      },
      cell: ({ row }) => (
        <AdministrativeCompletionBadge
          status={completionStatusForRow(row.original)}
        />
      ),
    }),
    helper.accessor((row) => {
      const value = row.registeredAt;
      if (!value) return undefined;
      const date = new Date(String(value));
      return Number.isNaN(date.getTime()) ? undefined : date.getTime();
    }, {
      id: "registeredAt",
      header: "Data de cadastro",
      meta: {
        filterVariant: "date",
        exportValue: (row) => formatExport(row, "registeredAt", "date"),
      },
      cell: ({ row }) => formatExport(row.original, "registeredAt", "date"),
    }),
    helper.accessor((row) => {
      const value = row.lastSeenAt ?? row.lastLoginAt;
      if (!value) return undefined;
      const date = new Date(String(value));
      return Number.isNaN(date.getTime()) ? undefined : date.getTime();
    }, {
      id: "lastSeenAt",
      header: "Último acesso",
      meta: {
        filterVariant: "datetime",
        exportValue: (row) =>
          formatPresenceAccessLabel(
            (row.lastSeenAt ?? row.lastLoginAt) as string | null | undefined,
          ),
      },
      cell: ({ row }) => (
        <PersonPresenceLabel
          displayName=""
          mode="access"
          lastSeenAt={
            (row.original.lastSeenAt ?? row.original.lastLoginAt) as
              | string
              | null
              | undefined
          }
        />
      ),
    }),
    helper.accessor((row) => String(row.status ?? ""), {
      id: "status",
      header: "Status da associação",
      filterFn: "includesAnyString",
      meta: {
        filterVariant: "select",
        exportValue: (row) => formatExport(row, "status", "status"),
      },
      cell: ({ row }) => <AssociationStatusBadge value={row.original.status} />,
    }),
    helper.accessor((row) => {
      if (row.isUser !== true) return "";
      return row.userActive === true ? "enabled" : "disabled";
    }, {
      id: "userActive",
      header: "Status do usuário",
      filterFn: "includesAnyString",
      meta: {
        filterVariant: "select",
        exportValue: (row) => formatExport(row, "userActive"),
      },
      cell: ({ row }) => {
        if (row.original.isUser !== true) {
          return <span className="text-[var(--muted)]">—</span>;
        }
        return <UserActiveBadge active={row.original.userActive} />;
      },
    }),
    helper.accessor((row) => {
      const value = getValue(row, "createdBy");
      return value == null || value === "" ? "system" : String(value);
    }, {
      id: "createdBy",
      header: "Criado por",
      filterFn: "textColumn",
      meta: {
        filterVariant: "text",
        exportValue: (row) => formatExport(row, "createdBy"),
      },
      cell: ({ row }) => formatExport(row.original, "createdBy"),
    }),
  ] as TableColumnDef<AssociateRow>[];
}