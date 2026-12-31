"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A read-only code sample with a filename chip and copy button. No syntax
 * highlighter dependency is pulled in — the sample is pre-formatted text set in
 * the house mono face on a container surface, which keeps the client bundle
 * small and renders identically in both themes. The copy button is the only
 * reason this is a client component.
 */
export function CodeBlock({
  code,
  filename,
  language = "ts",
}: {
  code: string;
  filename?: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be unavailable (insecure context / denied permission).
      // Failing silently is fine here — the code is still fully selectable.
    }
  }

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-level-1">
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-low px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-outline-variant" />
            <span className="h-2.5 w-2.5 rounded-full bg-outline-variant" />
            <span className="h-2.5 w-2.5 rounded-full bg-outline-variant" />
          </span>
          <span className="truncate font-mono text-body-xs text-on-surface-variant">
            {filename ?? language}
          </span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-body-xs text-on-surface-variant transition-colors duration-fast hover:bg-surface-container-high hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre
        className={cn(
          "overflow-x-auto p-4 sm:p-5",
          "font-mono text-body-xs leading-relaxed text-on-surface"
        )}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
