"use client";

import { useEffect, useState } from "react";

import { HomePageContent } from "@/components/public/HomePageContent";
import { parsePortalSocialFeeds } from "@/domains/social/types";
import type { FeedLoadStatus } from "@/lib/publicPortal";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { usePortalHomepage } from "@/contexts/PortalBrandingContext";
import { listPublicCommunityStories } from "@/domains/communityStories/api";
import type { PublicCommunityStory } from "@/domains/communityStories/types";
import type { MediaPost } from "@/domains/media/types";
import { listPortalAgendaEvents } from "@/domains/internalAgenda/portalApi";
import { portalAgendaEventToPresentation } from "@/domains/internalAgenda/portalEvent";
import type { Presentation } from "@/domains/presentations/types";
import { apiFetch } from "@/lib/api";

export default function HomePage() {
  const { isLoggedIn, isHydrated, roles, permissions } = useAuth();
  const homepage = usePortalHomepage();
  const [events, setEvents] = useState<Presentation[]>([]);
  const [posts, setPosts] = useState<MediaPost[]>([]);
  const [communityStories, setCommunityStories] = useState<
    PublicCommunityStory[]
  >([]);
  const [socialFeeds, setSocialFeeds] = useState(
    parsePortalSocialFeeds(null),
  );
  const [feedStatus, setFeedStatus] = useState<{
    events: FeedLoadStatus;
    blog: FeedLoadStatus;
    experiences: FeedLoadStatus;
    social: FeedLoadStatus;
  }>({
    events: "loading",
    blog: "loading",
    experiences: "loading",
    social: "loading",
  });

  useEffect(() => {
    let active = true;
    listPortalAgendaEvents()
      .then((rows) => rows.map(portalAgendaEventToPresentation))
      .then((presentations) => {
        if (!active) return;
        setEvents(presentations);
        setFeedStatus((current) => ({ ...current, events: "success" }));
      })
      .catch(() => {
        if (!active) return;
        setEvents([]);
        setFeedStatus((current) => ({ ...current, events: "failed" }));
      });
    apiFetch<MediaPost[]>("/media")
      .then((media) => {
        if (!active) return;
        setPosts(media);
        setFeedStatus((current) => ({ ...current, blog: "success" }));
      })
      .catch(() => {
        if (!active) return;
        setPosts([]);
        setFeedStatus((current) => ({ ...current, blog: "failed" }));
      });
    listPublicCommunityStories()
      .then((items) => {
        if (!active) return;
        setCommunityStories(items);
        setFeedStatus((current) => ({ ...current, experiences: "success" }));
      })
      .catch(() => {
        if (!active) return;
        setCommunityStories([]);
        setFeedStatus((current) => ({ ...current, experiences: "failed" }));
      });
    apiFetch<unknown>("/portal/social-feeds")
      .then((payload) => {
        if (!active) return;
        setSocialFeeds(parsePortalSocialFeeds(payload));
        setFeedStatus((current) => ({ ...current, social: "success" }));
      })
      .catch(() => {
        if (!active) return;
        setSocialFeeds(parsePortalSocialFeeds(null));
        setFeedStatus((current) => ({ ...current, social: "failed" }));
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <HomePageContent
      document={homepage}
      events={events}
      posts={posts}
      communityStories={communityStories}
      socialFeeds={socialFeeds}
      feedStatus={feedStatus}
      isLoggedIn={isLoggedIn}
      showEditorLink={
        isHydrated && can(roles, "homepage", "update", permissions)
      }
    />
  );
}
