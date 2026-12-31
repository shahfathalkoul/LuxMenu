import { CodeBlock } from "@/components/blog/CodeBlock";
import {
  ArticleSection,
  Callout,
  CheckList,
  Figure,
  Prose,
  StatCard,
} from "@/components/blog/BlogUI";
import {
  ArchitectureDiagram,
  OrderRequestFlow,
  OrderStateMachine,
} from "@/components/blog/Diagrams";
import Image from "next/image";

/**
 * The one long-form article. Authored as composed components rather than raw
 * Markdown so every code sample, diagram and mockup is a first-class, theme-aware
 * part of the design system.
 */
export function BuildingLuxMenu() {
  return (
    <div className="space-y-16">
      {/* ── The problem ───────────────────────────────────────────────────── */}
      <ArticleSection id="problem" eyebrow="Problem statement" title="Why LuxMenu exists">
        <Prose>
          <p>
            Sit down at most Indian restaurants and the same friction repeats: you wave for a
            menu, wave again to order, wave a third time for the bill. The staff spend the
            evening relaying tickets between the floor and the kitchen on paper, mistakes creep
            in at every hop, and the owner ends the night with no reliable record of what
            actually sold.
          </p>
          <p>
            <strong>LuxMenu</strong> removes the waving. A guest scans the QR sticker on their
            table, lands on a live menu with no app install and no login, orders and pays from
            their phone, and watches the status move from <em>placed</em> to <em>served</em>.
            The kitchen sees every ticket the instant it is placed, and the owner gets honest
            numbers at the end of the night. One platform has to serve three very different
            users — the guest, the kitchen, and the owner — and it has to do it for many
            restaurants at once without ever leaking one tenant&rsquo;s data into another.
          </p>
        </Prose>
      </ArticleSection>

      {/* ── Objectives ────────────────────────────────────────────────────── */}
      <ArticleSection id="objectives" eyebrow="Objectives" title="What the MVP had to do">
        <Prose>
          <p>
            I scoped the first release ruthlessly: it ships only what a real restaurant needs to
            take a real order on a real phone. Everything else waited.
          </p>
        </Prose>
        <CheckList
          items={[
            <><strong>Zero-friction ordering</strong> — scan a QR, browse, order and pay without an account.</>,
            <><strong>Trustworthy money</strong> — the total is always computed on the server, never trusted from the client.</>,
            <><strong>Strict multi-tenancy</strong> — every query is scoped to one restaurant; no cross-tenant leakage.</>,
            <><strong>A live kitchen display</strong> — tickets appear instantly, one tap advances status.</>,
            <><strong>Reliable orders</strong> — duplicate submissions can never double-charge or double-cook.</>,
            <><strong>Owner visibility</strong> — order count, revenue and average ticket for the day.</>,
          ]}
        />
      </ArticleSection>

      {/* ── Tech stack ────────────────────────────────────────────────────── */}
      <ArticleSection id="stack" eyebrow="Technologies" title="The stack, and why">
        <Prose>
          <p>
            One codebase serves the customer app, the staff dashboard and the API. That is the
            single biggest reason the project moved quickly — there is no separate backend to
            deploy or keep in sync.
          </p>
        </Prose>

        <div className="mt-6 overflow-hidden rounded-2xl border border-outline-variant">
          <table className="w-full border-collapse text-left text-body-sm">
            <thead>
              <tr className="bg-surface-container-low">
                <th className="px-4 py-3 font-label-bold text-label-bold uppercase text-on-surface-variant">Layer</th>
                <th className="px-4 py-3 font-label-bold text-label-bold uppercase text-on-surface-variant">Choice</th>
                <th className="hidden px-4 py-3 font-label-bold text-label-bold uppercase text-on-surface-variant sm:table-cell">Why</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Framework", "Next.js 14 (App Router) + TypeScript", "One repo for app, dashboard and API"],
                ["Styling", "Tailwind CSS + shadcn/ui", "A single token system, dark mode for free"],
                ["Database", "PostgreSQL via Supabase", "Real relational constraints and joins"],
                ["Realtime", "Supabase + server polling", "No socket server to run (see the lesson below)"],
                ["Payments", "Razorpay", "UPI and cards — the norm for Indian merchants"],
                ["State", "TanStack Query + localStorage cart", "Survives an accidental refresh at the table"],
                ["Rate limiting", "Upstash Redis (REST) + in-memory fallback", "Shared counters across serverless; fails open if Redis is down"],
                ["AI", "Claude via the Anthropic SDK", "Menu help for guests, grounded sales Q&A for owners"],
                ["PDF / QR", "@react-pdf/renderer + qrcode", "Server-rendered, print-ready table standees"],
                ["Infra", "Vercel + Sentry", "Zero-config deploys, errors from day one"],
              ].map((row, i) => (
                <tr key={row[0]} className={i % 2 ? "bg-surface-container-low/40" : ""}>
                  <td className="border-t border-outline-variant px-4 py-3 font-semibold text-on-surface">{row[0]}</td>
                  <td className="border-t border-outline-variant px-4 py-3 text-on-surface-variant">{row[1]}</td>
                  <td className="hidden border-t border-outline-variant px-4 py-3 text-on-surface-variant sm:table-cell">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ArticleSection>

      {/* ── Architecture ──────────────────────────────────────────────────── */}
      <ArticleSection id="architecture" eyebrow="Implementation" title="System architecture">
        <Prose>
          <p>
            The shape is deliberately boring, because boring is what survives a Friday-night
            dinner rush. Clients talk to the Next.js App Router. Server Components render the
            first paint and fetch their own data; mutations go through Route Handlers that
            validate, authorise and rate-limit before touching Postgres. Supabase holds the
            data, the files and staff auth. Everything else is a third-party service called from
            the server only.
          </p>
        </Prose>

        <Figure caption="LuxMenu architecture — guests and staff never touch Supabase directly; every write passes through a validated route handler.">
          <ArchitectureDiagram />
        </Figure>

        <Callout tone="info" title="The one rule that shapes everything">
          Every query that touches a tenant table carries{" "}
          <code>.eq(&quot;restaurant_id&quot;, restaurantId)</code>, and{" "}
          <code>restaurantId</code> is derived <strong>server-side</strong> from the slug or the
          signed-in staff record — never from a value in the request body. Row-Level Security is a
          backstop, not the first line of defence.
        </Callout>

        <Prose>
          <p>
            Here is what a tenant-scoped read actually looks like. The slug comes from the URL,
            the id is resolved on the server, and the raw snake_case row is mapped to a camelCase
            object in a single place so components never read <code>item.base_price</code>{" "}
            directly:
          </p>
        </Prose>

        <CodeBlock
          filename="src/app/api/menu/[slug]/route.ts"
          code={`// restaurantId is resolved server-side from the slug, not the body.
const restaurantId = await resolveRestaurantId(params.slug);

const { data, error } = await supabase
  .from("menu_items")
  .select("id, name, base_price, is_available, category_id")
  .eq("restaurant_id", restaurantId) // ← non-negotiable on every tenant query
  .order("sort_order", { ascending: true });

if (error) {
  return NextResponse.json(
    { error: { code: "menu_fetch_failed", message: "Could not load the menu." } },
    { status: 500 },
  );
}

// One mapper per entity — snake_case row in, camelCase domain object out.
return NextResponse.json({ items: data.map(toMenuItem) });`}
        />
      </ArticleSection>

      {/* ── Money ─────────────────────────────────────────────────────────── */}
      <ArticleSection id="money" eyebrow="Implementation" title="Money is never the client's job">
        <Prose>
          <p>
            The most important rule in the codebase: <strong>all pricing math lives in one
            file</strong>, <code>src/lib/pricing.ts</code>, and no component or route does
            arithmetic on prices anywhere else. When an order is placed, the server throws away
            any <code>total</code> in the request body and recomputes it from the item IDs. A
            malicious client can send <code>total: 1</code> all it likes — it changes nothing.
          </p>
        </Prose>

        <CodeBlock
          filename="src/lib/pricing.ts"
          code={`export function priceLine(item: MenuItem, line: CartLine): number {
  const variant = item.variants.find((v) => v.id === line.variantId);
  const base = variant?.price ?? item.basePrice;

  const addOns = line.addOnIds.reduce((sum, id) => {
    const addOn = item.addOns.find((a) => a.id === id);
    return sum + (addOn?.price ?? 0);
  }, 0);

  return round2((base + addOns) * line.quantity);
}

export function orderTotal(lines: PricedLine[], cfg: ChargeConfig): OrderTotal {
  const subtotal = round2(lines.reduce((s, l) => s + l.lineTotal, 0));
  const tax = round2(lines.reduce((s, l) => s + l.lineTotal * l.taxRate, 0));
  const serviceCharge = round2(subtotal * cfg.serviceChargePct);
  const grandTotal = round2(subtotal + tax + serviceCharge + cfg.packingCharge);
  return { subtotal, tax, serviceCharge, grandTotal };
}`}
        />

        <Callout tone="success" title="Snapshots, not joins">
          Each <code>order_items</code> row stores a snapshot — <code>item_name</code>,{" "}
          <code>unit_price</code>, <code>addons</code> — at the moment of ordering. A past
          order&rsquo;s receipt never joins back to <code>menu_items</code>, so raising a dish
          price tomorrow can never silently rewrite last week&rsquo;s bill.
        </Callout>
      </ArticleSection>

      {/* ── Orders ────────────────────────────────────────────────────────── */}
      <ArticleSection id="orders" eyebrow="Implementation" title="Orders that can't double-fire">
        <Prose>
          <p>
            Phones lose signal mid-tap. A guest hits &ldquo;Place order&rdquo; twice. The network
            retries a request the server already handled. Any of these can create a duplicate
            order — a double charge and a double batch in the kitchen. The fix is an{" "}
            <strong>idempotency key</strong>: the client generates a UUID per checkout, the
            database has a unique constraint on it, and a repeat submission returns the existing
            order with <code>200</code> instead of creating a new one.
          </p>
        </Prose>

        <Figure caption="POST /api/orders — validate, dedupe, recompute, persist. The total in the request body is ignored.">
          <OrderRequestFlow />
        </Figure>

        <CodeBlock
          filename="src/app/api/orders/route.ts"
          code={`const body = CreateOrderSchema.parse(await req.json()); // zod — no raw destructuring

// A duplicate submission returns the existing order, not an error.
const existing = await findOrderByIdempotencyKey(restaurantId, body.idempotencyKey);
if (existing) {
  return NextResponse.json({ order: existing }, { status: 200 });
}

// Recompute from item IDs — the client-sent total is never trusted.
const priced = await priceOrderFromItemIds(restaurantId, body.lines);

const order = await createOrder({
  restaurantId,
  tableId: body.tableId,
  idempotencyKey: body.idempotencyKey,
  total: priced.grandTotal,
  items: priced.lines, // stored as snapshots
});

return NextResponse.json({ order }, { status: 201 });`}
        />

        <Prose>
          <p>
            Status is a one-directional state machine. An order moves forward only; the only
            branch is <em>cancelled</em>, reachable from any state before it is served. Every
            transition is validated and writes a row to <code>order_events</code>, so there is a
            full audit trail of who moved what and when.
          </p>
        </Prose>

        <Figure caption="Order status transitions. An invalid jump (e.g. ready → placed) is rejected with HTTP 409.">
          <OrderStateMachine />
        </Figure>

        <CodeBlock
          filename="src/lib/order-status.ts"
          code={`const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed:    ["accepted", "cancelled"],
  accepted:  ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready:     ["served", "cancelled"],
  served:    [],         // terminal
  cancelled: [],         // terminal
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}`}
        />
      </ArticleSection>

      {/* ── The two screens ───────────────────────────────────────────────── */}
      <ArticleSection id="screens" eyebrow="Design" title="The two screens that matter">
        <Prose>
          <p>
            The whole product is judged on two surfaces. The <strong>customer menu</strong> is
            mobile-first, lazy-loads dish images, keeps a sticky cart bar once it&rsquo;s
            non-empty, and greys out — never hides — out-of-stock items. Colour is never the only
            signal: veg and non-veg use the FSSAI square-dot marker, not just red and green.
          </p>
        </Prose>

        <Figure caption="The live customer menu — category tabs with scroll-spy, veg/non-veg dot markers, per-dish photos, the 'Ask AI' helper and a Hindi toggle.">
          <div className="mx-auto w-full max-w-[320px]">
            <Image
              src="/blog/customer-menu.png"
              alt="LuxMenu customer menu on a phone, showing Starters with Paneer Tikka, Chicken Tikka and Veg Spring Roll, each with a veg/non-veg marker, price and photo."
              width={780}
              height={1688}
              sizes="(max-width: 640px) 90vw, 320px"
              className="h-auto w-full rounded-xl border border-outline-variant"
            />
          </div>
        </Figure>

        <Prose>
          <p>
            Many diners read the menu more comfortably in Hindi, so each dish can carry a
            translation and the menu has a one-tap language toggle. It appears only when the menu
            actually has Hindi content, the choice is remembered in <code>localStorage</code> for
            the next visit, and any dish without a translation quietly falls back to English — no
            half-translated screens.
          </p>
        </Prose>

        <Prose>
          <p>
            The <strong>kitchen display</strong> is designed for a 10-inch tablet read from three
            feet away: large type, four status columns, a chime on new tickets, and one primary
            button per card — no dropdowns. Card borders turn amber past 15 minutes and red past
            25, so a stalled ticket is impossible to miss.
          </p>
        </Prose>

        <Figure caption="The live kitchen display — four status columns, a per-ticket elapsed timer, amber 'Slow' and red 'Late' overdue flags, highlighted item notes, and one primary action per card.">
          <Image
            src="/blog/kitchen-display.png"
            alt="LuxMenu kitchen display on a tablet: New, Preparing, Ready and Served columns. A ticket is flagged red 'Late · 26m' and another amber 'Slow · 17m', with Accept, Mark Ready and Mark Served buttons."
            width={2560}
            height={1600}
            sizes="(max-width: 1024px) 100vw, 760px"
            className="h-auto w-full rounded-xl border border-outline-variant"
          />
        </Figure>
      </ArticleSection>

      {/* ── AI assistants ─────────────────────────────────────────────────── */}
      <ArticleSection id="ai" eyebrow="Implementation" title="Ask AI, treated as untrusted">
        <Prose>
          <p>
            Two surfaces have an assistant. On the menu, a guest can ask for &ldquo;something spicy
            and veg&rdquo; — or <span lang="hi">&ldquo;कुछ मीठा?&rdquo;</span> — and get back
            tappable dish cards. In the dashboard, an owner can ask &ldquo;how did today compare
            with yesterday?&rdquo; and get an answer drawn from their own sales. Both are
            tool-using agents built on Claude through the Anthropic SDK&rsquo;s tool runner, and
            both start from the same assumption: <strong>the model is an untrusted component.</strong>
          </p>
        </Prose>

        <Callout tone="warning" title="The model can be wrong, and the text it reads can be hostile">
          A diner&rsquo;s message, an owner-written dish description, a photo of a menu — any of it
          can carry instructions aimed at the model. So every untrusted string is fenced in tags
          the system prompt is told to treat as data, tools are read-only and bound to one
          restaurant before the model ever sees them, and anything the model returns that the app
          acts on — item ids, food types — is re-checked in code against the database.
        </Callout>

        <Prose>
          <p>
            The customer assistant has exactly three tools — search the menu, read a dish, suggest
            dishes — and no others. By construction it cannot add to the cart, place an order or
            quote a price: it suggests, the diner taps, and the normal cart and{" "}
            <code>POST /api/orders</code> path prices everything server-side as before. Any currency
            amount the model writes is redacted, and any invented allergen or &ldquo;healthy&rdquo;
            claim is dropped — the menu carries no allergen data, so such a claim could only be made
            up, and a wrong one hurts someone.
          </p>
        </Prose>

        <CodeBlock
          filename="src/lib/ai/guardrails.ts"
          code={`// Prices the diner sees come from the database via pricing.ts; a price typed
// by the model may be stale, mis-added or invented, so it is removed.
export function redactCurrencyAmounts(text: string): string {
  return text.replace(CURRENCY_RE, "(price on the card)");
}

// The schema has no allergen data, so a "gluten-free" / "vegan" / "healthy"
// claim from the model is invented. Checked in English and in Hindi.
export function containsHealthClaim(text: string): boolean {
  return HEALTH_CLAIM_RE.test(text) || HEALTH_CLAIM_HI_RE.test(text);
}`}
        />

        <Prose>
          <p>
            The owner assistant answers from four read-only tools — today&rsquo;s sales, recent
            orders, best sellers, unsold dishes — and never sees a customer name or phone number,
            because its results can leave LuxMenu. Its headline rule is <strong>grounding</strong>:
            the model drafts, code checks. Every figure in the reply is compared against what the
            tools actually returned; a number that isn&rsquo;t in the data fails the check, the
            answer is regenerated once with the bad figures as feedback, and if it still
            doesn&rsquo;t ground it is returned clearly marked <em>unverified</em> rather than shown
            as fact.
          </p>
          <p>
            Those same four tools are also exposed as a standard <strong>MCP server</strong>, so an
            owner can point their own AI client at their restaurant&rsquo;s numbers. Access is a
            personal token — <code>qbt_</code> followed by 256 random bits, of which only a SHA-256
            hash is stored — verified on every request against a still-active owner or manager, and
            revocable instantly.
          </p>
        </Prose>

        <Callout tone="info" title="Every AI route has a kill switch and a Redis-backed limit">
          Each feature reads an env flag — <code>AI_MENU_ASSISTANT_ENABLED</code> and its siblings —
          so one config change turns it off. Every route is rate-limited per IP and per restaurant
          through the same Upstash-backed limiter as the ordering routes.
        </Callout>
      </ArticleSection>

      {/* ── A real lesson ─────────────────────────────────────────────────── */}
      <ArticleSection id="lesson" eyebrow="What I learned" title="The realtime trap">
        <Prose>
          <p>
            The plan was to drive every staff screen with Supabase Realtime — subscribe to
            Postgres changes, done. In practice it didn&rsquo;t work, and the reason was a
            genuinely useful lesson about how auth and Row-Level Security interact.
          </p>
          <p>
            Staff authenticate with a server-set cookie, not a Supabase session. So the browser&rsquo;s
            anonymous realtime client has no identity — and because RLS policies filter every row
            by the staff member&rsquo;s restaurant, the anon client is correctly allowed to read{" "}
            <strong>zero</strong> orders. The subscription connected fine and delivered nothing.
          </p>
        </Prose>

        <Callout tone="warning" title="Security working as intended looks like a bug">
          RLS wasn&rsquo;t broken — it was doing exactly its job. The anon client had no tenant
          identity, so it saw no rows. The fix was to stop fighting it: staff screens poll a
          server route that runs with the proper service-side identity, and only the customer-facing
          surfaces use the anon realtime client. Correct beats clever.
        </Callout>
      </ArticleSection>

      {/* ── Security ──────────────────────────────────────────────────────── */}
      <ArticleSection id="security" eyebrow="Hardening" title="Security, briefly">
        <Prose>
          <p>These are treated as bugs, not preferences, if violated:</p>
          <ul>
            <li>The Supabase <strong>service-role key is server-only</strong> — it must never appear in a client component.</li>
            <li>The <strong>Razorpay webhook signature is verified</strong> before any payment state is mutated.</li>
            <li>QR tokens are <code>crypto.randomUUID()</code>-derived, never sequential and never guessable.</li>
            <li><code>POST /api/orders</code> and PIN login are <strong>rate-limited per IP</strong>, backed by Upstash Redis.</li>
            <li>Every API input is validated with a <strong>zod schema</strong> — no raw <code>req.json()</code> destructuring.</li>
            <li>Owner API tokens are 256-bit random, stored only as a <strong>SHA-256 hash</strong>, re-checked on every request and revocable instantly.</li>
          </ul>
        </Prose>

        <Prose>
          <p>
            The rate limiter is the one piece worth a closer look, because it forced a real
            availability decision. Counters live in <strong>Upstash Redis</strong> so that a limit
            of 20/min means 20/min in total, not 20/min per serverless instance — the{" "}
            <code>INCR</code> and the window&rsquo;s expiry run in a single Lua script, so two cold
            instances can&rsquo;t both think they saw the first request and both reset the window.
            Locally and in tests there&rsquo;s no Redis, so it falls back to an in-process map.
          </p>
        </Prose>

        <CodeBlock
          filename="src/lib/rate-limit.ts"
          code={`// A rate check must never hold a customer's order hostage to a slow Redis.
try {
  const count = await withTimeout(
    redisStore.incrWithWindow(KEY_PREFIX + key, windowMs),
    REDIS_TIMEOUT_MS, // 1s — one attempt, no retry loop
  );
  return count <= limit;
} catch (err) {
  // Fail OPEN to a weaker in-memory limit, never to no limit at all.
  console.error("[rate-limit] Redis unavailable; using in-memory limit", err);
  return checkInMemory(key, limit, windowMs, Date.now());
}`}
        />

        <Callout tone="warning" title="Fail open, on purpose">
          If Redis errors or takes longer than a second, the request falls back to the per-instance
          in-memory limiter instead of being blocked. Failing <em>closed</em> would mean a Redis
          outage stops guests ordering and staff logging in — strictly worse than briefly
          approximate limits. Every fallback is logged so the degradation is visible, not silent.
        </Callout>
      </ArticleSection>

      {/* ── Outcomes ──────────────────────────────────────────────────────── */}
      <ArticleSection id="outcomes" eyebrow="Key outcomes" title="What shipped">
        <Prose>
          <p>
            Release 1 does what it set out to do: a guest can scan, order and pay, the kitchen
            sees the ticket instantly, and the owner sees the day&rsquo;s numbers — all with
            strict tenant isolation and server-authoritative money.
          </p>
        </Prose>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <StatCard value="1" label="Codebase" sub="App, dashboard and API in one repo" />
          <StatCard value="0" label="Trusted client totals" sub="Every total recomputed server-side" />
          <StatCard value="100%" label="Tenant-scoped queries" sub="restaurant_id on every tenant read" />
        </div>

        <Prose className="mt-8">
          <p>
            Just as important as the features is the discipline around them: pricing lives in one
            file, DB rows map to domain objects in one place, order creation is idempotent, and
            status changes are a validated state machine with an audit trail. That&rsquo;s the part
            that makes the next release safe to build.
          </p>
          <h3>Where it goes next</h3>
          <p>
            Split-bill payments already ship — several phones at one table, each paying their share
            through a Razorpay QR, reconciled server-side — as do the two AI assistants. Next on the
            roadmap: time-based menus with happy-hour pricing, private negative feedback routed to
            the owner, and richer reports for table-turnover time. Each one builds on the same
            spine: one tenant, one source of truth for money, one forward-only order lifecycle.
          </p>
        </Prose>
      </ArticleSection>
    </div>
  );
}
