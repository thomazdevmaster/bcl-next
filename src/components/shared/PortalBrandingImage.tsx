"use client";

import Image, { type ImageProps } from "next/image";
import { useMemo } from "react";

import {
  portalImageShouldUnoptimize,
  portalImageSrc,
} from "@/lib/portalImageSrc";

type PortalBrandingImageProps = Omit<ImageProps, "src"> & {
  src: string;
  /** Revisão publicada (`branding.publishedRevision`) para invalidar cache de imagem. */
  cacheRevision?: number;
};

export function PortalBrandingImage({
  src,
  cacheRevision = 0,
  unoptimized,
  ...rest
}: PortalBrandingImageProps) {
  const resolved = useMemo(
    () => portalImageSrc(src, cacheRevision),
    [src, cacheRevision],
  );
  const shouldUnoptimize =
    unoptimized ?? portalImageShouldUnoptimize(resolved);

  return (
    <Image
      {...rest}
      key={resolved}
      src={resolved}
      unoptimized={shouldUnoptimize}
    />
  );
}