import { describe, expect, it } from "vitest";

import {
  buildAssociateUpdateLinkUrl,
  resolveAssociateUpdateLinkUrl,
} from "./updateLinkUrl";

describe("buildAssociateUpdateLinkUrl", () => {
  it("monta a URL com a origem do site e o token", () => {
    expect(
      buildAssociateUpdateLinkUrl("abc/def", "https://www.bandacarmelitana.org/"),
    ).toBe(
      "https://www.bandacarmelitana.org/associado/atualizar/abc%2Fdef",
    );
  });
});

describe("resolveAssociateUpdateLinkUrl", () => {
  it("usa o token com a origem atual quando disponível", () => {
    expect(
      resolveAssociateUpdateLinkUrl(
        {
          token: "tok-1",
          url: "http://localhost:3000/associado/atualizar/tok-1",
        },
        "https://www.bandacarmelitana.org",
      ),
    ).toBe(
      "https://www.bandacarmelitana.org/associado/atualizar/tok-1",
    );
  });

  it("reescreve URL de loopback quando não há token", () => {
    expect(
      resolveAssociateUpdateLinkUrl(
        { url: "http://127.0.0.1:3000/associado/atualizar/tok-2" },
        "https://www.bandacarmelitana.org",
      ),
    ).toBe(
      "https://www.bandacarmelitana.org/associado/atualizar/tok-2",
    );
  });

  it("mantém URL absoluta não-local da API", () => {
    expect(
      resolveAssociateUpdateLinkUrl(
        {
          url: "https://www.bandacarmelitana.org/associado/atualizar/tok-3",
        },
        "http://localhost:3000",
      ),
    ).toBe("https://www.bandacarmelitana.org/associado/atualizar/tok-3");
  });

  it("retorna null sem token nem url", () => {
    expect(resolveAssociateUpdateLinkUrl({}, "https://www.bandacarmelitana.org")).toBeNull();
  });
});
