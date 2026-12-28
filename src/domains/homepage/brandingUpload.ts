/** Alinhado ao limite da API (`FileService.MAX_BYTES`). */
export const PORTAL_BRANDING_UPLOAD_MAX_BYTES = 25 * 1024 * 1024;

export type PortalBrandingImageSpec = {
  id: "appIcon" | "cover";
  label: string;
  minWidth: number;
  minHeight: number;
  maxBytes: number;
  accept: string;
  aspectHint: string;
};

export const PORTAL_APP_ICON_UPLOAD_SPEC: PortalBrandingImageSpec = {
  id: "appIcon",
  label: "ícone do atalho",
  minWidth: 512,
  minHeight: 512,
  maxBytes: PORTAL_BRANDING_UPLOAD_MAX_BYTES,
  accept: "image/png,image/jpeg",
  aspectHint: "formato quadrado (1:1)",
};

export const PORTAL_COVER_UPLOAD_SPEC: PortalBrandingImageSpec = {
  id: "cover",
  label: "capa do portal",
  minWidth: 1200,
  minHeight: 675,
  maxBytes: PORTAL_BRANDING_UPLOAD_MAX_BYTES,
  accept: "image/png,image/jpeg,image/webp",
  aspectHint: "paisagem (16:9 recomendado)",
};

export function formatPortalBrandingMaxSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1 && Number.isInteger(mb)) return `${mb} MB`;
  if (mb >= 1) return `${mb.toFixed(1).replace(".", ",")} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export function portalBrandingUploadRequirements(
  spec: PortalBrandingImageSpec,
): string {
  return `PNG, JPEG ou WebP · mínimo ${spec.minWidth}×${spec.minHeight} px · ${spec.aspectHint} · até ${formatPortalBrandingMaxSize(spec.maxBytes)}`;
}

export type ImageDimensions = { width: number; height: number };

export function validatePortalBrandingFileBasics(
  file: File,
  spec: PortalBrandingImageSpec,
): string | null {
  if (file.size <= 0) return "Envie um arquivo de imagem.";
  if (file.size > spec.maxBytes) {
    return `O arquivo passa de ${formatPortalBrandingMaxSize(spec.maxBytes)}.`;
  }
  const allowedTypes = spec.accept
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const matches = allowedTypes.some((mime) => {
    if (mime.endsWith("/*")) {
      return file.type.startsWith(mime.slice(0, -1));
    }
    return file.type === mime;
  });
  if (!matches) {
    return spec.id === "appIcon"
      ? "Use PNG ou JPEG no ícone do atalho."
      : "Use PNG, JPEG ou WebP.";
  }
  return null;
}

export function validatePortalBrandingImageDimensions(
  dimensions: ImageDimensions,
  spec: PortalBrandingImageSpec,
): string | null {
  if (dimensions.width < spec.minWidth || dimensions.height < spec.minHeight) {
    return `A imagem precisa ter pelo menos ${spec.minWidth}×${spec.minHeight} px (enviado: ${dimensions.width}×${dimensions.height}).`;
  }
  if (spec.id === "appIcon") {
    const ratio = dimensions.width / dimensions.height;
    if (ratio < 0.9 || ratio > 1.1) {
      return "O ícone do atalho precisa ser quadrado (largura e altura iguais).";
    }
  }
  return null;
}

export function readImageDimensions(file: File): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Não foi possível ler a imagem enviada."));
    };
    image.src = objectUrl;
  });
}

export async function validatePortalBrandingImageFile(
  file: File,
  spec: PortalBrandingImageSpec,
): Promise<void> {
  const basics = validatePortalBrandingFileBasics(file, spec);
  if (basics) throw new Error(basics);
  const dimensions = await readImageDimensions(file);
  const dimensionError = validatePortalBrandingImageDimensions(dimensions, spec);
  if (dimensionError) throw new Error(dimensionError);
}