"use client";

import type { SocialSection } from "@/domains/homepage/types";
import type {
  PortalSocialFeedsDocument,
  SocialFeedNetworkKey,
  SocialFeedItem,
  SocialNetworkFeed,
} from "@/domains/social/types";
import { formatSocialFeedDate } from "@/domains/social/types";
import type { FeedLoadStatus } from "@/lib/publicPortal";
import { PublicSectionHeading } from "@/components/public/PublicSectionHeading";

const NETWORK_ORDER: SocialFeedNetworkKey[] = [
  "youtube",
  "facebook",
  "instagram",
];

interface SocialFeedSectionProps {
  section: SocialSection;
  feeds: PortalSocialFeedsDocument;
  feedStatus: FeedLoadStatus;
  className: string;
}

export function SocialFeedSection({
  section,
  feeds,
  feedStatus,
  className,
}: SocialFeedSectionProps) {
  const blocks = NETWORK_ORDER.flatMap((networkKey) => {
    const config = section[networkKey];
    if (!config.enabled) return [];
    return [{ networkKey, config }];
  });

  if (blocks.length === 0) return null;

  const visibleBlocks = blocks.filter(({ networkKey, config }) => {
    if (feedStatus === "loading") return true;
    const network = feeds.networks[networkKey];
    if (!network) {
      return !config.hideWhenEmpty;
    }
    if (
      (network.status === "error" ||
        network.status === "disabled" ||
        network.status === "empty" ||
        network.items.length === 0) &&
      config.hideWhenEmpty
    ) {
      return false;
    }
    return true;
  });

  if (visibleBlocks.length === 0 && feedStatus !== "loading") {
    return null;
  }

  return (
    <section data-home-section="social" className={className}>
      <PublicSectionHeading
        title={section.title}
        description={section.description}
      />
      <div className="space-y-10">
        {(feedStatus === "loading" ? blocks : visibleBlocks).map(
          ({ networkKey, config }) => (
            <SocialNetworkBlock
              key={networkKey}
              networkKey={networkKey}
              configTitle={config.title}
              linkLabel={config.linkLabel}
              loading={feedStatus === "loading"}
              network={feeds.networks[networkKey]}
              hideWhenEmpty={config.hideWhenEmpty}
            />
          ),
        )}
      </div>
    </section>
  );
}

function SocialNetworkBlock({
  networkKey,
  configTitle,
  linkLabel,
  loading,
  network,
  hideWhenEmpty,
}: {
  networkKey: SocialFeedNetworkKey;
  configTitle: string;
  linkLabel: string;
  loading: boolean;
  network: SocialNetworkFeed | undefined;
  hideWhenEmpty: boolean;
}) {
  if (
    !loading &&
    hideWhenEmpty &&
    (!network ||
      network.status === "error" ||
      network.status === "disabled" ||
      network.items.length === 0)
  ) {
    return null;
  }

  const profileUrl = network?.profileUrl ?? "";
  const items = network?.items ?? [];

  return (
    <div data-home-social-network={networkKey}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h3 className="m-0 text-xl font-semibold text-[var(--foreground)]">
          {configTitle}
        </h3>
        {profileUrl ? (
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--color-brand-strong)] no-underline hover:underline"
          >
            {linkLabel}
            <span className="material-icons text-lg" aria-hidden>
              open_in_new
            </span>
          </a>
        ) : null}
      </div>
      {loading ? (
        <p
          role="status"
          className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--muted)]"
        >
          Carregando publicações…
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <p className="text-[var(--muted)]">
            Nenhuma publicação disponível no momento.
          </p>
        </div>
      ) : (
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 min-[701px]:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <SocialFeedCard item={item} networkLabel={configTitle} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SocialFeedCard({
  item,
  networkLabel,
}: {
  item: SocialFeedItem;
  networkLabel: string;
}) {
  const formattedDate = formatSocialFeedDate(item.publishedAt);

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full min-h-[44px] flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] no-underline shadow-[var(--shadow-soft)] transition hover:border-[var(--color-brand)]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--muted)]/20">
        {item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--muted)]">
            <span className="material-icons text-4xl" aria-hidden>
              image
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 py-4">
        <p className="m-0 line-clamp-3 text-sm font-semibold leading-snug">
          {item.title}
        </p>
        {formattedDate ? (
          <p className="m-0 mt-auto text-xs text-[var(--muted)]">
            <time dateTime={item.publishedAt}>{formattedDate}</time>
          </p>
        ) : null}
        <span className="sr-only">Abrir no {networkLabel}</span>
      </div>
    </a>
  );
}