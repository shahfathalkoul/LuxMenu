/**
 * Inline SVG diagrams for the article. They use `fill-*` / `stroke-*` design
 * tokens (not literal hex), so they recolour correctly in both themes exactly
 * like the rest of the app. Each is responsive (`w-full h-auto`) and labelled.
 */

/* Shared bits ---------------------------------------------------------------- */

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="arrow"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0 L10 5 L0 10 z" className="fill-outline" />
      </marker>
    </defs>
  );
}

/* System architecture ------------------------------------------------------- */

export function ArchitectureDiagram() {
  return (
    <svg viewBox="0 0 820 470" className="h-auto w-full" role="img" aria-label="LuxMenu system architecture: guests and staff talk to the Next.js App Router, which talks to Supabase and third-party services.">
      <ArrowDefs />

      {/* Clients */}
      {[
        { x: 70, label: "Guests", sub: "scan QR · order · pay" },
        { x: 470, label: "Staff", sub: "dashboard · kitchen display" },
      ].map((c) => (
        <g key={c.label}>
          <rect x={c.x} y="24" width="280" height="68" rx="16" className="fill-surface-container-low stroke-outline-variant" strokeWidth="1.5" />
          <text x={c.x + 20} y="56" className="fill-on-surface" fontSize="17" fontWeight="600">{c.label}</text>
          <text x={c.x + 20} y="78" className="fill-on-surface-variant" fontSize="13">{c.sub}</text>
        </g>
      ))}

      {/* Arrows clients -> app */}
      <line x1="210" y1="92" x2="300" y2="150" className="stroke-outline" strokeWidth="1.5" markerEnd="url(#arrow)" />
      <line x1="610" y1="92" x2="520" y2="150" className="stroke-outline" strokeWidth="1.5" markerEnd="url(#arrow)" />

      {/* App layer */}
      <rect x="70" y="152" width="680" height="128" rx="18" className="fill-brand-subtle stroke-brand-border" strokeWidth="1.5" />
      <text x="90" y="180" className="fill-brand-text" fontSize="15" fontWeight="700">Next.js 14 · App Router (Vercel)</text>
      {[
        { x: 90, t: "Server Components", s: "initial render + data fetch" },
        { x: 318, t: "Route Handlers /api", s: "zod · rate limit · auth" },
        { x: 546, t: "lib/pricing · mappers", s: "all money + DB mapping" },
      ].map((b) => (
        <g key={b.t}>
          <rect x={b.x} y="196" width="184" height="64" rx="12" className="fill-surface-container-lowest stroke-brand-border" strokeWidth="1.25" />
          <text x={b.x + 14} y="222" className="fill-on-surface" fontSize="13.5" fontWeight="600">{b.t}</text>
          <text x={b.x + 14} y="242" className="fill-on-surface-variant" fontSize="11.5">{b.s}</text>
        </g>
      ))}

      {/* Arrows app -> data */}
      <line x1="230" y1="280" x2="230" y2="338" className="stroke-outline" strokeWidth="1.5" markerEnd="url(#arrow)" />
      <line x1="590" y1="280" x2="590" y2="338" className="stroke-outline" strokeWidth="1.5" markerEnd="url(#arrow)" />

      {/* Data layer */}
      <rect x="70" y="340" width="320" height="104" rx="16" className="fill-surface-container-low stroke-outline-variant" strokeWidth="1.5" />
      <text x="90" y="368" className="fill-on-surface" fontSize="15" fontWeight="700">Supabase</text>
      <text x="90" y="392" className="fill-on-surface-variant" fontSize="12.5">Postgres · RLS per restaurant_id</text>
      <text x="90" y="412" className="fill-on-surface-variant" fontSize="12.5">Storage (dish images)</text>
      <text x="90" y="432" className="fill-on-surface-variant" fontSize="12.5">Auth (staff)</text>

      {/* Services */}
      <rect x="430" y="340" width="320" height="104" rx="16" className="fill-surface-container-low stroke-outline-variant" strokeWidth="1.5" />
      <text x="450" y="368" className="fill-on-surface" fontSize="15" fontWeight="700">Services</text>
      {[
        ["Razorpay", "payments + webhook"],
        ["Resend", "email bills"],
        ["Sentry + Anthropic", "errors · menu AI"],
      ].map((row, i) => (
        <text key={row[0]} x="450" y={392 + i * 20} fontSize="12.5">
          <tspan className="fill-on-surface" fontWeight="600">{row[0]}</tspan>
          <tspan className="fill-on-surface-variant">{"  —  " + row[1]}</tspan>
        </text>
      ))}
    </svg>
  );
}

