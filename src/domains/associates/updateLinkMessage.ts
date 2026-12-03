import { phoneDigits } from "@/lib/formatPhone";

/** Prazo do link no fuso de Brasília, para colar na mensagem ao associado. */
export function formatAssociateUpdateDeadline(iso: string): string {
  const date = new Date(iso);
  const datePart = date.toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${datePart} às ${timePart}`;
}

export function buildAssociateUpdateLinkMessage(input: {
  firstName: string;
  deadlineIso: string;
  url: string;
}): string {
  const nome = input.firstName.trim();
  const prazo = formatAssociateUpdateDeadline(input.deadlineIso);
  const url = input.url.trim();

  return `Olá, ${nome}!

Você tem dados a serem confirmados, validados ou alterados no seu cadastro como associado da Escola Luminense de Música / Banda Carmelitana Luminarense.

Por gentileza, acesse o link a seguir, você tem até ${prazo}, para realizar as atualizações necessárias. 

*_Caso tenha dúvidas, entre em contato com a secretaria._*

${url}

Caso não seja você, favor desconsiderar esta mensagem.

Atenciosamente,
*Secretaria da Escola Luminarense de Música*`;

}

export function whatsAppDigitsForAssociate(
  phone?: string | null,
): string | null {
  const digits = phoneDigits(String(phone ?? ""));
  if (!digits) return null;
  if (digits.length >= 12 && digits.startsWith("55")) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return null;
}

export function buildAssociateUpdateWhatsAppUrl(
  phone: string | null | undefined,
  message: string,
): string | null {
  const digits = whatsAppDigitsForAssociate(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}