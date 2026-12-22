import { describe, expect, it } from "vitest";

import type { SessionUser } from "@/contexts/AuthContext";
import {
  buildProfileFormFromSession,
  profileCorrectionLoadKey,
} from "./profileSessionForm";

describe("profileSessionForm", () => {
  it("mescla dados da pessoa com fallback no espelho legado document", () => {
    const user = {
      id: 1,
      username: "amigo",
      name: "Maria Silva",
      roles: ["amigos"],
      personId: 9,
      isActive: true,
      email: "maria@example.com",
      phone: "35999999999",
    } as SessionUser;
    const form = buildProfileFormFromSession(user, {
      birthDate: "1992-03-15",
      cpf: "52998224725",
      document: { type: "rg", number: "MG1234567" },
      street: "Rua A",
      city: "Luminárias",
    });
    expect(form.birthDate).toBe("1992-03-15");
    expect(form.cpf.replace(/\D/g, "")).toBe("52998224725");
    expect(form.rg.replace(/[^A-Za-z0-9]/g, "")).toBe("MG1234567");
    expect(form.street).toBe("Rua A");
  });

  it("gera chave estável de carga para evitar loop na sessão", () => {
    const user = {
      id: 3,
      approvalStatus: "awaiting_approval",
      signupPendencyMessage: "Revise o RG",
    } as SessionUser;
    expect(profileCorrectionLoadKey(user)).toBe(
      "3|awaiting_approval|Revise o RG",
    );
  });
});