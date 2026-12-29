"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  DEFAULT_PORTAL_COVER_PATH,
  DEFAULT_PORTAL_LOGO_PATH,
  portalBrandingRevision,
  resolvePortalCoverUrlPublic,
  resolvePortalLogoUrlPublic,
  type PortalBrandingConfig,
  defaultPortalBranding,
} from "@/domains/homepage/branding";
import {
  type HomepageDocument,
  defaultHomepage,
  parseHomepagePayload,
} from "@/domains/homepage/types";
import { STATIC_PWA_ICONS } from "@/lib/portalBranding";
import { apiFetch } from "@/lib/api";

type PortalBrandingValue = {
  logoUrl: string;
  coverUrl: string;
  cacheRevision: number;
  notificationIcon: string;
  /** Home da API já carregada (servidor ou cliente). */
  homepage: HomepageDocument;
  hydrated: boolean;
};

const PortalBrandingContext = createContext<PortalBrandingValue>({
  logoUrl: DEFAULT_PORTAL_LOGO_PATH,
  coverUrl: DEFAULT_PORTAL_COVER_PATH,
  cacheRevision: 0,
  notificationIcon: STATIC_PWA_ICONS.icon192,
  homepage: defaultHomepage(),
  hydrated: false,
});

type PortalBrandingProviderProps = {
  children: ReactNode;
  /** Hidratação do layout (SSR) para evitar flash de capa/brasão padrão. */
  initialHomepage?: HomepageDocument | null;
};

export function PortalBrandingProvider({
  children,
  initialHomepage,
}: PortalBrandingProviderProps) {
  const [homepage, setHomepage] = useState<HomepageDocument>(
    () => initialHomepage ?? defaultHomepage(),
  );
  const [hydrated, setHydrated] = useState(() => Boolean(initialHomepage));

  useEffect(() => {
    let active = true;
    apiFetch<unknown>("/homepage")
      .then((payload) => {
        if (!active) return;
        setHomepage(parseHomepagePayload(payload));
      })
      .catch(() => {
        /* mantém último snapshot (initial ou padrão) */
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const branding = homepage.branding ?? defaultPortalBranding();
  const cacheRevision = portalBrandingRevision(branding);

  const value = useMemo<PortalBrandingValue>(
    () => ({
      logoUrl: resolvePortalLogoUrlPublic(branding),
      coverUrl: resolvePortalCoverUrlPublic(branding),
      cacheRevision,
      notificationIcon:
        branding.published?.icons?.icon192 ?? STATIC_PWA_ICONS.icon192,
      homepage,
      hydrated,
    }),
    [branding, cacheRevision, homepage, hydrated],
  );

  return (
    <PortalBrandingContext.Provider value={value}>
      {children}
    </PortalBrandingContext.Provider>
  );
}

export function usePortalBranding() {
  return useContext(PortalBrandingContext);
}

export function usePortalHomepage(): HomepageDocument {
  return useContext(PortalBrandingContext).homepage;
}