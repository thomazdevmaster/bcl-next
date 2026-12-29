"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

import { useTheme } from "@/contexts/ThemeContext";
import {
  TF_DEV_FOOTER_LOGO_LAYOUT,
  TF_DEV_LOGO,
  TF_DEV_LOGO_ALT,
  TF_DEV_LOGO_NATURAL_SIZE,
} from "@/core/institution/tfDevBrand";

type TfDevBrandMarkSize = "footer" | "feature";

type SizeConfig = {
  width: number;
  height: number;
  sizes: string;
  className: string;
  style?: CSSProperties;
};

const SIZE_CONFIG: Record<TfDevBrandMarkSize, SizeConfig> = {
  footer: {
    width: TF_DEV_FOOTER_LOGO_LAYOUT.widthPx,
    height: TF_DEV_FOOTER_LOGO_LAYOUT.heightPx,
    sizes: TF_DEV_FOOTER_LOGO_LAYOUT.sizes,
    className: "block h-auto max-h-none max-w-none",
    style: {
      width: TF_DEV_FOOTER_LOGO_LAYOUT.widthCss,
      height: "auto",
    },
  },
  feature: {
    width: 480,
    height: displayHeightForWidth(480),
    sizes: "(max-width: 640px) 92vw, (max-width: 1024px) 22rem, 28rem",
    className:
      "w-full max-h-[8.5rem] rounded-lg object-contain object-left sm:max-h-[11rem] lg:max-h-[12rem]",
    style: { width: "100%", height: "auto" },
  },
};

function displayHeightForWidth(width: number): number {
  return Math.round(
    (width * TF_DEV_LOGO_NATURAL_SIZE.height) / TF_DEV_LOGO_NATURAL_SIZE.width,
  );
}

type TfDevBrandMarkProps = {
  className?: string;
  size?: TfDevBrandMarkSize;
};

export function TfDevBrandMark({
  className,
  size = "footer",
}: TfDevBrandMarkProps) {
  const { theme } = useTheme();
  const src = TF_DEV_LOGO[theme];
  const config = SIZE_CONFIG[size];
  const mergedClassName = className
    ? `${config.className} ${className}`
    : config.className;

  return (
    <Image
      src={src}
      alt={TF_DEV_LOGO_ALT}
      width={config.width}
      height={config.height}
      className={mergedClassName}
      style={config.style}
      sizes={config.sizes}
    />
  );
}