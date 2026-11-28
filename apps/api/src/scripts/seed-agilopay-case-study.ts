/**
 * Upserts the AgiloPay case study into the Project table.
 * Run from apps/api:  pnpm exec tsx --env-file=../../.env src/scripts/seed-agilopay-case-study.ts
 * Idempotent: re-running updates the same slug.
 *
 * Homepage order is publishedAt desc. Target order:
 *   1 Bikrighor (now), 2 AgiloPay (2026-11-27), 3 Broker Note (2026-11-26),
 *   4 ISP Nova (2026-11-25), 5 Servero (2026-11-24), 6 Ponnokhata (2026-11-23), then older work.
 */
import { prisma } from "@portfolio/db";

const SLUG = "agilopay-payment-gateway-orchestration-platform";

const contentHtml = `
<h2>Short answer: what is AgiloPay?</h2>
<p><strong>AgiloPay</strong> is a payment orchestration platform I designed and built so that every product I run shares one secure payment path. Merchant applications submit a payment request, AgiloPay routes it to the right provider (Paddle, Stripe, EPS, bKash, Rocket or SSLCommerz), tracks the payment state, and notifies the application with a signed callback. It also owns subscription plans, coupons, invoices and dunning. It currently serves Agilo Academy, Agency, CRM, DreamPOS, and the SaaS billing for ISP Nova and Ponnokhata.</p>
<p>This case study covers the problem, the architecture, the hard engineering decisions and the security model. AgiloPay is an internal platform rather than a public website, so the discoverability section focuses on its documentation and developer experience.</p>

<h2>Project snapshot</h2>
<table>
<tbody>
<tr><th>Product</th><td>AgiloPay, a multi-gateway payment and subscription orchestration service</td></tr>
<tr><th>My role</th><td>Lead Backend Engineer & Payments Architect</td></tr>
<tr><th>Model</th><td>Internal platform service with an ops admin console and a private TypeScript SDK</td></tr>
<tr><th>Build window</th><td>First commit June 2026, with subscriptions and recurring billing added by October 2026</td></tr>
<tr><th>Scale of the codebase</th><td>24 data models, 20+ API modules, 25,000+ lines of TypeScript across API, admin dashboard and SDK</td></tr>
<tr><th>Stack</th><td>Node.js, Express, TypeScript (strict), PostgreSQL, Prisma, Redis, BullMQ, Zod, Pino, Next.js, Docker, OpenAPI 3.1</td></tr>
</tbody>
</table>

<h2>What problem does AgiloPay solve?</h2>
<p>Each product I built needed to take money, and each started by wiring its own gateways. That repeats the same risky work and spreads it thin:</p>
<ul>
<li><strong>Duplicated payment code.</strong> bKash, Nagad, Rocket, SSLCommerz, EPS, Stripe and Paddle integrations were copied between apps, each with its own bugs.</li>
<li><strong>Secrets everywhere.</strong> Gateway credentials lived in every application's environment.</li>
<li><strong>Inconsistent state.</strong> Webhooks, redirects and retries were handled differently per app, so payments could be marked paid twice or lost.</li>
<li><strong>Different rules for different currencies.</strong> Bangladeshi gateways take one-time payments in taka. International subscriptions need card processors in dollars.</li>
</ul>
<p>The brief: one service that owns money movement, so applications only say "charge this customer" and trust a verified answer.</p>

<h2>What did I build?</h2>
<h3>Payments and checkout</h3>
<ul>
<li><strong>Checkout sessions:</strong> a merchant creates a session, the customer is sent to the chosen gateway, and AgiloPay handles the return and confirmation.</li>
<li><strong>Gateway adapters</strong> behind a single interface for Paddle, Stripe, EPS, bKash, Rocket and SSLCommerz, with a <strong>routing engine</strong> that picks a provider by currency, rules and availability.</li>
<li><strong>Refunds</strong> and payment event history for every state change.</li>
</ul>

<h3>Subscriptions and recurring billing</h3>
<p>AgiloPay owns the plan catalog, coupons, subscription lifecycle state machine, invoices and dunning policy, while Paddle or Stripe perform the actual collection. Bangladeshi gateways are one-time only, so a subscription in an unsupported currency is rejected up front with a clear error instead of failing later.</p>

<h3>Callbacks and webhooks</h3>
<p>Inbound gateway webhooks are signature-verified. Outbound callbacks to merchant apps are HMAC-signed and delivered through a retry queue, so an application that is briefly down still hears about the payment.</p>

<h3>Operations console and SDK</h3>
<p>A Next.js admin dashboard gives ops a view of merchants, payments, refunds, gateways, reconciliation and audit logs. A private TypeScript client SDK, published to GitHub Packages, lets each merchant app integrate in a few lines.</p>

<h2>How is it architected?</h2>
<ul>
<li><strong>Layered modules:</strong> controllers stay thin, business rules live in services, and each domain (checkout, payment, refund, subscription, plan, coupon, invoice, callback, webhook, reconciliation, audit, idempotency) is its own module.</li>
<li><strong>Adapter pattern for gateways:</strong> a new provider means a new adapter, not a change to payment logic.</li>
<li><strong>PostgreSQL with Prisma</strong> for state, <strong>Redis and BullMQ</strong> for callback delivery, retries and scheduled reconciliation.</li>
<li><strong>API-first:</strong> every endpoint is defined in an OpenAPI 3.1 contract and Zod schemas before any code is written, and the same contract drives docs and the SDK.</li>
<li><strong>Observability:</strong> structured Pino logs, a metrics module and health checks.</li>
</ul>

<h2>What were the hard engineering decisions?</h2>
<h3>How do you prevent double charges and double credits?</h3>
<p>Every mutating call carries an idempotency key, and the idempotency module stores and replays the original result. Gateway webhooks and customer redirects can both report the same success, so state transitions are one-way and a payment already settled is never settled again.</p>

<h3>How do you trust a webhook?</h3>
<p>Nothing from a gateway changes state until its signature is verified. For gateways without webhooks, the return endpoint re-queries the provider rather than trusting query parameters, and a reconciliation job later compares AgiloPay's records against the provider's to catch anything missed.</p>

<h3>How are gateway secrets protected?</h3>
<p>Gateway credentials are encrypted with envelope encryption, with a documented key-rotation procedure. Merchants authenticate with API keys and HMAC signatures, admins with JWT, and every sensitive action writes an audit record. Card data is never stored: AgiloPay handles references, not card numbers.</p>

<h3>Where does AgiloPay stop?</h3>
<p>Deliberately, it does not own users, products, orders, customers or entitlements. Those belong to the requesting application, which keeps the service small and keeps a payment bug from becoming a business-logic bug.</p>

<h3>How was the cutover done safely?</h3>
<p>Moving ISP Nova and Ponnokhata onto AgiloPay followed a written cutover runbook: prepare a merchant record, wire credentials, remove the legacy per-gateway adapters, and verify callbacks. Deleting the old adapters left one payment path to secure and test.</p>

<h2>How is AgiloPay documented for developers and AI tools?</h2>
<p>AgiloPay is internal, so its audience is engineers and coding assistants rather than search users. The same discoverability principles apply.</p>
<ul>
<li><strong>Machine-readable contract:</strong> the OpenAPI 3.1 specification is the source of truth, with Swagger UI and Redoc rendered from it.</li>
<li><strong>Task-oriented docs:</strong> architecture, API, database, security, events, webhooks, subscriptions, key rotation and a user guide, each answering one question directly.</li>
<li><strong>Typed SDK:</strong> the client library gives autocompletion and examples that code assistants can use correctly.</li>
<li><strong>Project rules file:</strong> a session-start protocol and module boundaries written down so any engineer or AI assistant extends the service consistently.</li>
</ul>

<h2>Results</h2>
<ul>
<li>One payment service now backs several products, replacing separate gateway integrations in each app.</li>
<li>Six payment providers behind one adapter interface, covering taka gateways and international card processors.</li>
<li>Subscription lifecycle, coupons, invoicing and dunning policy centralized instead of rebuilt per product.</li>
<li>A documented, signed and idempotent path for every payment and callback, built by one engineer in a few months.</li>
</ul>
<p>Live sandbox verification of recurring billing with Paddle and Stripe credentials was still pending when this was written. I do not claim transaction volumes or success rates here, because I have not published audited figures.</p>

<h2>Frequently asked questions</h2>
<h3>What does AgiloPay do?</h3>
<p>It receives payment requests from merchant applications, routes them to a payment provider, tracks the state, handles refunds and subscriptions, and notifies the application through signed callbacks.</p>
<h3>Which payment providers does it support?</h3>
<p>Paddle, Stripe, EPS, bKash, Rocket and SSLCommerz. Bangladeshi gateways handle one-time payments, and recurring subscriptions run through Paddle or Stripe.</p>
<h3>What tech stack is AgiloPay built on?</h3>
<p>Node.js, Express and strict TypeScript with PostgreSQL and Prisma, Redis and BullMQ for queues, Zod validation, Pino logging, a Next.js admin console, and an OpenAPI 3.1 contract.</p>
<h3>Can I hire the person who built it?</h3>
<p>Yes. I build payment integrations, billing systems and SaaS platforms. <a href="/book">Book a call</a> to talk through your project.</p>
`.trim();

