export function readTableCellOverflowLabel(element: HTMLElement): string | undefined {
  const raw =
    typeof element.innerText === "string"
      ? element.innerText
      : element.textContent ?? "";
  const text = raw
    .replace(/\s*\n\s*/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/, ,/g, ",")
    .trim();
  return text ? text : undefined;
}

export function isTableCellContentTruncated(element: HTMLElement): boolean {
  return (
    element.scrollWidth > element.clientWidth + 1 ||
    element.scrollHeight > element.clientHeight + 1
  );
}