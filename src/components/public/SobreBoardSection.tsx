import {
  buildBoardSobreDisplay,
  type PublicBoardMember,
} from "@/domains/board/publicDisplay";

const serif = "font-[family-name:var(--font-playfair),var(--font-serif)]";

function displayName(name: string | null): string {
  return name?.trim() ? name : "A informar";
}

interface SobreBoardSectionProps {
  members: PublicBoardMember[];
}

export function SobreBoardSection({ members }: SobreBoardSectionProps) {
  const { offices, fiscalCouncil } = buildBoardSobreDisplay(members);
  const hasAnyNamedMember =
    offices.some((row) => row.personName) || fiscalCouncil.length > 0;

  return (
    <section
      className="border-y border-[var(--border)] bg-[var(--card)]"
      aria-labelledby="diretoria"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-[var(--color-brand-strong)]">
              Gestão da associação
            </p>
            <h2
              id="diretoria"
              className={`${serif} mt-3 text-3xl leading-tight text-[var(--foreground)] sm:text-4xl`}
            >
              Diretoria
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[var(--muted)]">
              A diretoria da Banda Carmelitana Luminarense conduz a gestão
              administrativa da corporação — tesouraria, secretaria, áreas social
              e patrimonial e o conselho fiscal.
            </p>
            {!hasAnyNamedMember ? (
              <p
                className="mt-4 text-sm leading-relaxed text-[var(--muted)]"
                role="status"
              >
                Os nomes ainda não foram publicados. Em breve esta seção será
                atualizada com a composição vigente.
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <dl className="flex flex-col gap-4">
              {offices.map((office) => (
                <div
                  key={office.label}
                  className="flex flex-col gap-1 border-b border-[var(--border)] pb-4 last:border-b-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <dt className="text-sm font-semibold text-[var(--foreground)] sm:min-w-[11.5rem] sm:shrink-0">
                    {office.label}:
                  </dt>
                  <dd className={`${serif} text-base text-[var(--foreground)]`}>
                    {displayName(office.personName)}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <h3
                className={`${serif} text-xl text-[var(--foreground)] sm:text-2xl`}
              >
                Conselho Fiscal
              </h3>
              {fiscalCouncil.length > 0 ? (
                <ul className="mt-4 flex flex-col gap-2">
                  {fiscalCouncil.map((name) => (
                    <li
                      key={name}
                      className={`${serif} text-base text-[var(--foreground)]`}
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-[var(--muted)]">A informar</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}