async function main() {
  const data = {
    title: "AgiloPay: A Multi-Gateway Payment Orchestration Platform",
    slug: SLUG,
    excerpt:
      "How I designed and built AgiloPay, a payment orchestration service that routes payments across bKash, Rocket, SSLCommerz, EPS, Stripe and Paddle, handles subscriptions and signed callbacks, and powers every product I run.",
    industry: "Fintech / Payments",
    tags: ["Payments", "Fintech", "Subscriptions", "bKash", "Stripe", "Paddle", "Node.js", "PostgreSQL", "BullMQ", "API Design"],
    client: "AgiloPay (own platform)",
    role: "Lead Backend Engineer & Payments Architect",
    outcome: "One idempotent, signed payment path for six gateways, shared by multiple SaaS products",
    year: "2026",
    contentHtml,
    coverImageUrl: "/case-study-agilopay-cover.png",
    thumbnailUrl: "/case-study-agilopay-thumbnail.png",
    status: "published" as const,
    publishedAt: new Date("2026-11-27T00:00:00.000Z"),
    seoTitle: "AgiloPay Case Study: Payment Orchestration Platform",
    seoDescription:
      "Case study: AgiloPay, a payment orchestration platform routing bKash, SSLCommerz, Stripe and Paddle with idempotency and signed callbacks.",
    ogImage: "https://nafizanam.com/case-study-agilopay-cover.png",
  };
  const { publishedAt, ...update } = data;
  const project = await prisma.project.upsert({
    where: { slug: SLUG },
    create: data,
    update,
  });
  console.log("upserted project", project.id, project.slug);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
