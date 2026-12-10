const TITLE_PATTERN = /^Pergunta\s+(\d+)$/i;

/** Título interno padrão ao criar pergunta em um evento (`Pergunta 1`, `Pergunta 2`, …). */
export function nextPollQuestionTitle(
  existing: ReadonlyArray<{ title?: string | null }>,
): string {
  const used = new Set<number>();
  for (const row of existing) {
    const match = TITLE_PATTERN.exec(row.title?.trim() ?? "");
    if (!match) continue;
    const n = Number(match[1]);
    if (Number.isFinite(n) && n > 0) {
      used.add(n);
    }
  }
  let n = existing.length + 1;
  while (used.has(n)) {
    n += 1;
  }
  return `Pergunta ${n}`;
}