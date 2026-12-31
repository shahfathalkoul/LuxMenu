/**
 * Blog post registry.
 *
 * The blog is static, hand-authored content (no CMS, no DB table), so a post is
 * a small metadata record plus a React component that renders the body. This is
 * deliberately NOT a tenant entity — it never touches `restaurant_id` and has no
 * row in Postgres — so its type lives here rather than in `src/types/index.ts`.
 */

import type { ComponentType } from "react";
import { BuildingLuxMenu } from "@/components/blog/articles/BuildingLuxMenu";

export type BlogPost = {
  slug: string;
  title: string;
  /** One-line summary for cards and <meta description>. */
  excerpt: string;
  /** ISO date, used for <time> and sorting. */
  publishedAt: string;
  /** Rounded minutes, shown on the card and article header. */
  readingMinutes: number;
  /** Cover image shown on the index card (served from /public). */
  cover: string;
  tags: string[];
  author: {
    name: string;
    role: string;
  };
  /** The article body. */
  Body: ComponentType;
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "building-luxmenu",
    title: "Building LuxMenu: a multi-tenant QR ordering platform, end to end",
    excerpt:
      "A full technical write-up of LuxMenu — the problem, the objectives, the stack, the architecture, and the engineering decisions behind server-authoritative pricing, idempotent orders, a real-time kitchen display, Redis-backed rate limiting, split-bill payments, and AI assistants treated as untrusted.",
    publishedAt: "2026-11-23",
    readingMinutes: 18,
    cover: "/blog/kitchen-display.png",
    tags: ["Next.js", "Supabase", "System design", "Full-stack", "AI", "Payments"],
    author: {
      name: "Bhavani Shanker",
      role: "Author · LuxMenu",
    },
    Body: BuildingLuxMenu,
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

/** Newest first. */
export function getAllPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function formatPostDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
