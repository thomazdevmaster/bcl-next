import { describe, expect, it } from "vitest";

import {
  formatSocialFeedDate,
  parsePortalSocialFeeds,
} from "@/domains/social/types";

describe("parsePortalSocialFeeds", () => {
  it("normalizesNetworkPayloadAndLimitsItems", () => {
    const document = parsePortalSocialFeeds({
      fetchedAt: "2026-03-29T12:00:00Z",
      networks: {
        youtube: {
          status: "ok",
          profileUrl: "https://youtube.com/@bcl",
          items: [
            {
              id: "1",
              title: "Um",
              publishedAt: "2026-01-01",
              url: "https://youtube.com/1",
              thumbnailUrl: "",
            },
            {
              id: "2",
              title: "Dois",
              publishedAt: "2026-01-02",
              url: "https://youtube.com/2",
              thumbnailUrl: "",
            },
            {
              id: "3",
              title: "Três",
              publishedAt: "2026-01-03",
              url: "https://youtube.com/3",
              thumbnailUrl: "",
            },
            {
              id: "4",
              title: "Quatro",
              publishedAt: "2026-01-04",
              url: "https://youtube.com/4",
              thumbnailUrl: "",
            },
          ],
        },
      },
    });

    expect(document.networks.youtube?.items).toHaveLength(3);
    expect(document.networks.youtube?.items[0]?.id).toBe("1");
  });
});

describe("formatSocialFeedDate", () => {
  it("formatsIsoDatesInPtBr", () => {
    expect(formatSocialFeedDate("2026-03-10T12:00:00Z")).toBe(
      "10 de mar. de 2026",
    );
  });
});