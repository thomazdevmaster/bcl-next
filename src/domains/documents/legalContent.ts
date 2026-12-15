export type LegalPageDefinition = {
  path: string;
  title: string;
  documentCode: string;
  draftIntro: string;
};

export const LEGAL_PAGES: LegalPageDefinition[] = [
  {
    path: "/privacidade",
    title: "Política de Privacidade",
    documentCode: "DOC-01",
    draftIntro:
      "Este texto provisório descreve como a Banda Carmelitana Luminarense trata dados pessoais no portal, em linha com a LGPD. A versão definitiva será publicada após validação jurídica.",
  },
  {
    path: "/privacidade/menores",
    title: "Privacidade de crianças e adolescentes",
    documentCode: "DOC-02",
    draftIntro:
      "Orientações sobre coleta e uso de dados de menores vinculados à banda, com papel dos responsáveis legais.",
  },
  {
    path: "/termos",
    title: "Termos de Uso do Portal",
    documentCode: "DOC-03",
    draftIntro:
      "Regras de uso do portal, contas, conteúdos e responsabilidades dos usuários.",
  },
  {
    path: "/conduta",
    title: "Código de Conduta Digital",
    documentCode: "DOC-07",
    draftIntro:
      "Expectativas de respeito, segurança e convivência nas ferramentas digitais da banda.",
  },
  {
    path: "/retencao",
    title: "Política de Retenção e Eliminação de Dados",
    documentCode: "DOC-09",
    draftIntro:
      "Prazos e critérios para guarda e descarte de registros administrativos e pedagógicos.",
  },
  {
    path: "/direitos-autorais",
    title: "Direitos Autorais e Licenciamento Musical",
    documentCode: "DOC-10",
    draftIntro:
      "Uso de obras, arranjos, partituras e gravações ligadas às atividades da banda.",
  },
];

export const COOKIES_PAGE = {
  path: "/cookies",
  title: "Política de Cookies",
  documentCode: "DOC-01",
  draftIntro:
    "Explicação sobre cookies essenciais, preferências e métricas no portal público. Quando houver documento publicado na API, ele substituirá este rascunho.",
};

export function legalPageByPath(path: string): LegalPageDefinition | undefined {
  if (path === COOKIES_PAGE.path) {
    return COOKIES_PAGE;
  }
  return LEGAL_PAGES.find((page) => page.path === path);
}

const LEGAL_PAGES_BY_CODE = new Map<string, LegalPageDefinition>();
for (const page of [...LEGAL_PAGES, COOKIES_PAGE]) {
  const code = page.documentCode.trim().toUpperCase();
  if (!LEGAL_PAGES_BY_CODE.has(code)) {
    LEGAL_PAGES_BY_CODE.set(code, page);
  }
}

/** Rota pública do rodapé para um código (ex.: DOC-03 → /termos). */
export function legalPortalPathForDocumentCode(
  documentCode: string,
): string | undefined {
  const code = documentCode.trim().toUpperCase();
  return LEGAL_PAGES_BY_CODE.get(code)?.path;
}