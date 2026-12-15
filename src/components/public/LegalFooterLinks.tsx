import Link from "next/link";

import { LEGAL_FOOTER_NAV } from "@/core/navigation/menus";

type LegalFooterLinksProps = {
  className?: string;
  linkClassName?: string;
};

export function LegalFooterLinks({
  className = "grid grid-cols-2 gap-x-6 gap-y-1 sm:flex sm:flex-wrap",
  linkClassName = "inline-flex min-h-11 items-center text-[var(--muted)] no-underline hover:text-[var(--foreground)]",
}: LegalFooterLinksProps) {
  return (
    <nav className={className} aria-label="Documentos legais">
      {LEGAL_FOOTER_NAV.map((item) => (
        <Link key={item.href} href={item.href} className={linkClassName}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}