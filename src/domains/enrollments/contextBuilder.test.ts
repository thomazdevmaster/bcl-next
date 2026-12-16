import { describe, expect, it } from "vitest";

import { ENROLLMENT_EMPTY_PAYLOAD } from "./defaults";
import {
  buildEnrollmentContext,
  flattenEnrollmentFormValues,
} from "./contextBuilder";

describe("buildEnrollmentContext", () => {
  it("mapsEnrollmentPayloadToTemplateKeys", () => {
    const context = buildEnrollmentContext({
      ...ENROLLMENT_EMPTY_PAYLOAD,
      fullName: "João Pedro Lima",
      birthDate: "2016-03-02",
      phone: "35988887777",
      cpf: "00000000000",
      guardianRelationship: "pai",
      guardian: {
        fullName: "Carlos Lima",
        birthDate: "1980-01-01",
        phone: "35977776666",
        email: "carlos@example.com",
      },
      musician: {
        ...ENROLLMENT_EMPTY_PAYLOAD.musician,
        section: "Metais",
        experience: "from_1_to_3",
        defaultVoice: "2",
      },
      street: "Rua das Flores",
      addressNumber: "120",
      neighborhood: "Centro",
      city: "Luminárias",
      state: "MG",
      postalCode: "37240-000",
    },
    { instrumentName: "Trompete" },
  );

    expect(context.aluno.nomeCompleto).toBe("João Pedro Lima");
    expect(context.aluno.dataNascimento).toBe("02/03/2016");
    expect(context.aluno.logradouro).toBe("Rua das Flores");
    expect(context.aluno.numeroResidencia).toBe("120");
    expect(context.aluno.bairro).toBe("Centro");
    expect(context.aluno_instrumentoInteresse).toBe("Trompete");
    expect(context.menor_de_idade).toBe(true);
    expect(context.responsavel.nome).toBe("Carlos Lima");
    expect(context.musico.naipe).toBe("Metais");

    const formValues = flattenEnrollmentFormValues(context);
    expect(formValues["aluno.nome"]).toBe("João Pedro Lima");
    expect(formValues["aluno.logradouro"]).toBe("Rua das Flores");
    expect(formValues.aluno_instrumentoInteresse).toBe("Trompete");
    expect(formValues.menor_de_idade).toBe(true);
  });
});
