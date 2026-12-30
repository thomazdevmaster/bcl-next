import type { Action, Resource } from "@/core/auth/permissions";
import { can } from "@/core/auth/permissions";
import type { AccessRoles } from "@/core/auth/roles";
import { DOMAINS, type DomainDefinition } from "@/domains/catalog";
import { canAccessGamesNav } from "@/domains/games/gameAccess";
import {
  canAccessSongsModule,
  canAccessStudyModule,
} from "@/domains/songs/songAccess";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  /** Contagem exibida no menu (ex.: pendências). */
  badgeCount?: number | null;
  /** Bolinha de atenção (sem número), ex.: menores sem responsável. */
  attentionDot?: boolean;
}

export type AuthenticatedNavGroupId =
  | "public"
  | "logged"
  | "secretaria"
  | "gestao";

export interface AuthenticatedNavGroup {
  id: AuthenticatedNavGroupId;
  label: string;
  items: NavItem[];
  /** Seções Secretaria e Gestão — recolhíveis no menu lateral. */
  collapsible?: boolean;
}

export const PUBLIC_NAV: NavItem[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/agenda", label: "Agenda", icon: "event" },
  { href: "/blog", label: "Blog", icon: "article" },
  {
    href: "/communityStories",
    label: "Relatos da comunidade",
    icon: "record_voice_over",
  },
  { href: "/transparencia", label: "Transparência", icon: "visibility" },
  { href: "/sobre", label: "Sobre", icon: "info" },
  { href: "/historia", label: "Nossa história", icon: "history" },
];

export const LEGAL_FOOTER_NAV: NavItem[] = [
  { href: "/privacidade", label: "Privacidade", icon: "policy" },
  { href: "/termos", label: "Termos de uso", icon: "gavel" },
  { href: "/privacidade/menores", label: "Privacidade — menores", icon: "child_care" },
  { href: "/cookies", label: "Cookies", icon: "cookie" },
  { href: "/conduta", label: "Conduta digital", icon: "verified_user" },
  { href: "/direitos-autorais", label: "Direitos autorais", icon: "copyright" },
  { href: "/retencao", label: "Retenção de dados", icon: "schedule" },
  { href: "/privacidade/solicitacoes", label: "Direitos LGPD", icon: "contact_mail" },
];

const PENDENCIES_NAV: NavItem = {
  href: "/minhas-pendencias",
  label: "Minhas pendências",
  icon: "pending_actions",
};

const POLLS_NAV: NavItem = {
  href: "/minhas-enquetes",
  label: "Enquetes",
  icon: "ballot",
};

const STUDY_NAV: NavItem = {
  href: "/score_playground",
  label: "Estudar",
  icon: "school",
};

const GAMES_NAV: NavItem = {
  href: "/jogos",
  label: "Jogos",
  icon: "sports_esports",
};

const SONGS_NAV: NavItem = {
  href: "/gestao/musicas",
  label: "Músicas",
  icon: "library_music",
};

const ROLES_NAV: NavItem = {
  href: "/gestao/papeis",
  label: "Papéis",
  icon: "admin_panel_settings",
};

const NOTIFICATIONS_ADMIN_NAV: NavItem = {
  href: "/gestao/notificacao",
  label: "Notificações",
  icon: "campaign",
};

/** Ordem fixa pedida no menu Secretaria. */
const SECRETARIA_NAV_RESOURCES: Resource[] = [
  "internal_agenda",
  "enrollments",
  "documents",
  "privacy",
  "polls",
  "media",
  "community_stories",
  "associates",
  "whatsapp",
];

/** Ordem fixa pedida no menu Gestão (sem Papéis/notificações — inseridos à parte). */
const GESTAO_NAV_RESOURCES: Resource[] = [
  "media",
  "users",
  "board",
  "patrimony",
  "instruments",
  "blogpage",
  "homepage",
  "games_catalog",
];

const GESTAO_NAV_LABELS: Partial<Record<Resource, string>> = {
  homepage: "Editar página inicial",
};

const MENU_RESOURCE_ACTION: Partial<Record<Resource, Action>> = {
  associates: "update",
};

const HIDDEN_FROM_MENU: ReadonlySet<Resource> = new Set([
  "people",
  "portal",
  "songs",
]);

function getDomainDefinition(id: Resource): DomainDefinition | undefined {
  return DOMAINS.find((domain) => domain.id === id);
}

function domainToNavItem(
  domain: DomainDefinition,
  labelOverride?: string,
): NavItem {
  return {
    href: domain.path,
    label: labelOverride ?? domain.label,
    icon: domain.icon,
  };
}

