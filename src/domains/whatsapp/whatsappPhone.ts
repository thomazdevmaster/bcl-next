import { phoneDigits } from "@/lib/formatPhone";

export function whatsAppDestinationDigits(phone: string): string | null {
  const digits = phoneDigits(phone);
  if (!digits) return null;
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return digits;
  }
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return null;
}
