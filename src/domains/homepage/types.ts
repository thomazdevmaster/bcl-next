export const HOME_SECTION_TYPES = [
  "hero",
  "timeline",
  "events",
  "blog",
  "experiences",
  "social",
  "story",
  "donations",
  "cta",
] as const;

export type HomeSectionType = (typeof HOME_SECTION_TYPES)[number];

export const HOME_SECTION_LABELS: Record<HomeSectionType, string> = {
  hero: "Destaque",
  timeline: "Linha do tempo da agenda",
  events: "Próximos eventos",
  blog: "Blog",
  experiences: "Relatos da comunidade",
  social: "Redes sociais",
  story: "Institucional",
  donations: "Doações",
  cta: "Chamada final",
};

export const DEFAULT_PIX_KEY = "20.408.324/0001-70";
export const DEFAULT_INSTITUTION_CNPJ = DEFAULT_PIX_KEY;
export const DEFAULT_PIX_QR_PATH = "/imgs/pix-doacao.png";

export interface HomeLink {
  label: string;
  href: string;
}

export interface HomeImage {
  src: string;
  alt: string;
}

interface HomeSectionBase {
  type: HomeSectionType;
  enabled: boolean;
}

export interface HeroSection extends HomeSectionBase {
  type: "hero";
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  links: HomeLink[];
}

export interface FeedSection extends HomeSectionBase {
  type: "events" | "blog" | "timeline" | "experiences";
  title: string;
  description: string;
  linkLabel: string;
  limit: number;
  hideWhenEmpty: boolean;
}

export type TimelineSection = Omit<FeedSection, "type"> & {
  type: "timeline";
};

export interface StorySection extends HomeSectionBase {
  type: "story";
  title: string;
  body: string;
  linkLabel: string;
  images: HomeImage[];
}

export interface SocialNetworkBlockConfig {
  enabled: boolean;
  hideWhenEmpty: boolean;
  title: string;
  linkLabel: string;
}

export interface SocialSection extends HomeSectionBase {
  type: "social";
  title: string;
  description: string;
  youtube: SocialNetworkBlockConfig;
  facebook: SocialNetworkBlockConfig;
  instagram: SocialNetworkBlockConfig;
}

export interface DonationsSection extends HomeSectionBase {
  type: "donations";
  eyebrow: string;
  title: string;
  body: string;
  pixKeyLabel: string;
  pixKey: string;
  copyButtonLabel: string;
  qrCodeUrl: string;
  qrCodeAlt: string;
  qrHint: string;
}

export interface CtaSection extends HomeSectionBase {
  type: "cta";
  titleLoggedOut: string;
  bodyLoggedOut: string;
  buttonLoggedOut: string;
  titleLoggedIn: string;
  bodyLoggedIn: string;
  buttonLoggedIn: string;
}

import {
  type PortalBrandingConfig,
  defaultPortalBranding,
  parsePortalBranding,
  syncHomepageBranding,
  validatePortalBranding,
} from "@/domains/homepage/branding";

export type { PortalBrandingConfig } from "@/domains/homepage/branding";

export type HomeSection =
  | HeroSection
  | FeedSection
  | StorySection
  | SocialSection
  | DonationsSection
  | CtaSection;

function defaultSocialNetworkBlock(
  title: string,
  linkLabel: string,
): SocialNetworkBlockConfig {
  return {
    enabled: true,
    hideWhenEmpty: true,
    title,
    linkLabel,
  };
}

export interface HomepageDocument {
  id: "home";
  updatedAt: string;
  branding: PortalBrandingConfig;
  sections: HomeSection[];
}

const UPDATED_AT = "2026-10-13T12:00:00.000Z";

