import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock } from "lucide-react";
import { InteractiveGrid } from "@/components/aceternity/InteractiveGrid";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { getAllPosts, formatPostDate } from "@/lib/blog/posts";

export const metadata: Metadata = {
  title: "Blog — engineering notes from building LuxMenu",
  description:
    "Technical write-ups on how LuxMenu is built: multi-tenancy, server-authoritative pricing, idempotent orders, a real-time kitchen display and the system design behind them.",
};

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const [featured, ...rest] = posts;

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
          {/* Header */}
          <Reveal className="flex flex-col items-start gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-3 py-1 font-label-bold text-label-bold uppercase text-on-surface-variant">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
              The LuxMenu blog
            </span>
            <h1 className="font-display text-display-lg text-on-surface">
              Engineering notes
            </h1>
            <p className="measure text-body-lg text-on-surface-variant">
              How LuxMenu is built, written up in full — the problems, the trade-offs, and the
              system design behind a multi-tenant ordering platform.
            </p>
          </Reveal>

          {/* Featured post */}
          {featured && (
            <Reveal className="mt-12" delay={0.05}>
              <Link
                href={`/blog/${featured.slug}`}
                className="group block overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low transition-all duration-base ease-out-quart hover:shadow-level-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <div className="grid md:grid-cols-[1.1fr_1fr]">
                  {/* Visual side — a real screenshot from the product */}
                  <div className="relative min-h-[220px] overflow-hidden bg-brand-subtle md:min-h-[300px]">
                    <Image
                      src={featured.cover}
                      alt={`Preview of ${featured.title}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 620px"
                      className="object-cover object-left-top transition-transform duration-slow ease-out-quart group-hover:scale-[1.03]"
                      priority
                    />
                    {/* Legibility wash for the label, kept subtle so the shot shows through */}
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    <span className="absolute left-5 top-5 rounded-full bg-background/85 px-3 py-1 font-label-bold text-label-bold uppercase text-brand-text backdrop-blur">
                      Case study
                    </span>
                  </div>
                  {/* Text side */}
                  <div className="flex flex-col justify-center p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
                      <time dateTime={featured.publishedAt}>{formatPostDate(featured.publishedAt)}</time>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {featured.readingMinutes} min read
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-headline-lg text-on-surface group-hover:text-brand-text">
                      {featured.title}
                    </h2>
                    <p className="mt-3 measure text-body-md text-on-surface-variant">
                      {featured.excerpt}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {featured.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-surface-container-high px-2.5 py-1 text-body-xs text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="mt-6 inline-flex items-center gap-1.5 font-medium text-body-sm text-brand-text">
                      Read the write-up
                      <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          )}

          {/* Remaining posts */}
          {rest.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post, i) => (
                <Reveal key={post.slug} delay={0.04 * i}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-outline-variant bg-surface-container-low p-6 transition-all duration-base ease-out-quart hover:shadow-level-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-2 text-body-xs text-on-surface-variant">
                      <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
                      <span aria-hidden="true">·</span>
                      <span>{post.readingMinutes} min</span>
                    </div>
                    <h2 className="mt-2 font-display text-headline-sm text-on-surface group-hover:text-brand-text">
                      {post.title}
                    </h2>
                    <p className="mt-2 flex-1 text-body-sm text-on-surface-variant">{post.excerpt}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-10 text-body-sm text-on-surface-variant">
              More write-ups are on the way.
            </p>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
