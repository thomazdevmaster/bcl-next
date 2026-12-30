import {
  ACTION_LABEL,
  RESOURCES,
  permissionKeysForRole,
  type Action,
  type Resource,
} from "@/core/auth/permissions";
import { DOMAINS } from "@/domains/catalog";

type CatalogAction = { action: string; label: string };
type CatalogResource = {
  resource: string;
  label: string;
  hint: string;
  actions: CatalogAction[];
};
export type RolesCatalogGroup = {
  id: string;
  label: string;
  resources: CatalogResource[];
};

const SCREEN_COPY: Partial<Record<Resource, { label: string; hint: string }>> = {
  pendencies: {
    label: "Minhas pendências",
    hint: "Cadastro, documentos, enquetes e LGPD pessoais.",
  },
  study: {
    label: "Estudo",
    hint: "Treino com partitura e MIDI.",
  },
  games: {
    label: "Jogos",
    hint: "Jogos educativos na Minha Área.",
  },
  notifications: {
    label: "Notificações",
    hint: "Tela de alertas da gestão.",
  },
  polls: {
    label: "Enquetes",
    hint: "Secretaria — enquetes e votações.",
  },
  internal_agenda: {
    label: "Agenda e eventos",
    hint: "Secretaria — convocações e reuniões internas.",
  },
  document_templates: {
    label: "Templates de documentos",
    hint: "Modelos versionados na secretaria.",
  },
  privacy: {
    label: "Privacidade",
    hint: "Solicitações LGPD e consentimentos.",
  },
  enrollments: {
    label: "Matrículas",
    hint: "Secretaria — matrículas, rascunhos e documentos.",
  },
  associate_registrations: {
    label: "Cadastro de associado",
    hint: "Secretaria — assistente Novo associado e rascunhos.",
  },
  enrollment_documents: {
    label: "Documentos matrícula",
    hint: "Catálogo de documentos exigidos na efetivação.",
  },
  whatsapp: {
    label: "WhatsApp",
    hint: "Secretaria — canal WhatsApp e testes da Cloud API.",
  },
  community_stories: {
    label: "Relatos da comunidade",
    hint: "Curadoria de relatos enviados pelo público.",
  },
};

const ENTITY_COPY: Partial<Record<Resource, { label: string; hint: string }>> = {
  games: {
    label: "Jogos",
    hint: "Visibilidade de categorias e jogos cadastrados.",
  },
  notifications: {
    label: "Notificações",
    hint: "Enviar alertas a contas ativas e aprovadas.",
  },
  polls: {
    label: "Enquetes",
    hint: "Votações com audiência e notificação.",
  },
  document_templates: {
    label: "Templates de documentos",
    hint: "Criar, editar e publicar modelos.",
  },
  privacy: {
    label: "Privacidade",
    hint: "Canal LGPD e tratamento de solicitações.",
  },
  enrollments: {
    label: "Matrículas",
    hint: "Rascunhos, efetivação e documentos da matrícula.",
  },
  associate_registrations: {
    label: "Cadastro de associado",
    hint: "Secretaria — rascunhos e envio do assistente Novo associado.",
  },
  enrollment_documents: {
    label: "Documentos matrícula",
    hint: "Criar, editar e excluir o catálogo de documentos obrigatórios.",
  },
  whatsapp: {
    label: "WhatsApp",
    hint: "Enviar mensagens de teste pelo número da banda.",
  },
  community_stories: {
    label: "Relatos da comunidade",
    hint: "Curadoria, aprovação e publicação de relatos.",
  },
};

/** Telas: a ação `read` libera ou esconde a tela. Espelho do `PermissionCatalog` da API. */
const SCREEN_ACTIONS: Partial<Record<Resource, Action[]>> = {
  portal: ["read"],
  pendencies: ["read"],
  study: ["read"],
  games: ["read"],
  games_catalog: ["read"],
  songs: ["read", "read_private_student", "read_private_musician"],
  media: ["read"],
  users: ["read"],
  people: ["read"],
  associates: ["read"],
  associate_registrations: ["read"],
  board: ["read"],
  patrimony: ["read"],
  instruments: ["read"],
  homepage: ["read"],
  blogpage: ["read"],
  notifications: ["read"],
  documents: ["read"],
  document_templates: ["read"],
  privacy: ["read"],
  polls: ["read"],
  internal_agenda: ["read"],
  enrollments: ["read"],
  enrollment_documents: ["read"],
  whatsapp: ["read"],
  community_stories: ["read"],
};