function navItemsForResources(
  resources: Resource[],
  roles: AccessRoles,
  permissions?: readonly string[] | null,
  labelOverrides?: Partial<Record<Resource, string>>,
): NavItem[] {
  const items: NavItem[] = [];
  for (const resource of resources) {
    if (HIDDEN_FROM_MENU.has(resource)) continue;
    const domain = getDomainDefinition(resource);
    if (!domain) continue;
    const action = MENU_RESOURCE_ACTION[resource] ?? "read";
    if (resource === "associates") {
      const canEnter =
        can(roles, "associates", action, permissions) ||
        can(roles, "users", "approve", permissions);
      if (!canEnter) continue;
    } else if (!can(roles, resource, action, permissions)) {
      continue;
    }
    items.push(
      domainToNavItem(domain, labelOverrides?.[resource] ?? GESTAO_NAV_LABELS[resource]),
    );
  }
  return items;
}

function getSecretariaNavItems(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): NavItem[] {
  return navItemsForResources(SECRETARIA_NAV_RESOURCES, roles, permissions);
}

function getGestaoNavItems(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): NavItem[] {
  const items = navItemsForResources(GESTAO_NAV_RESOURCES, roles, permissions);
  if (roles.includes("admin")) {
    items.unshift(ROLES_NAV);
  }
  if (can(roles, "notifications", "read", permissions)) {
    items.push(NOTIFICATIONS_ADMIN_NAV);
  }
  return items;
}

/** Atalhos pessoais — grupo Minha Área do menu. */
function getMyAreaItems(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): NavItem[] {
  const items: NavItem[] = [];
  if (can(roles, "pendencies", "read", permissions)) {
    items.push(PENDENCIES_NAV);
  }
  items.push(POLLS_NAV);
  if (canAccessStudyModule(roles, permissions)) {
    items.push(STUDY_NAV);
  }
  if (canAccessGamesNav(roles, permissions)) {
    items.push(GAMES_NAV);
  }
  if (canAccessSongsModule(roles, permissions)) {
    items.push(SONGS_NAV);
  }
  return items;
}

function dedupeNavItems(items: NavItem[]): NavItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}

/** Lista plana para o painel `/gestao` e usos legados. */
export function getManagementNav(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): NavItem[] {
  const items = dedupeNavItems([
    ...getSecretariaNavItems(roles, permissions),
    ...getGestaoNavItems(roles, permissions),
  ]);
  return items;
}

/** Grupos rotulados para o menu lateral autenticado (`AppShell`). */
export function getAuthenticatedNavGroups(
  roles: AccessRoles,
  permissions?: readonly string[] | null,
): AuthenticatedNavGroup[] {
  const groups: AuthenticatedNavGroup[] = [
    { id: "public", label: "", items: [...PUBLIC_NAV] },
  ];

  const myArea = getMyAreaItems(roles, permissions);
  if (myArea.length > 0) {
    groups.push({ id: "logged", label: "Minha Área", items: myArea });
  }

  const secretaria = getSecretariaNavItems(roles, permissions);
  if (secretaria.length > 0) {
    groups.push({
      id: "secretaria",
      label: "Secretaria",
      items: secretaria,
      collapsible: true,
    });
  }

  const gestao = getGestaoNavItems(roles, permissions);
  if (gestao.length > 0) {
    groups.push({
      id: "gestao",
      label: "Gestão",
      items: gestao,
      collapsible: true,
    });
  }

  return groups;
}

const TITLE_NAV_SOURCES: NavItem[] = [
  ...PUBLIC_NAV,
  ...DOMAINS.filter((domain) => domain.navGroup === "management").map((domain) =>
    domainToNavItem(domain),
  ),
  ROLES_NAV,
  NOTIFICATIONS_ADMIN_NAV,
  PENDENCIES_NAV,
  POLLS_NAV,
  STUDY_NAV,
  GAMES_NAV,
  SONGS_NAV,
];

