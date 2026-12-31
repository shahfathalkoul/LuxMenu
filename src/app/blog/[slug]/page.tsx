import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { InteractiveGrid } from "@/components/aceternity/InteractiveGrid";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { Button } from "@/components/ui/button";
import { getAllPosts, getPostBySlug, formatPostDate } from "@/lib/blog/posts";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const post = getPostBySlug(params.slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.publishedAt,
    },
  };
}

// On-page navigation. Mirrors the section ids declared in the article body.
const SECTIONS = [
  { id: "problem", label: "Problem" },
  { id: "objectives", label: "Objectives" },
  { id: "stack", label: "Technologies" },
  { id: "architecture", label: "Architecture" },
  { id: "money", label: "Pricing" },
  { id: "orders", label: "Orders" },
  { id: "screens", label: "The two screens" },
  { id: "lesson", label: "A lesson" },
  { id: "security", label: "Security" },
  { id: "outcomes", label: "Outcomes" },
];

export default function BlogPostPage({ params }: { params: Params }) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  const { Body } = post;

  return (
    <>
      <InteractiveGrid />
      <SiteHeader />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-foreground"
      >
        Skip to content
      </a>

      <main id="main" className="px-margin-mobile pb-section pt-28 md:px-margin-desktop md:pt-32">
        <div className="mx-auto w-full max-w-content">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-lg text-body-sm text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All posts
          </Link>

          {/* Header */}
          <header className="mt-6 border-b border-outline-variant pb-10">
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1 text-body-xs text-on-surface-variant"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="mt-5 max-w-[20ch] font-display text-display-lg text-on-surface">
              {post.title}
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-body-sm text-on-surface-variant">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-brand-subtle font-display text-body-sm font-bold text-brand-text">
                  {post.author.name.charAt(0)}
                </span>
                <span>
                  <span className="font-medium text-on-surface">{post.author.name}</span>
                  <span className="block text-body-xs">{post.author.role}</span>
                </span>
              </span>
              <span aria-hidden="true" className="hidden h-8 w-px bg-outline-variant sm:block" />
              <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.readingMinutes} min read
              </span>
            </div>
          </header>

          {/* Body + sticky TOC */}
          <div className="mt-10 gap-12 lg:grid lg:grid-cols-[1fr_200px]">
            <article className="min-w-0">
              <Body />
            </article>

            <aside className="hidden lg:block">
              <nav aria-label="On this page" className="sticky top-28">
                <p className="mb-3 font-label-bold text-label-bold uppercase text-on-surface-variant">
                  On this page
                </p>
                <ul className="space-y-1 border-l border-outline-variant">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className="-ml-px block border-l border-transparent py-1 pl-4 text-body-sm text-on-surface-variant transition-colors hover:border-brand hover:text-on-surface"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          </div>

          {/* CTA */}
          <div className="mt-16 overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low p-8 text-center">
            <h2 className="font-display text-headline-md text-on-surface">See LuxMenu in action</h2>
            <p className="mx-auto mt-2 measure-sm text-body-md text-on-surface-variant">
              The platform behind this write-up — QR ordering, a live kitchen display and honest
              numbers for restaurants.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="brand">
                <Link href="/">
                  Explore the product
                  <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/blog">Back to the blog</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
