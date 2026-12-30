import { describe, expect, it } from "vitest";

import {
  canAnalyzeCommunityStory,
  canDeleteCommunityStory,
  canViewCommunityStoryInGestao,
} from "./gestaoActions";

describe("gestaoActions", () => {
  it("define analisar e ver conforme status", () => {
    expect(canAnalyzeCommunityStory("submitted")).toBe(true);
    expect(canAnalyzeCommunityStory("published")).toBe(false);
    expect(canViewCommunityStoryInGestao("published")).toBe(true);
    expect(canViewCommunityStoryInGestao("revision_requested")).toBe(true);
    expect(canViewCommunityStoryInGestao("in_curation")).toBe(false);
  });

  it("define exclusão para admin ou rejeitados", () => {
    expect(canDeleteCommunityStory("rejected", false)).toBe(true);
    expect(canDeleteCommunityStory("submitted", false)).toBe(false);
    expect(canDeleteCommunityStory("submitted", true)).toBe(true);
  });
});