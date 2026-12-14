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
  resolvePortalCoverUrl,
  resolvePortalLogoUrl,
  type PortalBrandingConfig,
  defaultPortalBranding,
} from "@/domains/homepage/branding";
import { parseHomepagePayload } from "@/domains/homepage/types";
import { STATIC_PWA_ICONS } from "@/lib/portalBranding";
import { apiFetch } from "@/lib/api";

type PortalBrandingValue = {
  logoUrl: string;
  coverUrl: string;
  notificationIcon: string;
  hydrated: boolean;
};

const PortalBrandingContext = createContext<PortalBrandingValue>({
  logoUrl: DEFAULT_PORTAL_LOGO_PATH,
  coverUrl: DEFAULT_PORTAL_COVER_PATH,
  notificationIcon: STATIC_PWA_ICONS.icon192,
  hydrated: false,
});

export function PortalBrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<PortalBrandingConfig>(
    defaultPortalBranding(),
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<unknown>("/homepage")
      .then((payload) => {
        if (!active) return;
        setBranding(parseHomepagePayload(payload).branding);
      })
      .catch(() => {
        /* mantém padrões locais */
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<PortalBrandingValue>(
    () => ({
      logoUrl: resolvePortalLogoUrl(branding),
      coverUrl: resolvePortalCoverUrl(branding),
      notificationIcon:
        branding.published?.icons?.icon192 ?? STATIC_PWA_ICONS.icon192,
      hydrated,
    }),
    [branding, hydrated],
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