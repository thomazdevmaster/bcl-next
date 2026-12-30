"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { HomepageBrandingFields } from "@/components/homepage/HomepageBrandingFields";
import type { PortalBrandingConfig } from "@/domains/homepage/branding";
import { syncHomepageBranding } from "@/domains/homepage/branding";
import {
  type FeedSection,
  HOME_SECTION_LABELS,
  type HomeSection,
  type HomepageDocument,
  type SocialSection,
  type SocialNetworkBlockConfig,
  type StorySection,
  defaultHomepage,
  parseHomepagePayload,
  validateHomepage,
} from "@/domains/homepage/types";
import { apiFetch } from "@/lib/api";
import { failureMessage } from "@/lib/userMessages";

export function HomepageEditor() {
  const [draft, setDraft] = useState<HomepageDocument | null>(null);
  const [openType, setOpenType] = useState<HomeSection["type"] | null>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<unknown>("/homepage")
      .then((payload) => setDraft(parseHomepagePayload(payload)))
      .catch((caught: unknown) => {
        setDraft(defaultHomepage());
        setError(
          failureMessage(
            caught,
            "Não foi possível carregar a home salva. Você está editando o modelo padrão.",
          ),
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const updateBranding = (branding: PortalBrandingConfig) => {
    setDraft((current) => {
      if (!current) return current;
      return syncHomepageBranding({ ...current, branding });
    });
    setSaved(false);
  };

  const updateSection = (index: number, next: HomeSection) => {
    setDraft((current) => {
      if (!current) return current;
      const sections = current.sections.slice();
      sections[index] = next;
      return { ...current, sections };
    });
    setSaved(false);
  };

  const move = (index: number, direction: -1 | 1) => {
    setDraft((current) => {
      if (!current) return current;
      const target = index + direction;
      if (target < 0 || target >= current.sections.length) return current;
      const sections = current.sections.slice();
      const [item] = sections.splice(index, 1);
      sections.splice(target, 0, item);
      return { ...current, sections };
    });
    setSaved(false);
  };

  const save = async () => {
    if (!draft) return;
    const validation = validateHomepage(draft);
    if (validation) {
      setError(validation);
      setSaved(false);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = syncHomepageBranding({
        ...draft,
        id: "home",
        updatedAt: new Date().toISOString(),
      });
      const savedDoc = await apiFetch<unknown>("/homepage/home", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setDraft(parseHomepagePayload(savedDoc));
      setSaved(true);
    } catch (caught) {
      setError(
        failureMessage(
          caught,
          "Não foi possível salvar. Confira se a API está no ar.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !draft) {
    return <MusicLoader label="Carregando editor…" />;
  }

  return (
    <div className="mx-auto max-w-3xl pb-28">
      <header className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Administração
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Página inicial
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Defina a ordem, o que aparece e os textos da home. Eventos, blog e
          redes sociais são preenchidos automaticamente pela API.
        </p>
      </header>

      {error ? (
        <p className="mb-4 rounded-xl bg-[var(--destructive)]/10 px-4 py-3 text-sm text-[var(--destructive)]">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="mb-4 text-sm text-[var(--color-brand-strong)]">
          Home publicada.
        </p>
      ) : null}

      <ol className="space-y-3">
        {draft.sections.map((section, index) => {
          const open = openType === section.type;
          return (
            <li
              key={section.type}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)]"
            >
              <div className="flex items-center gap-2 px-3 py-3 sm:px-4">
                <button
                  type="button"
                  className="min-h-11 flex-1 text-left"
                  aria-expanded={open}
                  onClick={() => setOpenType(open ? null : section.type)}
                >
                  <span className="block text-xs text-[var(--muted)]">
                    {index + 1} · {section.enabled ? "Visível" : "Oculta"}
                  </span>
                  <span className="font-semibold">
                    {HOME_SECTION_LABELS[section.type]}
                  </span>
                </button>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                  aria-label="Subir seção"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <span className="material-icons" aria-hidden>
                    arrow_upward
                  </span>
                </button>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                  aria-label="Descer seção"
                  disabled={index === draft.sections.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <span className="material-icons" aria-hidden>
                    arrow_downward
                  </span>
                </button>
              </div>
              {open ? (
                <div className="space-y-4 border-t border-[var(--border)] px-4 py-4">
                  <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={section.enabled}
                      onChange={(event) =>
                        updateSection(index, {
                          ...section,
                          enabled: event.target.checked,
                        })
                      }
                    />
                    Mostrar na home
                  </label>
                  {section.type === "hero" ? (
                    <HomepageBrandingFields
                      branding={draft.branding}
                      onChange={updateBranding}
                    />
                  ) : null}
                  <SectionFields
                    section={section}
                    onChange={(next) => updateSection(index, next)}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--card)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-3xl items-center justify-end gap-2">
          <Link
            href="/"
            className="btn-outline-primary inline-flex min-h-11 items-center px-4 text-sm"
          >
            Ver home
          </Link>
          <button
            type="button"
            className="btn-primary min-h-11 px-5"
            disabled={saving}
            onClick={() => void save()}
          >
            {saving ? <MusicLoader compact label="Salvando…" /> : "Publicar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const className =
    "mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-base text-[var(--foreground)]";
  return (
    <label className="block text-sm font-medium">
      {label}
      {multiline ? (
        <textarea
          className={`${className} min-h-28`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={className}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}

function SectionFields({
  section,
  onChange,
}: {
  section: HomeSection;
  onChange: (section: HomeSection) => void;
}) {
  if (section.type === "hero") {
    return (
      <div className="space-y-3">
        <Field
          label="Linha acima do título"
          value={section.eyebrow}
          onChange={(eyebrow) => onChange({ ...section, eyebrow })}
        />
        <Field
          label="Título"
          value={section.title}
          onChange={(title) => onChange({ ...section, title })}
        />
        <Field
          label="Texto"
          value={section.subtitle}
          onChange={(subtitle) => onChange({ ...section, subtitle })}
          multiline
        />
        <p className="text-sm text-[var(--muted)]">
          A imagem de fundo do destaque segue a capa configurada acima (padrão ou
          personalizada).
        </p>
        {section.links.map((link, index) => (
          <div key={link.href} className="grid gap-3 sm:grid-cols-2">
            <Field
              label={`Botão ${index + 1}`}
              value={link.label}
              onChange={(label) => {
                const links = section.links.slice();
                links[index] = { ...link, label };
                onChange({ ...section, links });
              }}
            />
            <Field
              label="Link"
              value={link.href}
              onChange={(href) => {
                const links = section.links.slice();
                links[index] = { ...link, href };
                onChange({ ...section, links });
              }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (
    section.type === "events" ||
    section.type === "blog" ||
    section.type === "timeline" ||
    section.type === "experiences"
  ) {
    return <FeedFields section={section} onChange={onChange} />;
  }

  if (section.type === "social") {
    return <SocialFields section={section} onChange={onChange} />;
  }

  if (section.type === "story") {
    return <StoryFields section={section} onChange={onChange} />;
  }

  if (section.type === "donations") {
    return (
      <div className="space-y-3">
        <Field
          label="Linha acima do título"
          value={section.eyebrow}
          onChange={(eyebrow) => onChange({ ...section, eyebrow })}
        />
        <Field
          label="Título"
          value={section.title}
          onChange={(title) => onChange({ ...section, title })}
        />
        <Field
          label="Texto"
          value={section.body}
          onChange={(body) => onChange({ ...section, body })}
          multiline
        />
        <Field
          label="Rótulo da chave"
          value={section.pixKeyLabel}
          onChange={(pixKeyLabel) => onChange({ ...section, pixKeyLabel })}
        />
        <Field
          label="Chave Pix"
          value={section.pixKey}
          onChange={(pixKey) => onChange({ ...section, pixKey })}
        />
        <Field
          label="Botão copiar"
          value={section.copyButtonLabel}
          onChange={(copyButtonLabel) =>
            onChange({ ...section, copyButtonLabel })
          }
        />
        <Field
          label="Imagem do QR Code (caminho em public/ ou https)"
          value={section.qrCodeUrl}
          onChange={(qrCodeUrl) => onChange({ ...section, qrCodeUrl })}
        />
        <Field
          label="Descrição do QR (acessibilidade)"
          value={section.qrCodeAlt}
          onChange={(qrCodeAlt) => onChange({ ...section, qrCodeAlt })}
        />
        <Field
          label="Texto abaixo do QR"
          value={section.qrHint}
          onChange={(qrHint) => onChange({ ...section, qrHint })}
          multiline
        />
      </div>
    );
  }

  if (section.type !== "cta") return null;

  return (
    <div className="space-y-3">
      <Field
        label="Título para visitante"
        value={section.titleLoggedOut}
        onChange={(titleLoggedOut) => onChange({ ...section, titleLoggedOut })}
      />
      <Field
        label="Texto para visitante"
        value={section.bodyLoggedOut}
        onChange={(bodyLoggedOut) => onChange({ ...section, bodyLoggedOut })}
        multiline
      />
      <Field
        label="Botão para visitante"
        value={section.buttonLoggedOut}
        onChange={(buttonLoggedOut) =>
          onChange({ ...section, buttonLoggedOut })
        }
      />
      <Field
        label="Título para quem entrou"
        value={section.titleLoggedIn}
        onChange={(titleLoggedIn) => onChange({ ...section, titleLoggedIn })}
      />
      <Field
        label="Texto para quem entrou"
        value={section.bodyLoggedIn}
        onChange={(bodyLoggedIn) => onChange({ ...section, bodyLoggedIn })}
        multiline
      />
      <Field
        label="Botão para quem entrou"
        value={section.buttonLoggedIn}
        onChange={(buttonLoggedIn) => onChange({ ...section, buttonLoggedIn })}
      />
    </div>
  );
}

function SocialNetworkFields({
  label,
  block,
  onChange,
}: {
  label: string;
  block: SocialNetworkBlockConfig;
  onChange: (next: SocialNetworkBlockConfig) => void;
}) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-[var(--border)] px-4 py-4">
      <legend className="px-1 text-sm font-semibold">{label}</legend>
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          className="h-5 w-5"
          checked={block.enabled}
          onChange={(event) =>
            onChange({ ...block, enabled: event.target.checked })
          }
        />
        Mostrar bloco
      </label>
      <Field
        label="Título do bloco"
        value={block.title}
        onChange={(title) => onChange({ ...block, title })}
      />
      <Field
        label="Texto do link para o perfil"
        value={block.linkLabel}
        onChange={(linkLabel) => onChange({ ...block, linkLabel })}
      />
      <FormFieldValidationShell
        label="Ocultar quando não houver publicações"
        value={String(block.hideWhenEmpty)}
        onValueChange={(value) =>
          onChange({ ...block, hideWhenEmpty: value === "true" })
        }
        renderControl={({ id, describedBy, className }) => (
          <input
            id={id}
            type="checkbox"
            checked={block.hideWhenEmpty}
            aria-describedby={describedBy}
            className={`min-h-11 min-w-11 accent-[var(--color-brand)] ${className}`}
            onChange={(event) =>
              onChange({ ...block, hideWhenEmpty: event.target.checked })
            }
          />
        )}
      />
    </fieldset>
  );
}

function SocialFields({
  section,
  onChange,
}: {
  section: SocialSection;
  onChange: (section: HomeSection) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--muted)]">
        As três publicações mais recentes de cada rede vêm das contas
        configuradas na API. Aqui você controla títulos e visibilidade.
      </p>
      <Field
        label="Título da seção"
        value={section.title}
        onChange={(title) => onChange({ ...section, title })}
      />
      <Field
        label="Descrição"
        value={section.description}
        onChange={(description) => onChange({ ...section, description })}
        multiline
      />
      <SocialNetworkFields
        label="YouTube"
        block={section.youtube}
        onChange={(youtube) => onChange({ ...section, youtube })}
      />
      <SocialNetworkFields
        label="Facebook"
        block={section.facebook}
        onChange={(facebook) => onChange({ ...section, facebook })}
      />
      <SocialNetworkFields
        label="Instagram"
        block={section.instagram}
        onChange={(instagram) => onChange({ ...section, instagram })}
      />
    </div>
  );
}

function FeedFields({
  section,
  onChange,
}: {
  section: FeedSection;
  onChange: (section: HomeSection) => void;
}) {
  return (
    <div className="space-y-3">
      <Field
        label="Título"
        value={section.title}
        onChange={(title) => onChange({ ...section, title })}
      />
      <Field
        label="Descrição"
        value={section.description}
        onChange={(description) => onChange({ ...section, description })}
        multiline
      />
      <Field
        label="Texto do link"
        value={section.linkLabel}
        onChange={(linkLabel) => onChange({ ...section, linkLabel })}
      />
      {section.type === "events" ? (
        <p className="text-sm text-[var(--muted)]">
          Esta seção exibe somente o próximo evento público. Use a linha do tempo ou a
          agenda completa para listar mais compromissos.
        </p>
      ) : (
        <Field
          label="Quantidade (1 a 6)"
          value={String(section.limit)}
          onChange={(value) =>
            onChange({ ...section, limit: Number(value) || section.limit })
          }
        />
      )}
      <FormFieldValidationShell
        label="Ocultar quando não houver conteúdo"
        value={String(section.hideWhenEmpty)}
        onValueChange={(value) =>
          onChange({ ...section, hideWhenEmpty: value === "true" })
        }
        renderControl={({ id, describedBy, className }) => (
          <input
            id={id}
            type="checkbox"
            checked={section.hideWhenEmpty}
            aria-describedby={describedBy}
            className={`min-h-11 min-w-11 accent-[var(--color-brand)] ${className}`}
            onChange={(event) =>
              onChange({ ...section, hideWhenEmpty: event.target.checked })
            }
          />
        )}
      />
    </div>
  );
}

function StoryFields({
  section,
  onChange,
}: {
  section: StorySection;
  onChange: (section: HomeSection) => void;
}) {
  return (
    <div className="space-y-3">
      <Field
        label="Título"
        value={section.title}
        onChange={(title) => onChange({ ...section, title })}
      />
      <Field
        label="Texto"
        value={section.body}
        onChange={(body) => onChange({ ...section, body })}
        multiline
      />
      <Field
        label="Texto do link"
        value={section.linkLabel}
        onChange={(linkLabel) => onChange({ ...section, linkLabel })}
      />
      {section.images.map((image, index) => (
        <div key={index} className="grid gap-3 sm:grid-cols-2">
          <Field
            label={`Imagem ${index + 1}`}
            value={image.src}
            onChange={(src) => {
              const images = section.images.slice();
              images[index] = { ...image, src };
              onChange({ ...section, images });
            }}
          />
          <Field
            label="Descrição"
            value={image.alt}
            onChange={(alt) => {
              const images = section.images.slice();
              images[index] = { ...image, alt };
              onChange({ ...section, images });
            }}
          />
        </div>
      ))}
    </div>
  );
}
