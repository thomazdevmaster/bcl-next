"use client";

import { useMemo } from "react";

import { TableCheckbox } from "@/components/tables/toolbar/TableCheckbox";
import {
  buildPermissionMatrixSections,
  hasPermission,
  togglePermission,
  type PermissionMatrixSection,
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
  const sections = useMemo(
    () => buildPermissionMatrixSections(catalog),
    [catalog],
  );
  const readOnly = locked || disabled;

  if (sections.length === 0) {
    return (
      <p className="text-sm text-[var(--muted)]">
        Catálogo de permissões indisponível.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <PermissionSection
          key={section.id}
          section={section}
          permissions={permissions}
          readOnly={readOnly}
          onToggle={(resource, action) => {
            if (readOnly) return;
            onChange(togglePermission(permissions, resource, action));
          }}
        />
      ))}
    </div>
  );
}

function PermissionSection({
  section,
  permissions,
  readOnly,
  onToggle,
}: {
  section: PermissionMatrixSection;
  permissions: string[];
  readOnly: boolean;
  onToggle: (resource: string, action: string) => void;
}) {
  return (
    <section className="space-y-3" aria-labelledby={`role-matrix-${section.id}`}>
      <div>
        <h3
          id={`role-matrix-${section.id}`}
          className="text-lg font-semibold tracking-tight"
        >
          {section.label}
        </h3>
        <p className="mt-1 text-sm text-[var(--muted)]">{section.description}</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--accent)]/40">
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-[9rem] bg-[var(--card)] px-3 py-3 text-left font-semibold"
              >
                Recurso
              </th>
              {section.columns.map((column) => (
                <th
                  key={column.action}
                  scope="col"
                  className="min-w-[5.5rem] px-2 py-3 text-center font-semibold"
                >
                  <span className="inline-block max-w-[6.5rem] whitespace-normal leading-tight">
                    {column.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr
                key={`${section.id}-${row.resource}`}
                className="border-b border-[var(--border)] last:border-b-0"
              >
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-[var(--card)] px-3 py-2 text-left align-middle font-medium"
                >
                  <span className="block">{row.label}</span>
                  {row.hint ? (
                    <span className="mt-0.5 block text-xs font-normal text-[var(--muted)]">
                      {row.hint}
                    </span>
                  ) : null}
                </th>
                {section.columns.map((column) => {
                  const allowed = row.actions.has(column.action);
                  if (!allowed) {
                    return (
                      <td
                        key={`${row.resource}-${column.action}`}
                        className="px-2 py-2 text-center text-[var(--muted)]"
                        aria-hidden="true"
                      >
                        —
                      </td>
                    );
                  }
                  const checked = hasPermission(
                    permissions,
                    row.resource,
                    column.action,
                  );
                  const label = `${row.label}: ${column.label}`;
                  return (
                    <td
                      key={`${row.resource}-${column.action}`}
                      className="px-2 py-1 text-center align-middle"
                    >
                      <div className="flex justify-center">
                        <TableCheckbox
                          checked={checked}
                          disabled={readOnly}
                          aria-label={label}
                          onChange={() => onToggle(row.resource, column.action)}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
