import { describe, expect, it } from "vitest";

import { allowsLocalApiImages, apiFileImagePatterns } from "./apiFileImagePatterns";

describe("allowsLocalApiImages", () => {
  it("allows the local API and keeps a public host blocked", () => {
    expect(allowsLocalApiImages()).toBe(true);
    expect(allowsLocalApiImages("http://localhost:8080")).toBe(true);
    expect(allowsLocalApiImages("http://192.168.0.20:8080")).toBe(true);
    expect(allowsLocalApiImages("https://api.bandacarmelitana.org")).toBe(false);
    expect(allowsLocalApiImages("not a url")).toBe(false);
  });
});

describe("apiFileImagePatterns", () => {
  it("adds the configured public API host", () => {
    const patterns = apiFileImagePatterns("https://api.bandacarmelitana.org");
    expect(patterns?.some((pattern) => pattern.hostname === "api.bandacarmelitana.org" && pattern.protocol === "https")).toBe(true);
  });

  it("adds configured local API port for next/image", () => {
    const patterns = apiFileImagePatterns("http://localhost:8089");
    expect(
      patterns?.some(
        (pattern) =>
          pattern.hostname === "localhost" &&
          pattern.port === "8089" &&
          pattern.pathname === "/files/**",
      ),
    ).toBe(true);
    expect(
      patterns?.some(
        (pattern) =>
          pattern.hostname === "127.0.0.1" && pattern.port === "8089",
      ),
    ).toBe(true);
  });

  it("in development allows prod file URLs when API local (dump de prod)", () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";
    try {
      const patterns = apiFileImagePatterns("http://127.0.0.1:8080");
      expect(
        patterns?.some(
          (pattern) =>
            pattern.hostname === "api.bandacarmelitana.org" &&
            pattern.protocol === "https" &&
            pattern.pathname === "/files/**",
        ),
      ).toBe(true);
    } finally {
      process.env.NODE_ENV = previous;
    }
  });
});
