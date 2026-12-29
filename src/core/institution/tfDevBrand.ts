/**
 * Marca TF-Dev (pacote `tfDev` — itens 1 e 2, PNG fundo escuro/claro).
 * Arquivos em `public/branding/tf-dev/`.
 */
export const TF_DEV_LINKEDIN_URL =
  "https://www.linkedin.com/in/thomaz-flanklin-dev/" as const;

export const TF_DEV_GITHUB_URL = "https://github.com/thomazdevmaster" as const;

export const TF_DEV_DISPLAY_NAME = "TF-Dev — Software Solutions" as const;

export const TF_DEV_LOGO = {
  dark: "/branding/tf-dev/logo-fundo-escuro.png",
  light: "/branding/tf-dev/logo-fundo-claro.png",
} as const;

/** Dimensões dos PNG recortados (conteúdo até a borda; fundo claro/escuro faz parte do arquivo). */
export const TF_DEV_LOGO_NATURAL_SIZE = { width: 500, height: 130 } as const;

/** Layout do rodapé: props do `next/image` + CSS alinhados (evita caixa 824×226 no HTML). */
const FOOTER_DISPLAY_WIDTH_PX = 200; /* ~20rem @ 16px — ajuste aqui o tamanho no rodapé */

export const TF_DEV_FOOTER_LOGO_LAYOUT = {
  widthPx: FOOTER_DISPLAY_WIDTH_PX,
  heightPx: Math.round(
    (FOOTER_DISPLAY_WIDTH_PX * TF_DEV_LOGO_NATURAL_SIZE.height) /
      TF_DEV_LOGO_NATURAL_SIZE.width,
  ),
  sizes: "(max-width: 640px) 92vw, 20rem",
  widthCss: "min(92vw, 20rem)",
} as const;

export const TF_DEV_LOGO_ALT =
  "TF-Dev — thomazFranklinDev Software Solutions";