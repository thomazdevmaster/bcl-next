import { describe, expect, it } from "vitest";

import {
  NOTIFICATION_TYPES,
  NOTIFICATION_TYPE_LABELS,
  notificationTypeLabel,
} from "./types";

describe("notification type labels", () => {
  it("usa categorias curtas para aviso, enquete e documento", () => {
    expect(NOTIFICATION_TYPE_LABELS.admin_message).toBe("Aviso");
    expect(NOTIFICATION_TYPE_LABELS.board_message).toBe("Aviso");
    expect(NOTIFICATION_TYPE_LABELS.poll_published).toBe("Enquete");
    expect(NOTIFICATION_TYPE_LABELS.poll_results_available).toBe("Enquete");
    expect(NOTIFICATION_TYPE_LABELS.document_file).toBe("Documento");
  });

  it("cobre todos os tipos conhecidos", () => {
    for (const type of NOTIFICATION_TYPES) {
      expect(NOTIFICATION_TYPE_LABELS[type].trim().length).toBeGreaterThan(0);
      expect(notificationTypeLabel(type)).toBe(NOTIFICATION_TYPE_LABELS[type]);
    }
  });

  it("faz fallback para Aviso em tipo desconhecido", () => {
    expect(notificationTypeLabel("tipo_inventado")).toBe("Aviso");
    expect(notificationTypeLabel(null)).toBe("Aviso");
  });
});
