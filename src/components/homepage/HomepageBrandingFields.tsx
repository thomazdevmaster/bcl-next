"use client";

import { useState } from "react";

import { AssetUrlControl } from "@/components/forms/AssetUrlControl";
import { IconSelect } from "@/components/shared/IconSelect";
import {
  DEFAULT_PORTAL_COVER_PATH,
  DEFAULT_PORTAL_LOGO_PATH,
  type PortalBrandingConfig,
  type PortalAssetSource,
} from "@/domains/homepage/branding";
import {
  PORTAL_APP_ICON_UPLOAD_SPEC,
  PORTAL_COVER_UPLOAD_SPEC,
  portalBrandingUploadRequirements,
  validatePortalBrandingImageFile,
} from "@/domains/homepage/brandingUpload";

const sourceOptions = [
  { value: "default", label: "Padrão institucional", icon: "history" as const },
  { value: "custom", label: "Personalizado", icon: "upload_file" as const },
];

type Props = {
  branding: PortalBrandingConfig;
  onChange: (next: PortalBrandingConfig) => void;
};

export function HomepageBrandingFields({ branding, onChange }: Props) {
  const [iconUploadError, setIconUploadError] = useState<string | null>(null);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);

  const patch = (partial: Partial<PortalBrandingConfig>) =>
    onChange({ ...branding, ...partial });

  const setAppIconSource = (value: PortalAssetSource) => {
    setIconUploadError(null);
    if (value === "default") {
      patch({ appIconSource: "default", appIconCustomUrl: "" });
      return;
    }
    patch({ appIconSource: "custom" });
  };

  const setCoverSource = (value: PortalAssetSource) => {
    setCoverUploadError(null);
    if (value === "default") {
      patch({ coverSource: "default", coverCustomUrl: "" });
      return;
    }
    patch({ coverSource: "custom" });
  };

  return (
    <div className="space-y-6 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--accent)]/30 p-4">
      <BrandingBlock intro="Ícone do atalho no celular e identidade do app instalado. O padrão é o brasão original.">
        <label className="block text-sm font-medium" htmlFor="home-branding-icon-source">
          Ícone do atalho (app)
        </label>
        <div className="mt-2">
          <IconSelect
            id="home-branding-icon-source"
            label="Origem do ícone do atalho"
            value={branding.appIconSource}
            options={sourceOptions}
            onChange={(value) => setAppIconSource(value as PortalAssetSource)}
          />
        </div>
        {branding.appIconSource === "default" ? (
          <p className="mt-2 text-sm text-[var(--muted)]">
            Padrão: <code className="text-xs">{DEFAULT_PORTAL_LOGO_PATH}</code>
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            <p
              id="home-branding-icon-requirements"
              className="text-sm text-[var(--muted)]"
            >
              {portalBrandingUploadRequirements(PORTAL_APP_ICON_UPLOAD_SPEC)}
            </p>
            <AssetUrlControl
              id="home-branding-icon-file"
              describedBy="home-branding-icon-requirements"
              className="mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
              value={branding.appIconCustomUrl}
              accept={PORTAL_APP_ICON_UPLOAD_SPEC.accept}
              placeholder="https://… ou envie um arquivo"
              disabled={false}
              onBlur={() => undefined}
              onChange={(appIconCustomUrl) => {
                setIconUploadError(null);
                patch({
                  appIconSource: "custom",
                  appIconCustomUrl,
                });
              }}
              onUploadError={setIconUploadError}
              validateFileBeforeUpload={(file) =>
                validatePortalBrandingImageFile(file, PORTAL_APP_ICON_UPLOAD_SPEC)
              }
              layout="fileFirst"
              invalid={Boolean(iconUploadError)}
            />
            {iconUploadError ? (
              <p className="text-sm text-[var(--destructive)]" role="alert">
                {iconUploadError}
              </p>
            ) : null}
            {!branding.appIconCustomUrl.trim() && !iconUploadError ? (
              <p className="text-sm text-[var(--muted)]">
                Envie o arquivo ou volte ao ícone padrão.
              </p>
            ) : null}
            <button
              type="button"
              className="btn-outline-primary min-h-11 px-4 text-sm"
              onClick={() => setAppIconSource("default")}
            >
              Voltar ao ícone padrão
            </button>
          </div>
        )}
      </BrandingBlock>

      <BrandingBlock intro="Capa do destaque na home e da animação de abertura do portal.">
        <label className="block text-sm font-medium" htmlFor="home-branding-cover-source">
          Capa do portal (hero e abertura)
        </label>
        <div className="mt-2">
          <IconSelect
            id="home-branding-cover-source"
            label="Origem da capa do portal"
            value={branding.coverSource}
            options={sourceOptions}
            onChange={(value) => setCoverSource(value as PortalAssetSource)}
          />
        </div>
        {branding.coverSource === "default" ? (
          <p className="mt-2 text-sm text-[var(--muted)]">
            Padrão:{" "}
            <code className="text-xs">{DEFAULT_PORTAL_COVER_PATH}</code>
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            <p
              id="home-branding-cover-requirements"
              className="text-sm text-[var(--muted)]"
            >
              {portalBrandingUploadRequirements(PORTAL_COVER_UPLOAD_SPEC)}
            </p>
            <AssetUrlControl
              id="home-branding-cover-file"
              describedBy="home-branding-cover-requirements"
              className="mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base"
              value={branding.coverCustomUrl}
              accept={PORTAL_COVER_UPLOAD_SPEC.accept}
              placeholder="https://… ou envie um arquivo"
              disabled={false}
              onBlur={() => undefined}
              onChange={(coverCustomUrl) => {
                setCoverUploadError(null);
                patch({
                  coverSource: "custom",
                  coverCustomUrl,
                });
              }}
              onUploadError={setCoverUploadError}
              validateFileBeforeUpload={(file) =>
                validatePortalBrandingImageFile(file, PORTAL_COVER_UPLOAD_SPEC)
              }
              layout="fileFirst"
              invalid={Boolean(coverUploadError)}
            />
            {coverUploadError ? (
              <p className="text-sm text-[var(--destructive)]" role="alert">
                {coverUploadError}
              </p>
            ) : null}
            {!branding.coverCustomUrl.trim() && !coverUploadError ? (
              <p className="text-sm text-[var(--muted)]">
                Envie o arquivo ou volte à capa padrão.
              </p>
            ) : null}
            <button
              type="button"
              className="btn-outline-primary min-h-11 px-4 text-sm"
              onClick={() => setCoverSource("default")}
            >
              Voltar à capa padrão
            </button>
          </div>
        )}
      </BrandingBlock>
    </div>
  );
}

function BrandingBlock({
  intro,
  children,
}: {
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <p className="mb-3 text-sm text-[var(--muted)]">{intro}</p>
      {children}
    </section>
  );
}