import type { Action, Resource } from "@/core/auth/permissions";

export interface DomainDefinition {
  id: Resource;
  label: string;
  description: string;
  path: string;
  icon: string;
  apiResource: string;
  navGroup: "public" | "management";
  /** Subseção no menu Gestão (ex.: Secretaria). */
  navSection?: "secretaria";
  public?: boolean;
}

export const DOMAINS: DomainDefinition[] = [
  {
    id: "portal",
    label: "Portal",
    description: "Páginas institucionais visíveis sem login.",
    path: "/",
    icon: "home",
    apiResource: "media",
    navGroup: "public",
    public: true,
  },
  {
    id: "community_stories",
    label: "Relatos da comunidade",
    description: "Curadoria de relatos enviados pelo público.",
    path: "/gestao/communityStories",
    icon: "record_voice_over",
    apiResource: "community_stories",
    navGroup: "management",
  },
  {
    id: "media",
    label: "Posts do blog",
    description:
      "Criar e editar posts do blog, com texto, fotos, vídeos e áudios.",
    path: "/gestao/midias",
    icon: "article",
    apiResource: "media",
    navGroup: "management",
  },
  {
    id: "users",
    label: "Usuários",
    description:
      "Contas de acesso. O vínculo com papéis é feito pelo administrador.",
    path: "/gestao/usuarios",
    icon: "manage_accounts",
    apiResource: "users",
    navGroup: "management",
  },
  {
    id: "people",
    label: "Alunos e músicos",
    description:
      "Pessoas da banda. Uma pessoa pode ser aluna, músico ou os dois.",
    path: "/gestao/pessoas",
    icon: "groups",
    apiResource: "people",
    navGroup: "management",
  },
  {
    id: "associates",
    label: "Associados",
    description:
      "Sócios da associação: categorias, inscrição e links para atualizar dados.",
    path: "/gestao/associados",
    icon: "badge",
    apiResource: "associates",
    navGroup: "management",
  },
  {
    id: "board",
    label: "Diretoria",
    description:
      "Cargos da diretoria e conselho fiscal. Exige CPF e RG da pessoa.",
    path: "/gestao/diretoria",
    icon: "account_balance",
    apiResource: "board-members",
    navGroup: "management",
  },
  {
    id: "songs",
    label: "Músicas",
    description:
      "Repertório e partituras. Música pública vale para quem está logado; a privada depende do papel.",
    path: "/gestao/musicas",
    icon: "library_music",
    apiResource: "songs",
    navGroup: "management",
  },
  {
    id: "patrimony",
    label: "Patrimônio",
    description: "Bens da associação, incluindo instrumentos.",
    path: "/gestao/patrimonio",
    icon: "inventory_2",
    apiResource: "patrimony",
    navGroup: "management",
  },
  {
    id: "instruments",
    label: "Instrumentos",
    description:
      "Catálogo do que se toca: nome, família, afinação e tessitura. A peça física fica no patrimônio.",
    path: "/gestao/instrumentos",
    icon: "music_note",
    apiResource: "instruments",
    navGroup: "management",
  },
  {
    id: "blogpage",
    label: "Organização do blog",
    description:
      "Ordem dos posts e seções da página pública. Somente administradores.",
    path: "/gestao/blog",
    icon: "view_agenda",
    apiResource: "blogpage",
    navGroup: "management",
  },
  {
    id: "homepage",
    label: "Página inicial",
    description:
      "Textos, seções e ordem da home pública. Somente administradores.",
    path: "/gestao/home",
    icon: "web",
    apiResource: "homepage",
    navGroup: "management",
  },
  {
    id: "games_catalog",
    label: "Gestão de jogos",
    description: "Categorias e jogos educativos; visibilidade por perfil.",
    path: "/gestao/jogos",
    icon: "sports_esports",
    apiResource: "games",
    navGroup: "management",
  },
  {
    id: "privacy",
    label: "Privacidade",
    description:
      "Solicitações LGPD, consentimentos e canal de titulares.",
    path: "/gestao/privacidade",
    icon: "shield",
    apiResource: "privacy",
    navGroup: "management",
    navSection: "secretaria",
  },
  {
    id: "documents",
    label: "Documentos e arquivos",
    description:
      "Memorandos, convocações e demais arquivos da secretaria em rascunho.",
    path: "/gestao/secretaria/documentos",
    icon: "folder_shared",
    apiResource: "documents",
    navGroup: "management",
    navSection: "secretaria",
  },
  {
    id: "polls",
    label: "Enquetes",
    description: "Votações com audiência, notificação e resultados controlados.",
    path: "/gestao/secretaria/enquetes",
    icon: "ballot",
    apiResource: "polls",
    navGroup: "management",
    navSection: "secretaria",
  },
  {
    id: "internal_agenda",
    label: "Agenda e eventos",
    description:
      "Convocações, reuniões e itens da secretaria com participantes, documentos e enquetes.",
    path: "/gestao/secretaria/agenda-interna",
    icon: "groups",
    apiResource: "internal_agenda",
    navGroup: "management",
    navSection: "secretaria",
  },
  {
    id: "enrollments",
    label: "Matrículas",
    description:
      "Rascunhos, efetivação e documentos jurídicos da matrícula na secretaria.",
    path: "/gestao/secretaria/matriculas",
    icon: "how_to_reg",
    apiResource: "enrollments",
    navGroup: "management",
    navSection: "secretaria",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    description:
      "Canal da Cloud API: webhook, testes de envio e conferência dos eventos recebidos.",
    path: "/gestao/secretaria/whatsapp",
    icon: "chat",
    apiResource: "whatsapp",
    navGroup: "management",
    navSection: "secretaria",
  },
];

export function getDomain(id: Resource): DomainDefinition {
  if (id === "study") {
    return {
      id: "study",
      label: "Estudo",
      description: "Treino com partitura e MIDI.",
      path: "/study",
      icon: "school",
      apiResource: "songs",
      navGroup: "management",
    };
  }
  if (id === "games") {
    return {
      id: "games",
      label: "Jogos",
      description: "Jogos leves para reforçar leitura, ritmo e teoria musical.",
      path: "/jogos",
      icon: "sports_esports",
      apiResource: "games",
      navGroup: "management",
    };
  }
  if (id === "enrollment_documents") {
    return {
      id: "enrollment_documents",
      label: "Documentos matrícula",
      description:
        "Catálogo de documentos exigidos na efetivação da matrícula.",
      path: "/gestao/secretaria/matriculas",
      icon: "description",
      apiResource: "enrollments",
      navGroup: "management",
      navSection: "secretaria",
    };
  }
  const domain = DOMAINS.find((item) => item.id === id);
  if (!domain) {
    throw new Error(`Domínio não registrado: ${id}`);
  }
  return domain;
}

export const MANAGEMENT_WRITE_ACTIONS: Action[] = [
  "create",
  "update",
  "delete",
];
