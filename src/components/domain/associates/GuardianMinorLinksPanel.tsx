"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { IconSelect, type IconSelectOption } from "@/components/shared/IconSelect";
import {
  GUARDIAN_RELATIONSHIP_LABEL,
  isPersonUnderage,
  personFullName,
  type GuardianRelationship,
  type Person,
} from "@/domains/people/types";
import {
  linkGuardian,
  listGuardianLinks,
  unlinkGuardian,
  type GuardianLinkRow,
} from "@/domains/associates/guardianLinksApi";
import { notifyGuardianPendingChanged } from "@/domains/associates/guardianPending";
import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";
type Props = {
  canUpdate: boolean;
  isAdmin: boolean;
  onChanged?: () => void;
};

const EMPTY = "";

export function GuardianMinorLinksPanel({
  canUpdate,
  isAdmin,
  onChanged,
}: Props) {
  const [rows, setRows] = useState<GuardianLinkRow[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [minorId, setMinorId] = useState(EMPTY);
  const [guardianId, setGuardianId] = useState(EMPTY);
  const [relationship, setRelationship] = useState<GuardianRelationship | "">(
    "",
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [linkRows, peopleRows] = await Promise.all([
        listGuardianLinks(),
        apiFetch<Person[]>("/people"),
      ]);
      setRows(linkRows);
      setPeople(peopleRows);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar os vínculos."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const minorsWithoutLink = useMemo(() => {
    return people.filter(
      (person) =>
        person.birthDate &&
        isPersonUnderage(person.birthDate) &&
        (person.guardianId == null ||
          String(person.guardianId).trim() === ""),
    );
  }, [people]);

  const adults = useMemo(
    () =>
      people.filter(
        (person) =>
          person.birthDate && !isPersonUnderage(person.birthDate),
      ),
    [people],
  );

  const minorOptions: IconSelectOption[] = useMemo(
    () => [
      { value: EMPTY, label: "Selecione…", icon: "person" },
      ...minorsWithoutLink.map((person) => ({
        value: String(person.id),
        label: personFullName(person),
        icon: "escalator_warning",
      })),
    ],
    [minorsWithoutLink],
  );

  const adultOptions: IconSelectOption[] = useMemo(
    () => [
      { value: EMPTY, label: "Selecione…", icon: "person" },
      ...adults.map((person) => ({
        value: String(person.id),
        label: personFullName(person),
        icon: "supervisor_account",
      })),
    ],
    [adults],
  );

  const relationshipOptions: IconSelectOption[] = useMemo(
    () => [
      { value: EMPTY, label: "Selecione…", icon: "family_restroom" },
      ...Object.entries(GUARDIAN_RELATIONSHIP_LABEL).map(([value, label]) => ({
        value,
        label,
        icon: "family_restroom",
      })),
    ],
    [],
  );

  const onLink = async () => {
    if (!minorId || !guardianId || !relationship) {
      setError("Selecione o menor, o responsável e o parentesco.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await linkGuardian(Number(minorId), {
        guardianId: Number(guardianId),
        guardianRelationship: relationship,
      });
      setMinorId(EMPTY);
      setGuardianId(EMPTY);
      setRelationship("");
      await load();
      notifyGuardianPendingChanged();
      onChanged?.();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível vincular."));
    } finally {
      setBusy(false);
    }
  };

  const onUnlink = async (minorPersonId: number) => {
    setBusy(true);
    setError(null);
    try {
      await unlinkGuardian(minorPersonId);
      await load();
      notifyGuardianPendingChanged();
      onChanged?.();
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível remover o vínculo."));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <p className="text-sm text-[var(--muted)]" role="status">
        Carregando vínculos…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
        <table className="min-w-[640px] w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] bg-[var(--muted)]/10 text-xs uppercase tracking-wide text-[var(--muted)]">
            <tr>
              <th className="px-3 py-3 font-semibold">Menor</th>
              <th className="px-3 py-3 font-semibold">Telefone menor</th>
              <th className="px-3 py-3 font-semibold">Responsável</th>
              <th className="px-3 py-3 font-semibold">Telefone resp.</th>
              <th className="px-3 py-3 font-semibold">Parentesco</th>
              <th className="px-3 py-3 font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-[var(--muted)]"
                >
                  Nenhum vínculo cadastrado ainda.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.minorPersonId}
                  className="border-b border-[var(--border)] last:border-0"
                >
                  <td className="px-3 py-3 font-medium">{row.minorName}</td>
                  <td className="px-3 py-3">{row.minorPhone || "—"}</td>
                  <td className="px-3 py-3">{row.guardianName ?? "—"}</td>
                  <td className="px-3 py-3">{row.guardianPhone ?? "—"}</td>
                  <td className="px-3 py-3">
                    {row.guardianRelationship
                      ? GUARDIAN_RELATIONSHIP_LABEL[row.guardianRelationship]
                      : "—"}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/gestao/associados?conta=${row.minorPersonId}&modo=ver`}
                        className="btn-outline-primary min-h-10 px-3 text-xs"
                      >
                        Ver
                      </Link>
                      {canUpdate ? (
                        <Link
                          href={`/gestao/associados?conta=${row.minorPersonId}&modo=editar`}
                          className="btn-outline-primary min-h-10 px-3 text-xs"
                        >
                          Editar
                        </Link>
                      ) : null}
                      {isAdmin ? (
                        <button
                          type="button"
                          className="btn-outline-danger min-h-10 px-3 text-xs"
                          disabled={busy}
                          onClick={() => void onUnlink(row.minorPersonId)}
                        >
                          Excluir vínculo
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {canUpdate ? (
        <section
          className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)]"
          aria-labelledby="guardian-link-form-title"
        >
          <h2
            id="guardian-link-form-title"
            className="text-lg font-semibold tracking-tight"
          >
            Vincular menor e responsável
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Menores sem responsável permanecem com papel{" "}
            <strong className="font-semibold text-[var(--foreground)]">
              amigos
            </strong>{" "}
            até o vínculo. A matrícula continua exigindo responsável.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm sm:col-span-2">
              <span className="font-medium">Menor</span>
              <IconSelect
                value={minorId}
                options={minorOptions}
                onChange={setMinorId}
                ariaLabel="Menor de idade"
              />
            </label>
            <label className="grid gap-1 text-sm sm:col-span-2">
              <span className="font-medium">Responsável (maior de idade)</span>
              <IconSelect
                value={guardianId}
                options={adultOptions}
                onChange={setGuardianId}
                ariaLabel="Responsável"
              />
            </label>
            <label className="grid gap-1 text-sm sm:col-span-2">
              <span className="font-medium">Parentesco</span>
              <IconSelect
                value={relationship}
                options={relationshipOptions}
                onChange={(value) =>
                  setRelationship(value as GuardianRelationship | "")
                }
                ariaLabel="Parentesco"
              />
            </label>
          </div>
          <button
            type="button"
            className="btn-primary mt-4 min-h-11 px-4"
            disabled={busy}
            onClick={() => void onLink()}
          >
            {busy ? "Salvando…" : "Vincular"}
          </button>
        </section>
      ) : null}
    </div>
  );
}