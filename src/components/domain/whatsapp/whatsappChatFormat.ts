export function formatWhatsAppTimestamp(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) {
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function deliveryStatusLabel(status: string | null): string {
  if (!status) return "";
  switch (status) {
    case "accepted":
      return "Enviada";
    case "sent":
      return "Enviada";
    case "delivered":
      return "Entregue";
    case "read":
      return "Lida";
    case "dry_run":
      return "Simulação";
    case "failed":
      return "Falhou";
    default:
      return status;
  }
}