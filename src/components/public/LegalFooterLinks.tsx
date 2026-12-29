import Link from "next/link";

import { LEGAL_FOOTER_NAV } from "@/core/navigation/menus";

const NAV_LAYOUT_CLASS =
  "grid grid-cols-2 gap-x-4 gap-y-2 sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2";

type LegalFooterLinksProps = {
  className?: string;
  linkClassName?: string;
};

export function LegalFooterLinks({
  className,
  linkClassName = "inline-flex min-h-11 items-center text-[var(--muted)] no-underline hover:text-[var(--foreground)]",
}: LegalFooterLinksProps) {
  const navClassName = className
    ? `${NAV_LAYOUT_CLASS} ${className}`
    : NAV_LAYOUT_CLASS;

  return (
    <nav className={navClassName} aria-label="Documentos legais">
      {LEGAL_FOOTER_NAV.map((item) => (
        <Link key={item.href} href={item.href} className={linkClassName}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}