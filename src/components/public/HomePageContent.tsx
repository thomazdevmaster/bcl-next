"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { CommunityStoriesEmptyIllustration } from "@/components/communityStories/CommunityStoriesEmptyIllustration";
import { CommunityStoryCard } from "@/components/communityStories/CommunityStoryCard";
import { BlogPostCard } from "@/components/public/BlogPostCard";
import { HomeDonationSection } from "@/components/public/HomeDonationSection";
import { PresentationEventCard } from "@/components/public/PresentationEventCard";
import { PublicSectionHeading } from "@/components/public/PublicSectionHeading";
import {
  defaultPortalBranding,
  portalBrandingRevision,
  resolvePortalCoverUrlPublic,
} from "@/domains/homepage/branding";
import type {
  HomeSection,
  HomepageDocument,
  TimelineSection,
} from "@/domains/homepage/types";
import type { PublicCommunityStory } from "@/domains/communityStories/types";
import type { MediaPost } from "@/domains/media/types";
import type { Presentation } from "@/domains/presentations/types";
import {
  type FeedLoadStatus,
  latestPublishedMediaPosts,
  upcomingPublicPresentations,
} from "@/lib/publicPortal";
import type { PortalSocialFeedsDocument } from "@/domains/social/types";
import { HomeAgendaTimeline } from "@/components/public/HomeAgendaTimeline";
import { SocialFeedSection } from "@/components/public/SocialFeedSection";
import { PortalBrandingImage } from "@/components/shared/PortalBrandingImage";

interface HomePageContentProps {
  document: HomepageDocument;
  events: Presentation[];
  posts: MediaPost[];
  communityStories: PublicCommunityStory[];
  socialFeeds: PortalSocialFeedsDocument;
  feedStatus: {
    events: FeedLoadStatus;
    blog: FeedLoadStatus;
    experiences: FeedLoadStatus;
    social: FeedLoadStatus;
  };
  isLoggedIn: boolean;
  showEditorLink: boolean;
  proposal?: string;
}

const LINK_ICONS = ["event", "article", "record_voice_over", "info"] as const;
const sectionClass = "mb-[42px] md:mb-16";
const fullWidthSectionClass = `${sectionClass} min-[961px]:col-span-full`;

const heroActionPrimaryClass =
  "btn-primary inline-flex min-h-11 w-full items-center justify-center gap-2 px-[18px] text-sm font-semibold text-[var(--color-ink)] no-underline hover:no-underline min-[701px]:w-auto min-[701px]:flex-[0_1_auto] min-[701px]:text-[0.875rem]";

const heroActionSecondaryClass =
  "btn-outline-secondary inline-flex min-h-11 w-full items-center justify-center gap-2 px-4 text-sm font-semibold no-underline hover:no-underline min-[701px]:w-auto min-[701px]:flex-[0_1_auto] bg-[color-mix(in_srgb,var(--card)_82%,transparent)] backdrop-blur-[2px] min-[701px]:bg-[color-mix(in_srgb,var(--card)_70%,transparent)]";

export function HomePageContent({
  document,
  events,
  posts,
  communityStories,
  socialFeeds,
  feedStatus,
  isLoggedIn,
  showEditorLink,
  proposal,
}: HomePageContentProps) {
  const router = useRouter();
  const visible = document.sections.filter((section) => section.enabled);
  const hero = visible.find((section) => section.type === "hero");
  const rest = visible.filter((section) => section.type !== "hero");
  const onCta = () => router.push(isLoggedIn ? "/gestao" : "/cadastro");
  const showDonationLink = visible.some(
    (section) => section.type === "donations",
  );
  const branding = document.branding ?? defaultPortalBranding();
  const heroCoverUrl = resolvePortalCoverUrlPublic(branding);
  const heroCoverRevision = portalBrandingRevision(branding);

  return (
    <div className="w-full pt-[30px] md:pt-9" data-proposal={proposal}>
      {hero ? (
        <HomeSectionBlock
          section={hero}
          heroCoverUrl={heroCoverUrl}
          heroCoverRevision={heroCoverRevision}
          events={events}
          posts={posts}
          communityStories={communityStories}
          socialFeeds={socialFeeds}
          feedStatus={feedStatus}
          isLoggedIn={isLoggedIn}
          onCta={onCta}
          showDonationLink={showDonationLink}
        />
      ) : null}

      <div
        data-home-content="true"
        className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-y-0 px-4 pb-[38px] md:px-[22px] md:pb-[58px] min-[961px]:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] min-[961px]:gap-x-6 min-[961px]:px-7"
      >
        {showEditorLink ? (
          <div className="col-span-full mb-4 flex justify-end">
            <Link
              href="/gestao/home"
              className="btn-outline-primary inline-flex min-h-11 items-center gap-2 px-4 text-sm"
            >
              <span className="material-icons text-lg" aria-hidden>
                edit
              </span>
              Editar página inicial
            </Link>
          </div>
        ) : null}
        {rest.map((section) => (
          <HomeSectionBlock
            key={section.type}
            section={section}
            events={events}
            posts={posts}
            communityStories={communityStories}
            socialFeeds={socialFeeds}
            feedStatus={feedStatus}
            isLoggedIn={isLoggedIn}
            onCta={onCta}
          />
        ))}
      </div>
    </div>
  );
}