/** CRUDs e ações especiais. A visualização da tela fica em SCREEN_ACTIONS. */
const ENTITY_ACTIONS: Partial<Record<Resource, Action[]>> = {
  media: ["create", "update", "delete"],
  users: ["create", "update", "delete", "approve"],
  people: ["read_members", "view_sensitive"],
  associates: ["update", "delete", "manage_links"],
  associate_registrations: ["create", "update", "delete"],
  board: ["create", "update", "delete"],
  songs: ["create", "update", "delete"],
  patrimony: ["create", "update", "delete"],
  instruments: ["create", "update", "delete"],
  notifications: ["create"],
  games: ["update"],
  homepage: ["update"],
  blogpage: ["update"],
  documents: ["create", "update", "delete"],
  document_templates: ["create", "update", "delete", "publish"],
  privacy: ["create", "update", "delete"],
  polls: ["create", "update", "delete", "close", "publish_results"],
  internal_agenda: ["create", "update", "delete"],
  enrollments: ["create", "update", "delete"],
  enrollment_documents: ["create", "update", "delete"],
  whatsapp: ["create"],
  community_stories: ["update", "approve", "publish"],
};

const SCREEN_ORDER = Object.keys(SCREEN_ACTIONS) as Resource[];
const ENTITY_ORDER = Object.keys(ENTITY_ACTIONS) as Resource[];

function describeResource(
  id: Resource,
  copy: Partial<Record<Resource, { label: string; hint: string }>>,
): { label: string; hint: string } {
  const domain = DOMAINS.find((item) => item.id === id);
  const extra = copy[id];
  return {
    label: extra?.label ?? domain?.label ?? id,
    hint: extra?.hint ?? domain?.description ?? "",
  };
}

function catalogResource(
  id: Resource,
  actions: Action[],
  copy: Partial<Record<Resource, { label: string; hint: string }>>,
): CatalogResource {
  const described = describeResource(id, copy);
  return {
    resource: id,
    label: described.label,
    hint: described.hint,
    actions: actions.map((action) => ({ action, label: ACTION_LABEL[action] })),
  };
}

export function allPermissionKeys(): string[] {
  const keys = new Set<string>();
  for (const source of [SCREEN_ACTIONS, ENTITY_ACTIONS]) {
    for (const [resource, actions] of Object.entries(source)) {
      for (const action of actions ?? []) keys.add(`${resource}:${action}`);
    }
  }
  return [...keys];
}

/** Recursos cobertos pelo catálogo local (telas e/ou entidades). */
export function cataloguedResources(): Resource[] {
  const ids = new Set<Resource>([
    ...(Object.keys(SCREEN_ACTIONS) as Resource[]),
    ...(Object.keys(ENTITY_ACTIONS) as Resource[]),
  ]);
  return RESOURCES.filter((resource) => ids.has(resource));
}

/**
 * Recursos de `RESOURCES` que ainda não entraram no catálogo.
 * Novos CRUDs/telas devem ser registrados em SCREEN_ACTIONS / ENTITY_ACTIONS
 * (e no `PermissionCatalog` da API) antes de liberar na gestão de papéis.
 */
export function uncataloguedResources(): Resource[] {
  const covered = new Set(cataloguedResources());
  return RESOURCES.filter((resource) => !covered.has(resource));
}

export function buildRolesCatalog(): RolesCatalogGroup[] {
  return [
    {
      id: "screens",
      label: "Telas",
      resources: SCREEN_ORDER.map((id) =>
        catalogResource(id, SCREEN_ACTIONS[id] ?? [], SCREEN_COPY),
      ),
    },
    {
      id: "entities",
      label: "Entidades",
      resources: ENTITY_ORDER.map((id) =>
        catalogResource(id, ENTITY_ACTIONS[id] ?? [], ENTITY_COPY),
      ),
    },
  ];
}

export function defaultPermissionsForCode(code: string): string[] {
  if (code === "admin") return allPermissionKeys();
  const fromMatrix = permissionKeysForRole(code);
  if (fromMatrix.length > 0) return fromMatrix;
  return [];
}
