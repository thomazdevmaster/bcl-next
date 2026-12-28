import { UserAvatar } from "@/components/auth/UserAvatar";
import {
  ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS,
  associateIsMinorWithoutGuardian,
} from "@/domains/associates/guardianPending";
import { fullNameFormValueFromItem } from "@/domains/people/personName";

type AssociateRow = Record<string, unknown>;

function associatePhotoUrl(row: AssociateRow): string | null {
  const url = String(row.photoUrl ?? "").trim();
  return url || null;
}

function associateDisplayName(row: AssociateRow): string {
  return fullNameFormValueFromItem(row) || "—";
}

/** Avatar + nome na listagem de associados (tabela e cartão mobile). */
export function AssociateTablePersonCell({ row }: { row: AssociateRow }) {
  const name = associateDisplayName(row);
  const minorPending = associateIsMinorWithoutGuardian(row);

  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <UserAvatar
        url={associatePhotoUrl(row)}
        name={name === "—" ? null : name}
        className="h-9 w-9 shrink-0 text-[36px] leading-none"
      />
      {minorPending ? (
        <span
          className={`min-w-0 truncate ${ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS}`}
        >
          {name}
        </span>
      ) : (
        <span className="min-w-0 truncate">{name}</span>
      )}
    </span>
  );
}
