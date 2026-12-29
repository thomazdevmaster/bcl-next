import { PortalBrandingImage } from "@/components/shared/PortalBrandingImage";
import { usePortalBranding } from "@/contexts/PortalBrandingContext";

type Props = {
  /** Lado externo do círculo (px). */
  size?: number;
  className?: string;
  priority?: boolean;
  /** Anel mais visível no menu e na barra superior (tema claro). */
  emphasis?: boolean;
  /** Brasão publicado pela home; omitido usa o contexto do portal. */
  src?: string;
};

/**
 * Brasão dourado sobre fundo preto no PNG — o disco escuro garante contraste no tema claro.
 */
export function BrandLogo({
  size = 40,
  className = "",
  priority = false,
  emphasis = false,
  src: srcProp,
}: Props) {
  const { logoUrl, cacheRevision } = usePortalBranding();
  const src = srcProp ?? logoUrl;
  const padding = Math.max(4, Math.round(size * 0.12));
  const imageSize = size - padding * 2;
  const ringClass = emphasis
    ? "ring-2 ring-[var(--brand-logo-ring)]"
    : "ring-1 ring-[var(--border)]";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--color-ink)] shadow-[var(--shadow-soft)] ${ringClass} ${className}`}
      style={{ width: size, height: size, padding }}
      aria-hidden
    >
      <PortalBrandingImage
        src={src}
        cacheRevision={cacheRevision}
        alt=""
        width={imageSize}
        height={imageSize}
        className="h-full w-full object-contain"
        priority={priority}
      />
    </span>
  );
}