export function defaultHomepage(): HomepageDocument {
  return {
    id: "home",
    updatedAt: UPDATED_AT,
    branding: defaultPortalBranding(),
    sections: [
      {
        type: "hero",
        enabled: true,
        eyebrow: "Luminárias · Minas Gerais",
        title: "Banda Carmelitana Luminarense",
        subtitle:
          "Concertos, história e notícias da banda em um só lugar. Explore a agenda pública, leia matérias e conheça mais de um século de música na região.",
        imageUrl: "/imgs/img1.jpg",
        links: [
          { label: "Próximos eventos", href: "/agenda" },
          { label: "Blog e galeria", href: "/blog" },
          { label: "Relatos da comunidade", href: "/communityStories" },
          { label: "Sobre a banda", href: "/sobre" },
        ],
      },
      {
        type: "timeline",
        enabled: true,
        title: "Linha do tempo",
        description:
          "Próximas apresentações e compromissos públicos, em ordem cronológica.",
        linkLabel: "Agenda completa",
        limit: 5,
        hideWhenEmpty: true,
      },
      {
        type: "events",
        enabled: true,
        title: "Próximas apresentações",
        description:
          "Eventos abertos ao público. Confira horário e local antes de ir.",
        linkLabel: "Agenda completa",
        limit: 1,
        hideWhenEmpty: true,
      },
      {
        type: "blog",
        enabled: true,
        title: "Do blog",
        description: "Matérias, fotos e avisos para quem acompanha a banda.",
        linkLabel: "Ver todas as publicações",
        limit: 3,
        hideWhenEmpty: true,
      },
      {
        type: "experiences",
        enabled: true,
        title: "Relatos da comunidade",
        description: "Relatos de quem viveu momentos com a Carmelitana.",
        linkLabel: "Ver relatos da comunidade",
        limit: 3,
        hideWhenEmpty: false,
      },
      {
        type: "social",
        enabled: true,
        title: "Veja o que está acontecendo em nossas redes sociais",
        description:
          "Últimas publicações no YouTube, Facebook e Instagram da banda.",
        youtube: defaultSocialNetworkBlock("YouTube", "Ver no YouTube"),
        facebook: defaultSocialNetworkBlock("Facebook", "Ver no Facebook"),
        instagram: defaultSocialNetworkBlock("Instagram", "Ver no Instagram"),
      },
      {
        type: "story",
        enabled: true,
        title: "Uma instituição viva na cidade",
        body: "A banda forma músicos, mantém o repertório e participa da vida cultural de Luminárias. No portal público você acompanha eventos e notícias; alunos, músicos e equipe acessam a área interna para estudo e gestão.",
        linkLabel: "Conheça nossa história",
        images: [
          {
            src: "/imgs/img1.jpg",
            alt: "Banda Carmelitana Luminarense em apresentação",
          },
          { src: "/imgs/img2.jpg", alt: "Músicos da banda em formação" },
          { src: "/imgs/img3.jpg", alt: "Ensaio aberto na praça" },
          { src: "/imgs/img4.jpg", alt: "Tradição musical em Luminárias" },
        ],
      },
      {
        type: "donations",
        enabled: true,
        eyebrow: "Apoie a banda",
        title: "Música e educação musical de forma gratuita, sustentada por quem acredita na cultura e no conhecimento.",
        body: "A Banda Carmelitana Luminarense leva concertos, tradição e cultura para Luminárias e região sem nenhuma fonte de renda e sem cobrar ingresso nas apresentações. Além de levar o nome de Luminárias para toda a região, a banda também leva música e educação musical para a cidade. Por trás disso, existem custos concretos: instrumentos e partituras, uniformes, deslocamentos, manutenção da sede, ensaios e custos administrativos, uma vez que a banda mantém toda sua documentação atualizada e legalizada.\n\nSe a banda já marcou a sua história ou se você quer que ela continue marcando a da cidade pode colaborar com um Pix, no valor que couber. Cada doação ajuda a manter ensaios e apresentações ao longo do ano.",
        pixKeyLabel: "Chave Pix (CNPJ)",
        pixKey: DEFAULT_PIX_KEY,
        copyButtonLabel: "Copiar chave Pix",
        qrCodeUrl: DEFAULT_PIX_QR_PATH,
        qrCodeAlt: "QR Code Pix para doação à Banda Carmelitana Luminarense",
        qrHint:
          "Use o QR Code ou a chave ao lado. Qualquer valor faz diferença\nObrigado por apoiar a Banda Carmelitana Luminarense.",
      },
      {
        type: "cta",
        enabled: true,
        titleLoggedOut: "Faz parte da banda?",
        bodyLoggedOut:
          "Cadastre-se para conhecer nossos recursos de aprendizado musical, com partituras dinâmicas e jogos educativos. O acesso aos recursos internos pode depender da autorização da banda.",
        buttonLoggedOut: "Cadastrar-se",
        titleLoggedIn: "Continue de onde parou",
        bodyLoggedIn:
          "Acesse o painel, o repertório e o modo de estudo conforme o seu perfil.",
        buttonLoggedIn: "Ir para o painel",
      },
    ],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function clampLimit(value: unknown, fallback: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(6, Math.max(1, Math.round(parsed)));
}

export function safeAssetUrl(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("https://")) return trimmed;
  return fallback;
}

export function safeInternalHref(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  return fallback;
}

function sectionOf<T extends HomeSection>(type: T["type"]): T {
  const found = defaultHomepage().sections.find(
    (section) => section.type === type,
  );
  return structuredClone(found) as T;
}

function parseHomeLink(raw: unknown, fallback: HomeLink): HomeLink {
  if (!isRecord(raw)) return { ...fallback };
  return {
    label: asString(raw.label, fallback.label),
    href: safeInternalHref(
      asString(raw.href, fallback.href),
      fallback.href,
    ),
  };
}

/** Evita dois botões com o mesmo href ao mesclar JSON antigo com slots padrão novos. */
function mergeHeroLinksByIndex(
  raw: unknown,
  baseLinks: HomeLink[],
): HomeLink[] {
  if (!Array.isArray(raw)) return baseLinks.map((link) => ({ ...link }));

  const thirdLegacySobre =
    raw.length === 3 &&
    baseLinks.length >= 4 &&
    isRecord(raw[2]) &&
    safeInternalHref(asString(raw[2].href, ""), "") === "/sobre" &&
    !raw.some(
      (item) =>
        isRecord(item) &&
        safeInternalHref(asString(item.href, ""), "") === "/communityStories",
    );

  if (thirdLegacySobre) {
    return [
      parseHomeLink(raw[0], baseLinks[0]!),
      parseHomeLink(raw[1], baseLinks[1]!),
      { ...baseLinks[2]! },
      parseHomeLink(raw[2], baseLinks[3]!),
    ];
  }

  return baseLinks.map((fallback, index) =>
    parseHomeLink(raw[index], fallback),
  );
}

function dedupeHeroLinks(
  links: HomeLink[],
  baseLinks: HomeLink[],
): HomeLink[] {
  const used = new Set<string>();
  const result: HomeLink[] = [];
  for (let index = 0; index < baseLinks.length; index += 1) {
    const candidate = links[index] ?? baseLinks[index]!;
    if (!used.has(candidate.href)) {
      used.add(candidate.href);
      result.push(candidate);
      continue;
    }
    const replacement = baseLinks.find((link) => !used.has(link.href));
    if (replacement) {
      used.add(replacement.href);
      result.push({ ...replacement });
    } else {
      result.push(candidate);
    }
  }
  return result;
}

function sanitizeSocialNetworkBlock(
  raw: unknown,
  fallback: SocialNetworkBlockConfig,
): SocialNetworkBlockConfig {
  if (!isRecord(raw)) return fallback;
  return {
    enabled: asBoolean(raw.enabled, fallback.enabled),
    hideWhenEmpty: asBoolean(raw.hideWhenEmpty, fallback.hideWhenEmpty),
    title: asString(raw.title, fallback.title),
    linkLabel: asString(raw.linkLabel, fallback.linkLabel),
  };
}

function normalizeLegacyHomeSection(raw: unknown): unknown {
  if (!isRecord(raw) || raw.type !== "highlights") return raw;
  const timelineDefault = sectionOf<TimelineSection>("timeline");
  return {
    type: "timeline",
    enabled: raw.enabled,
    title: timelineDefault.title,
    description: timelineDefault.description,
    linkLabel: timelineDefault.linkLabel,
    limit: timelineDefault.limit,
    hideWhenEmpty: timelineDefault.hideWhenEmpty,
  };
}

function sanitizeSection(raw: unknown): HomeSection | null {
  if (!isRecord(raw) || typeof raw.type !== "string") return null;
  if (raw.type === "transparency") return null;
  if (!HOME_SECTION_TYPES.includes(raw.type as HomeSectionType)) return null;
  const type = raw.type as HomeSectionType;

  if (type === "hero") {
    const base = sectionOf<HeroSection>("hero");
    const links = dedupeHeroLinks(
      mergeHeroLinksByIndex(raw.links, base.links),
      base.links,
    );
    return {
      type: "hero",
      enabled: asBoolean(raw.enabled, base.enabled),
      eyebrow: asString(raw.eyebrow, base.eyebrow),
      title: asString(raw.title, base.title),
      subtitle: asString(raw.subtitle, base.subtitle),
      imageUrl: safeAssetUrl(
        asString(raw.imageUrl, base.imageUrl),
        base.imageUrl,
      ),
      links,
    };
  }

  if (
    type === "events" ||
    type === "blog" ||
    type === "timeline" ||
    type === "experiences"
  ) {
    const base = sectionOf<FeedSection>(type);
    return {
      type,
      enabled: asBoolean(raw.enabled, base.enabled),
      title: asString(raw.title, base.title),
      description: asString(raw.description, base.description),
      linkLabel: asString(raw.linkLabel, base.linkLabel),
      limit:
        type === "events"
          ? 1
          : clampLimit(raw.limit, base.limit),
      hideWhenEmpty: asBoolean(raw.hideWhenEmpty, base.hideWhenEmpty),
    };
  }

  if (type === "story") {
    const base = sectionOf<StorySection>("story");
    const images = Array.isArray(raw.images) ? raw.images : base.images;
    return {
      type: "story",
      enabled: asBoolean(raw.enabled, base.enabled),
      title: asString(raw.title, base.title),
      body: asString(raw.body, base.body),
      linkLabel: asString(raw.linkLabel, base.linkLabel),
      images: base.images.map((fallback, index) => {
        const image = images[index];
        if (!isRecord(image)) return fallback;
        return {
          src: safeAssetUrl(asString(image.src, fallback.src), fallback.src),
          alt: asString(image.alt, fallback.alt),
        };
      }),
    };
  }

  if (type === "social") {
    const base = sectionOf<SocialSection>("social");
    return {
      type: "social",
      enabled: asBoolean(raw.enabled, base.enabled),
      title: asString(raw.title, base.title),
      description: asString(raw.description, base.description),
      youtube: sanitizeSocialNetworkBlock(raw.youtube, base.youtube),
      facebook: sanitizeSocialNetworkBlock(raw.facebook, base.facebook),
      instagram: sanitizeSocialNetworkBlock(raw.instagram, base.instagram),
    };
  }

  if (type === "donations") {
    const base = sectionOf<DonationsSection>("donations");
    return {
      type: "donations",
      enabled: asBoolean(raw.enabled, base.enabled),
      eyebrow: asString(raw.eyebrow, base.eyebrow),
      title: asString(raw.title, base.title),
      body: asString(raw.body, base.body),
      pixKeyLabel: asString(raw.pixKeyLabel, base.pixKeyLabel),
      pixKey: asString(raw.pixKey, base.pixKey).trim() || base.pixKey,
      copyButtonLabel: asString(raw.copyButtonLabel, base.copyButtonLabel),
      qrCodeUrl: safeAssetUrl(
        asString(raw.qrCodeUrl, base.qrCodeUrl),
        base.qrCodeUrl,
      ),
      qrCodeAlt: asString(raw.qrCodeAlt, base.qrCodeAlt),
      qrHint: asString(raw.qrHint, base.qrHint),
    };
  }

  const base = sectionOf<CtaSection>("cta");
  return {
    type: "cta",
    enabled: asBoolean(raw.enabled, base.enabled),
    titleLoggedOut: asString(raw.titleLoggedOut, base.titleLoggedOut),
    bodyLoggedOut: asString(raw.bodyLoggedOut, base.bodyLoggedOut),
    buttonLoggedOut: asString(raw.buttonLoggedOut, base.buttonLoggedOut),
    titleLoggedIn: asString(raw.titleLoggedIn, base.titleLoggedIn),
    bodyLoggedIn: asString(raw.bodyLoggedIn, base.bodyLoggedIn),
    buttonLoggedIn: asString(raw.buttonLoggedIn, base.buttonLoggedIn),
  };
}

export function parseHomepagePayload(payload: unknown): HomepageDocument {
  const defaults = defaultHomepage();
  const row = Array.isArray(payload)
    ? (payload.find((item) => isRecord(item) && item.id === "home") ??
      payload[0])
    : payload;
  if (!isRecord(row) || !Array.isArray(row.sections)) return defaults;

  const used = new Set<HomeSectionType>();
  const sections: HomeSection[] = [];
  for (const raw of row.sections) {
    const section = sanitizeSection(normalizeLegacyHomeSection(raw));
    if (!section || used.has(section.type)) continue;
    used.add(section.type);
    sections.push(section);
  }
  for (const fallback of defaults.sections) {
    if (!used.has(fallback.type)) sections.push(fallback);
  }

  const ordered = orderHomeSections(sections, defaults.sections);

  return syncHomepageBranding({
    id: "home",
    updatedAt:
      typeof row.updatedAt === "string" ? row.updatedAt : defaults.updatedAt,
    branding: parsePortalBranding(row.branding),
    sections: ordered,
  });
}

/** Mantém a ordem canônica das seções ao mesclar JSON salvo com novos blocos padrão. */
function orderHomeSections(
  sections: HomeSection[],
  canonical: HomeSection[],
): HomeSection[] {
  const order = canonical.map((section) => section.type);
  const byType = new Map(sections.map((section) => [section.type, section]));
  const result: HomeSection[] = [];
  for (const type of order) {
    const section = byType.get(type);
    if (section) result.push(section);
  }
  for (const section of sections) {
    if (!result.some((item) => item.type === section.type)) {
      result.push(section);
    }
  }
  return result;
}

export function validateHomepage(document: HomepageDocument): string | null {
  const brandingError = validatePortalBranding(
    document.branding ?? defaultPortalBranding(),
  );
  if (brandingError) return brandingError;
  for (const section of document.sections) {
    if (!section.enabled) continue;
    if (section.type === "hero" && !section.title.trim())
      return "O destaque precisa de um título.";
    if (
      (section.type === "events" ||
        section.type === "blog" ||
        section.type === "timeline" ||
        section.type === "experiences" ||
        section.type === "social" ||
        section.type === "story" ||
        section.type === "donations") &&
      !section.title.trim()
    ) {
      return `A seção “${HOME_SECTION_LABELS[section.type]}” precisa de um título.`;
    }
    if (section.type === "donations" && !section.pixKey.trim()) {
      return "A seção de doações precisa da chave Pix.";
    }
    if (
      section.type === "cta" &&
      (!section.titleLoggedOut.trim() || !section.titleLoggedIn.trim())
    ) {
      return "A chamada final precisa dos dois títulos.";
    }
  }
  return null;
}