function HomeSectionBlock({
  section,
  heroCoverUrl,
  heroCoverRevision = 0,
  events,
  posts,
  communityStories,
  socialFeeds,
  feedStatus,
  isLoggedIn,
  onCta,
  showDonationLink = false,
}: {
  section: HomeSection;
  heroCoverUrl?: string;
  heroCoverRevision?: number;
  events: Presentation[];
  posts: MediaPost[];
  communityStories: PublicCommunityStory[];
  socialFeeds: PortalSocialFeedsDocument;
  feedStatus: {
    events: FeedLoadStatus;
    blog: FeedLoadStatus;
    experiences: FeedLoadStatus;
    social: FeedLoadStatus;
  };
  isLoggedIn: boolean;
  onCta: () => void;
  showDonationLink?: boolean;
}) {
  if (section.type === "hero") {
    const agendaIndex = section.links.findIndex(
      (link) => link.href === "/agenda",
    );
    const primaryIndex = agendaIndex >= 0 ? agendaIndex : 0;

    return (
      <section
        id="portal-home-hero"
        data-home-section="hero"
        className="relative mb-[42px] w-full overflow-hidden border-b border-[var(--border)] transition-opacity duration-300 [html.portal-intro-pending_&]:pointer-events-none [html.portal-intro-pending_&]:opacity-0 [html.portal-intro-active_&]:pointer-events-none [html.portal-intro-active_&]:opacity-0 max-[700px]:flex max-[700px]:min-h-0 max-[700px]:flex-col max-[700px]:items-stretch min-[701px]:min-h-[min(430px,52vh)] min-[701px]:border-b-0"
        style={{ background: "var(--hero-bg)" }}
      >
        <div
          data-home-image="true"
          className="relative order-first min-h-[220px] w-full shrink-0 overflow-hidden rounded-b-[var(--radius)] max-[700px]:block min-[701px]:absolute min-[701px]:inset-0 min-[701px]:min-h-0 min-[701px]:rounded-none"
        >
          <PortalBrandingImage
            src={heroCoverUrl ?? section.imageUrl}
            cacheRevision={heroCoverRevision}
            alt=""
            fill
            className="object-cover min-[701px]:object-[center_28%]"
            priority
            sizes="(max-width: 700px) 100vw, 58vw"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[var(--hero-image-overlay)] to-transparent min-[701px]:bg-gradient-to-r min-[701px]:from-[var(--hero-image-overlay-desktop-start)] min-[701px]:via-[var(--hero-image-overlay-desktop-mid)] min-[701px]:to-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]"
          />
        </div>
        <div className="relative z-[1] mx-auto flex w-full max-w-[1320px] flex-col max-[700px]:contents min-[701px]:min-h-[min(430px,52vh)] min-[701px]:justify-center min-[701px]:px-7 min-[961px]:px-8">
          <div
            data-home-copy="true"
            className="relative flex w-full max-w-none flex-col items-start justify-center rounded-t-[calc(var(--radius)+2px)] bg-[var(--hero-mobile-sheet-bg)] px-5 py-6 shadow-[0_-10px_32px_rgba(11,28,44,0.07)] max-[700px]:-mt-3 min-[701px]:max-w-[min(34rem,52%)] min-[701px]:rounded-none min-[701px]:bg-transparent min-[701px]:px-0 min-[701px]:py-14 min-[701px]:shadow-none min-[961px]:max-w-[36rem] min-[961px]:py-16"
          >
          <span
            className="mb-2 block h-1 w-10 rounded-full bg-[var(--color-brand)] max-[700px]:block min-[701px]:mb-3 min-[701px]:h-0.5 min-[701px]:w-12"
            aria-hidden
          />
          <p
            data-home-eyebrow="true"
            className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-[var(--hero-eyebrow)]"
          >
            {section.eyebrow}
          </p>
          <h1 className="mt-2 max-w-[30ch] text-[clamp(2rem,8vw,2.65rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[var(--hero-fg)] min-[701px]:mt-3 min-[701px]:text-[clamp(2.25rem,4.5vw,3.5rem)] min-[701px]:font-extrabold">
            {section.title}
          </h1>
          <p
            data-home-subtitle="true"
            className="mt-3 max-w-[52ch] text-[0.9375rem] leading-[1.65] text-[var(--hero-fg-muted)] min-[701px]:mt-4 min-[701px]:text-base"
          >
            {section.subtitle}
          </p>
          <div
            data-home-actions="true"
            className="mt-[17px] flex w-full flex-col gap-2 min-[701px]:mt-6 min-[701px]:max-w-[40rem] min-[701px]:flex-row min-[701px]:flex-wrap min-[701px]:gap-2.5"
          >
            {section.links.map((link, index) =>
              link.label.trim() ? (
                <Link
                  key={`${link.href}-${index}`}
                  href={link.href}
                  className={
                    index === primaryIndex
                      ? heroActionPrimaryClass
                      : heroActionSecondaryClass
                  }
                  data-home-primary={
                    index === primaryIndex ? "true" : undefined
                  }
                >
                  <span className="material-icons text-lg" aria-hidden>
                    {LINK_ICONS[index] ?? "arrow_forward"}
                  </span>
                  <span>{link.label}</span>
                </Link>
              ) : null,
            )}
            {showDonationLink ? (
              <Link
                href="#apoie-a-banda"
                className={heroActionSecondaryClass}
              >
                <span className="material-icons text-lg" aria-hidden>
                  favorite
                </span>
                <span>Apoie a banda</span>
              </Link>
            ) : null}
          </div>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "timeline") {
    const upcoming = upcomingPublicPresentations(events, section.limit);
    if (
      feedStatus.events === "failed" ||
      (feedStatus.events === "success" &&
        upcoming.length === 0 &&
        section.hideWhenEmpty)
    ) {
      return null;
    }

    return (
      <HomeAgendaTimeline
        section={section as TimelineSection}
        events={upcoming}
        loading={feedStatus.events === "loading"}
        className={fullWidthSectionClass}
      />
    );
  }

  if (section.type === "events") {
    const upcoming = upcomingPublicPresentations(events, 1);
    if (
      feedStatus.events === "failed" ||
      (feedStatus.events === "success" &&
        upcoming.length === 0 &&
        section.hideWhenEmpty)
    ) {
      return null;
    }

    return (
      <section
        data-home-section="events"
        className={fullWidthSectionClass}
      >
        <PublicSectionHeading
          title={section.title}
          description={section.description}
          href="/agenda"
          linkLabel={section.linkLabel}
        />
        {feedStatus.events === "loading" ? (
          <p
            role="status"
            className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--muted)]"
          >
            Carregando eventos…
          </p>
        ) : upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
            <p className="text-[var(--muted)]">
              Nenhum evento público agendado no momento.
            </p>
          </div>
        ) : (
          <div data-home-event-grid="true">
            <PresentationEventCard
              event={upcoming[0]}
              compact
              featured
              layout="home"
            />
          </div>
        )}
      </section>
    );
  }

  if (section.type === "social") {
    return (
      <SocialFeedSection
        section={section}
        feeds={socialFeeds}
        feedStatus={feedStatus.social}
        className={fullWidthSectionClass}
      />
    );
  }

  if (section.type === "experiences") {
    const visibleStories = communityStories.slice(0, section.limit);
    const tellStoryHref = isLoggedIn
      ? "/communityStories/contar"
      : `/login?voltar=${encodeURIComponent("/communityStories/contar")}`;

    if (feedStatus.experiences === "failed") {
      return null;
    }

    return (
      <section
        data-home-section="experiences"
        className={fullWidthSectionClass}
      >
        <PublicSectionHeading
          title={section.title}
          description={section.description}
          href="/communityStories"
          linkLabel={section.linkLabel}
        />
        {feedStatus.experiences === "loading" ? (
          <p role="status" className="text-[var(--muted)]">
            Carregando relatos da comunidade…
          </p>
        ) : visibleStories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--color-brand)_35%,var(--border))] bg-[color-mix(in_srgb,var(--color-brand)_7%,var(--card))] px-6 py-10 text-center sm:px-8">
            <div role="img" aria-label="Triste" className="mx-auto max-w-[13rem]">
              <CommunityStoriesEmptyIllustration />
            </div>
            <p className="mt-3 text-base font-medium text-[var(--foreground)]">
              Ainda não existe nenhuma experiência contada.
            </p>
            <p className="mt-1.5 text-sm font-medium text-[color-mix(in_srgb,var(--foreground)_78%,var(--muted))]">
              Seja o primeiro!
            </p>
            <Link
              href={tellStoryHref}
              className="btn-primary mt-6 inline-flex min-h-11 items-center justify-center gap-2 px-5 text-sm font-semibold no-underline hover:no-underline"
            >
              <span className="material-icons text-lg" aria-hidden>
                record_voice_over
              </span>
              Enviar relato
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleStories.map((story) => (
              <CommunityStoryCard key={story.id} story={story} />
            ))}
          </div>
        )}
      </section>
    );
  }

  if (section.type === "blog") {
    const visiblePosts = latestPublishedMediaPosts(posts).slice(
      0,
      section.limit,
    );
    if (
      feedStatus.blog === "failed" ||
      (feedStatus.blog === "success" &&
        visiblePosts.length === 0 &&
        section.hideWhenEmpty)
    ) {
      return null;
    }

    return (
      <section data-home-section="blog" className={fullWidthSectionClass}>
        <PublicSectionHeading
          title={section.title}
          description={section.description}
          href="/blog"
          linkLabel={section.linkLabel}
        />
        {feedStatus.blog === "loading" ? (
          <p role="status" className="text-[var(--muted)]">
            Carregando publicações…
          </p>
        ) : visiblePosts.length === 0 ? (
          <p className="text-[var(--muted)]">Em breve novas publicações.</p>
        ) : (
          <div data-home-post-grid="true" className="grid grid-cols-1 gap-4">
            <BlogPostCard post={visiblePosts[0]} featured layout="home" />
            {visiblePosts.length > 1 ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {visiblePosts.slice(1).map((post) => (
                  <BlogPostCard key={post.id} post={post} layout="home" />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>
    );
  }

  if (section.type === "story") {
    return (
      <section
        data-home-section="story"
        className={`${fullWidthSectionClass} grid grid-cols-1 items-center gap-[22px] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-[21px] shadow-[var(--shadow-soft)] sm:p-7 min-[701px]:gap-6 min-[961px]:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] min-[961px]:gap-[clamp(24px,6vw,76px)]`}
      >
        <div data-home-story-copy="true">
          <h2 className="m-0 max-w-[16ch] text-[1.875rem] font-semibold leading-[1.1] tracking-[-0.03em] min-[961px]:text-[clamp(1.875rem,2.7vw,2.25rem)]">
            {section.title}
          </h2>
          <p className="mt-4 whitespace-pre-line leading-[1.7] text-[var(--muted)]">
            {section.body}
          </p>
          <Link
            href="/sobre"
            className="mt-6 inline-flex min-h-11 items-center gap-1 font-medium text-[var(--color-brand-strong)] no-underline hover:underline"
          >
            {section.linkLabel}
            <span className="material-icons text-lg" aria-hidden>
              arrow_forward
            </span>
          </Link>
        </div>
        <div
          data-home-gallery="true"
          className="grid grid-cols-[1.15fr_0.85fr] grid-rows-[repeat(2,minmax(100px,28vw))] gap-2 min-[701px]:grid-rows-[repeat(2,145px)]"
        >
          {section.images.map((image) => (
            <div
              key={image.src}
              className="relative h-full min-h-[100px] overflow-hidden rounded-xl first:row-span-2"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === "donations") {
    return (
      <HomeDonationSection
        section={section}
        className={fullWidthSectionClass}
      />
    );
  }

  if (section.type !== "cta") return null;

  return (
    <section
      data-home-section="cta"
      className={`${fullWidthSectionClass} flex flex-col items-start justify-between gap-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-6 text-[var(--foreground)] sm:p-7 min-[701px]:flex-row min-[701px]:items-center`}
    >
      <div>
        <h2 className="m-0 text-2xl text-[var(--foreground)]">
          {isLoggedIn ? section.titleLoggedIn : section.titleLoggedOut}
        </h2>
        <p className="mt-2 max-w-[58ch] leading-6 text-[var(--muted)]">
          {isLoggedIn ? section.bodyLoggedIn : section.bodyLoggedOut}
        </p>
      </div>
      <button
        type="button"
        className="btn-primary min-h-[46px] shrink-0 px-5"
        onClick={onCta}
      >
        {isLoggedIn ? section.buttonLoggedIn : section.buttonLoggedOut}
      </button>
    </section>
  );
}