/* Order state machine ------------------------------------------------------- */

export function OrderStateMachine() {
  const states = ["placed", "accepted", "preparing", "ready", "served"];
  return (
    <svg viewBox="0 0 820 240" className="h-auto w-full" role="img" aria-label="Order status is one-directional: placed to accepted to preparing to ready to served. Cancelled is reachable from any state before served.">
      <ArrowDefs />

      {states.map((s, i) => {
        const x = 24 + i * 158;
        const isTerminal = s === "served";
        return (
          <g key={s}>
            <rect
              x={x}
              y="40"
              width="132"
              height="52"
              rx="26"
              className={isTerminal ? "fill-success-container stroke-success/40" : "fill-surface-container-lowest stroke-outline-variant"}
              strokeWidth="1.5"
            />
            <text x={x + 66} y="71" textAnchor="middle" className={isTerminal ? "fill-on-success-container" : "fill-on-surface"} fontSize="14" fontWeight="600">{s}</text>
            {i < states.length - 1 && (
              <line x1={x + 132} y1="66" x2={x + 158} y2="66" className="stroke-outline" strokeWidth="1.75" markerEnd="url(#arrow)" />
            )}
            {/* down into cancelled, from every non-terminal state */}
            {!isTerminal && (
              <line x1={x + 66} y1="92" x2="410" y2="168" className="stroke-destructive/50" strokeWidth="1.25" strokeDasharray="4 4" markerEnd="url(#arrow)" />
            )}
          </g>
        );
      })}

      {/* cancelled */}
      <rect x="326" y="172" width="168" height="48" rx="24" className="fill-error-container stroke-destructive/40" strokeWidth="1.5" />
      <text x="410" y="201" textAnchor="middle" className="fill-on-error-container" fontSize="14" fontWeight="600">cancelled</text>
      <text x="410" y="18" textAnchor="middle" className="fill-on-surface-variant" fontSize="12">forward-only · invalid jumps rejected with 409</text>
    </svg>
  );
}

/* POST /api/orders request flow -------------------------------------------- */

export function OrderRequestFlow() {
  const steps = [
    { t: "1 · Validate", s: "zod schema, rate-limit by IP" },
    { t: "2 · Idempotency", s: "key exists? return 200 + order" },
    { t: "3 · Recompute", s: "price from item IDs in pricing.ts" },
    { t: "4 · Persist", s: "order + snapshots + order_events" },
  ];
  return (
    <svg viewBox="0 0 820 150" className="h-auto w-full" role="img" aria-label="POST /api/orders flow: validate, check idempotency key, recompute the total server-side, then persist the order with snapshots.">
      <ArrowDefs />
      {steps.map((st, i) => {
        const x = 16 + i * 202;
        return (
          <g key={st.t}>
            <rect x={x} y="36" width="176" height="78" rx="14" className="fill-surface-container-lowest stroke-outline-variant" strokeWidth="1.5" />
            <text x={x + 16} y="68" className="fill-brand-text" fontSize="14" fontWeight="700">{st.t}</text>
            <text x={x + 16} y="90" className="fill-on-surface-variant" fontSize="11.5">{wrap(st.s)[0]}</text>
            <text x={x + 16} y="106" className="fill-on-surface-variant" fontSize="11.5">{wrap(st.s)[1] ?? ""}</text>
            {i < steps.length - 1 && (
              <line x1={x + 176} y1="75" x2={x + 202} y2="75" className="stroke-outline" strokeWidth="1.75" markerEnd="url(#arrow)" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Tiny two-line wrap so captions inside fixed-width boxes don't overflow. */
function wrap(s: string): [string, string?] {
  if (s.length <= 24) return [s];
  const mid = s.lastIndexOf(" ", 24);
  return [s.slice(0, mid), s.slice(mid + 1)];
}
