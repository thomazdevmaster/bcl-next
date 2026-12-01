import type { Metadata } from "next";
import type { ReactNode } from "react";

import { fetchPublishedMediaBySlug } from "@/lib/publicApi";
import { buildShareMetadata } from "@/lib/shareMetadata";

interface BlogPostLayoutProps {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPublishedMediaBySlug(slug);
  if (!post) {
    return buildShareMetadata({
      title: "Publicação",
      path: `/blog/${slug}`,
    });
  }
  return buildShareMetadata({
    title: post.title,
    description: post.excerpt || undefined,
    imageUrl: post.coverUrl,
    path: `/blog/${post.slug}`,
    type: "article",
  });
}

export default function BlogPostLayout({ children }: BlogPostLayoutProps) {
  return children;
}