export function titleForPath(pathname: string): string {
  const path = pathname.split("?")[0];
  if (path === PENDENCIES_NAV.href) {
    return PENDENCIES_NAV.label;
  }
  if (path === POLLS_NAV.href) {
    return POLLS_NAV.label;
  }
  if (path.startsWith("/enquetes/")) {
    return "Enquete";
  }
  const match = TITLE_NAV_SOURCES.find(
    (item) =>
      item.href === path || (item.href !== "/" && path.startsWith(item.href)),
  );
  if (match) return match.label;
  if (path.startsWith("/gestao/papeis")) return "Papéis";
  if (path.startsWith("/gestao/notificacao")) return "Notificações";
  if (path.startsWith("/gestao/pessoas")) return "Alunos e músicos";
  if (path === "/alterar-senha") return "Alterar senha";
  if (path === "/cadastro") return "Cadastro";
  if (path === "/esqueci-senha") return "Esqueci a senha";
  if (path === "/login") return "Entrar";
  if (path === "/profile") return "Meu perfil";
  if (path === "/configuracoes" || path === "/settings") return "Configurações";
  if (path.startsWith("/study") || path.startsWith("/score_playground")) {
    return STUDY_NAV.label;
  }
  if (path === "/jogos") return "Jogos";
  if (path.startsWith("/jogos/")) {
    const parts = path.split("/").filter(Boolean);
    const categorySlug = parts[1];
    const gameSlug = parts[2];
    if (gameSlug === "clave-sol-naturais-1") {
      return "Naturais 1";
    }
    if (gameSlug === "clave-sol-naturais-2") {
      return "Naturais 2";
    }
    if (gameSlug === "clave-sol-mais-aguda") {
      return "Mais aguda";
    }
    if (gameSlug === "clave-sol-ouca-escreva") {
      return "Ouça e escreva";
    }
    if (gameSlug === "gire-a-pauta") return "Gire a pauta";
    if (gameSlug === "figuras") return "Figuras";
    if (gameSlug === "qual-dura-mais") return "Qual dura mais";
    if (gameSlug === "complete-o-compasso") return "Complete o compasso";
    if (gameSlug === "ouca-o-ritmo") return "Ouça o ritmo";
    if (gameSlug === "segure-o-tempo") return "Segure o tempo";
    if (gameSlug === "nomeie") return "Nomeie";
    if (gameSlug === "qual-e-maior") return "Qual é maior";
    if (gameSlug === "ouca") return "Ouça";
    if (gameSlug === "escreva") return "Escreva";
    if (gameSlug === "familia") return "Família";
    if (gameSlug === "como-se-toca") return "Como se toca";
    if (gameSlug === "mais-agudo") return "Mais agudo";
    if (gameSlug === "quem-e") return "Quem é";
    const labels: Record<string, string> = {
      notas: "Notas",
      ritmos: "Ritmos",
      intervalos: "Intervalos",
      escalas: "Escalas",
      instrumentos: "Instrumentos",
    };
    return labels[categorySlug ?? ""] ?? "Jogos";
  }
  if (path.startsWith("/gestao/jogos")) return "Gestão de jogos";
  if (path === "/gestao/secretaria/documentos/cabecalhos/novo") {
    return "Novo cabeçalho";
  }
  if (/^\/gestao\/secretaria\/documentos\/cabecalhos\/\d+$/.test(path)) {
    return "Editar cabeçalho";
  }
  if (path === "/gestao/secretaria/documentos/rodapes/novo") {
    return "Novo rodapé";
  }
  if (/^\/gestao\/secretaria\/documentos\/rodapes\/\d+$/.test(path)) {
    return "Editar rodapé";
  }
  if (path === "/gestao/secretaria/documentos/templates/novo") {
    return "Novo template";
  }
  if (/^\/gestao\/secretaria\/documentos\/templates\/\d+$/.test(path)) {
    return "Editar template";
  }
  if (path === "/gestao/secretaria/documentos/gerar") {
    return "Gerar documento";
  }
  if (path === "/gestao/secretaria/documentos/novo") {
    return "Novo documento";
  }
  if (/^\/gestao\/secretaria\/documentos\/\d+\/editar$/.test(path)) {
    return "Editar documento";
  }
  if (path.startsWith("/gestao/secretaria/documentos")) {
    return "Documentos e arquivos";
  }
  if (path.startsWith("/gestao/secretaria/matriculas")) {
    return "Matrículas";
  }
  if (path.startsWith("/gestao/secretaria/whatsapp")) {
    return "WhatsApp";
  }
  if (path.startsWith("/gestao/privacidade")) {
    return "Privacidade";
  }
  if (path === "/transparencia") return "Transparência";
  if (path === "/privacidade") return "Política de privacidade";
  if (path === "/privacidade/menores") return "Privacidade — menores";
  if (path === "/privacidade/solicitacoes") return "Direitos LGPD";
  if (path === "/termos") return "Termos de uso";
  if (path === "/cookies") return "Cookies";
  if (path === "/conduta") return "Conduta digital";
  if (path === "/direitos-autorais") return "Direitos autorais";
  if (path === "/retencao") return "Retenção de dados";
  if (path.startsWith("/gestao/secretaria/agenda-interna")) {
    return "Agenda e eventos";
  }
  if (path.startsWith("/gestao/secretaria/enquetes")) {
    return "Enquetes";
  }
  if (/^\/gestao\/communityStories\/\d+\/ver$/.test(path)) {
    return "Ver relato";
  }
  if (/^\/gestao\/communityStories\/\d+$/.test(path)) {
    return "Curadoria do relato";
  }
  if (path.startsWith("/gestao/communityStories")) {
    return "Relatos da comunidade";
  }
  if (path === "/associados") return "Associados";
  return "Banda Carmelitana";
}