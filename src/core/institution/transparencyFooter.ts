import { DEFAULT_INSTITUTION_CNPJ } from "@/domains/homepage/types";

/** Conteúdo institucional fixo do rodapé do portal (transparência + CNPJ). */
export const PORTAL_TRANSPARENCY_FOOTER = {
  title: "Transparência",
  body:
    "A Banda Carmelitana Luminarense mantém documentação pública: estatuto, prestação de contas, certidões e demais publicações institucionais.",
  cnpjLabel: "CNPJ",
  cnpj: DEFAULT_INSTITUTION_CNPJ,
  linkLabel: "Ver documentos de transparência",
  href: "/transparencia",
} as const;