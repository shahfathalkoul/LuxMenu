import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────────
   Presentational primitives for long-form articles. Everything here is a Server
   Component and styles itself only with design-system tokens, so the blog reads
   as one surface with the rest of the product in both light and dark themes.
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Typographic rhythm for article bodies. Children are plain elements
 * (<p>, <ul>, <h3>, <a>…) styled through descendant selectors, so an author
 * writes ordinary JSX and gets consistent spacing, measure and colour.
 */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-prose",
        // Body text
        "[&_p]:text-body-lg [&_p]:text-on-surface-variant [&_p:not(:first-child)]:mt-5",
        // Lead paragraph
        "[&>p:first-of-type]:text-on-surface",
        // Headings
        "[&_h2]:mt-12 [&_h2]:scroll-mt-28 [&_h2]:font-display [&_h2]:text-headline-lg [&_h2]:text-on-surface",
        "[&_h3]:mt-9 [&_h3]:scroll-mt-28 [&_h3]:font-display [&_h3]:text-headline-sm [&_h3]:text-on-surface",
        // Lists
        "[&_ul]:mt-5 [&_ul]:space-y-2.5 [&_ul]:pl-1",
        "[&_ol]:mt-5 [&_ol]:space-y-2.5 [&_ol]:list-decimal [&_ol]:pl-5",
        "[&_li]:text-body-lg [&_li]:text-on-surface-variant [&_li]:marker:text-on-surface-variant",
        // Inline
        "[&_strong]:font-semibold [&_strong]:text-on-surface",
        "[&_a]:font-medium [&_a]:text-brand-text [&_a]:underline [&_a]:decoration-brand-border [&_a]:underline-offset-2 hover:[&_a]:decoration-brand-text",
        "[&_code]:rounded [&_code]:bg-surface-container [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-on-surface",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Bulleted list where each item is a check row — for objectives / outcomes. */
export function CheckList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2" role="list">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-subtle text-brand-text"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10.5 8.5 15 16 5.5" />
            </svg>
          </span>
          <span className="text-body-md text-on-surface-variant [&_strong]:font-semibold [&_strong]:text-on-surface">
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

type CalloutTone = "info" | "warning" | "success";

const CALLOUT_STYLES: Record<CalloutTone, { wrap: string; dot: string; label: string }> = {
  info: {
    wrap: "border-brand-border bg-brand-subtle",
    dot: "bg-brand",
    label: "text-brand-text",
  },
  warning: {
    wrap: "border-warning/30 bg-warning-container",
    dot: "bg-warning",
    label: "text-on-warning-container",
  },
  success: {
    wrap: "border-success/30 bg-success-container",
    dot: "bg-success",
    label: "text-on-success-container",
  },
};

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: CalloutTone;
  title: string;
  children: ReactNode;
}) {
  const s = CALLOUT_STYLES[tone];
  return (
    <aside className={cn("my-8 rounded-2xl border p-5", s.wrap)}>
      <p className={cn("flex items-center gap-2 font-label-bold text-label-bold uppercase", s.label)}>
        <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
        {title}
      </p>
      <div className="mt-2 text-body-md text-on-surface [&_a]:text-brand-text [&_a]:underline [&_code]:rounded [&_code]:bg-surface-container-high [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em]">
        {children}
      </div>
    </aside>
  );
}

/** A diagram/mockup with a caption, kept visually distinct from body copy. */
export function Figure({
  children,
  caption,
  className,
}: {
  children: ReactNode;
  caption: string;
  className?: string;
}) {
  return (
    <figure className={cn("my-10", className)}>
      <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:p-6 shadow-level-1">
        {children}
      </div>
      <figcaption className="mt-3 text-center text-body-sm text-on-surface-variant">
        {caption}
      </figcaption>
    </figure>
  );
}

/** A labelled result number for the outcomes section. */
export function StatCard({
  value,
  label,
  sub,
}: {
  value: string;
  label: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-6">
      <p className="font-display text-display-lg leading-none text-on-surface">{value}</p>
      <p className="mt-3 text-title text-on-surface">{label}</p>
      {sub && <p className="mt-1 text-body-sm text-on-surface-variant">{sub}</p>}
    </div>
  );
}

/** Section anchor + eyebrow + heading used inside the article flow. */
export function ArticleSection({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <span className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-3 py-1 font-label-bold text-label-bold uppercase text-on-surface-variant">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
        {eyebrow}
      </span>
      <h2 className="mt-4 font-display text-headline-lg text-on-surface">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}
