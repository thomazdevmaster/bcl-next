export type SocialFeedNetworkKey = "youtube" | "facebook" | "instagram";

export type SocialFeedNetworkStatus =
  | "ok"
  | "empty"
  | "error"
  | "disabled";

export interface SocialFeedItem {
  id: string;
  title: string;
  publishedAt: string;
  url: string;
  thumbnailUrl: string;
}

export interface SocialNetworkFeed {
  status: SocialFeedNetworkStatus;
  profileUrl: string;
  items: SocialFeedItem[];
}

export interface PortalSocialFeedsDocument {
  fetchedAt: string;
  networks: Partial<Record<SocialFeedNetworkKey, SocialNetworkFeed>>;
}

const NETWORK_KEYS: SocialFeedNetworkKey[] = [
  "youtube",
  "facebook",
  "instagram",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function parseStatus(value: unknown): SocialFeedNetworkStatus {
  const status = asString(value);
  if (
    status === "ok" ||
    status === "empty" ||
    status === "error" ||
    status === "disabled"
  ) {
    return status;
  }
  return "error";
}

function parseItem(raw: unknown): SocialFeedItem | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  const url = asString(raw.url).trim();
  if (!id || !url) return null;
  return {
    id,
    title: asString(raw.title).trim() || "Publicação",
    publishedAt: asString(raw.publishedAt).trim(),
    url,
    thumbnailUrl: asString(raw.thumbnailUrl).trim(),
  };
}

function parseNetwork(raw: unknown): SocialNetworkFeed {
  if (!isRecord(raw)) {
    return { status: "error", profileUrl: "", items: [] };
  }
  const items = Array.isArray(raw.items)
    ? raw.items.flatMap((item) => {
        const parsed = parseItem(item);
        return parsed ? [parsed] : [];
      })
    : [];
  return {
    status: parseStatus(raw.status),
    profileUrl: asString(raw.profileUrl).trim(),
    items: items.slice(0, 3),
  };
}

export function parsePortalSocialFeeds(
  payload: unknown,
): PortalSocialFeedsDocument {
  const defaults: PortalSocialFeedsDocument = {
    fetchedAt: "",
    networks: {},
  };
  if (!isRecord(payload)) return defaults;

  const networksRaw = payload.networks;
  const networks: Partial<Record<SocialFeedNetworkKey, SocialNetworkFeed>> = {};
  if (isRecord(networksRaw)) {
    for (const key of NETWORK_KEYS) {
      networks[key] = parseNetwork(networksRaw[key]);
    }
  }

  return {
    fetchedAt: asString(payload.fetchedAt),
    networks,
  };
}

export function formatSocialFeedDate(publishedAt: string): string | null {
  const trimmed = publishedAt.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(
    date,
  );
}