import type { PostHeading } from '@/domains/blog/reading';

const MIN_HEADINGS = 3;

export function PostTableOfContents({ headings }: { headings: PostHeading[] }) {
  if (headings.length < MIN_HEADINGS) return null;
  return (
    <nav aria-label="Nesta publicação" className="mx-auto mt-10 w-full max-w-[68ch]">
      <details open className="group rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-5 py-3 font-semibold [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <span className="material-icons text-xl text-[var(--color-brand-strong)]" aria-hidden>
              toc
            </span>
            Nesta publicação
          </span>
          <span className="material-icons transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden>
            expand_more
          </span>
        </summary>
        <ol className="border-t border-[var(--border)] px-5 py-3">
          {headings.map((heading) => (
            <li key={heading.id} className={heading.level === 3 ? 'pl-4' : ''}>
              <a
                href={`#${heading.id}`}
                className="flex min-h-11 items-center text-sm text-[var(--muted)] no-underline hover:text-[var(--color-brand-strong)] hover:no-underline"
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  );
}
