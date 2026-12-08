/** Prazo de ciência já encerrado (após o instante configurado na API). */
export function documentAwarenessDeadlinePassed(
  deadline?: string | null,
): boolean {
  if (!deadline?.trim()) return false;
  const end = Date.parse(deadline);
  return Number.isFinite(end) && Date.now() > end;
}