/**
 * Upserts the Bikrighor case study into the Project table.
 * Run from apps/api:  pnpm exec tsx src/scripts/seed-bikrighor-case-study.ts
 * Idempotent: re-running updates the same slug.
 */
import { prisma } from "@portfolio/db";

const SLUG = "bikrighor-multi-tenant-ecommerce-saas-bangladesh";

const contentHtml = `
<h2>Short answer: what is Bikrighor?</h2>
<p><strong>Bikrighor</strong> (<a href="https://bikrighor.com" target="_blank" rel="noopener">bikrighor.com</a>) is a multi-tenant ecommerce SaaS I designed and built end to end for Bangladeshi merchants. A merchant signs up, picks a storefront template, customizes it in a drag-and-drop block builder, connects local payments (bKash, Nagad, Rocket, SSLCommerz) and couriers (Pathao, Steadfast, RedX), and goes live with 0% sales commission. Flat BDT subscription plans start at ৳999/month with a 14-day free trial.</p>
<p>This case study covers the problem, the architecture, the hard engineering decisions, and how the product was built to be found by search engines, answer engines and AI assistants from day one.</p>

<h2>Project snapshot</h2>
<table>
<tbody>
<tr><th>Product</th><td>Bikrighor, online store builder for Bangladesh</td></tr>
<tr><th>Live site</th><td><a href="https://bikrighor.com" target="_blank" rel="noopener">bikrighor.com</a></td></tr>
<tr><th>My role</th><td>Lead Full-Stack Engineer & Solutions Architect</td></tr>
<tr><th>Model</th><td>Multi-tenant SaaS: storefront, landing pages, merchant dashboard, branded mobile app</td></tr>
<tr><th>Build window</th><td>First commit July 2026, production deploys running by autumn 2026</td></tr>
<tr><th>Scale of the codebase</th><td>19 backend domain modules, 280+ database migrations, 80,000+ lines of Go, 100,000+ lines of TypeScript</td></tr>
<tr><th>Stack</th><td>Go, PostgreSQL 16 (row-level security), Redis, Meilisearch, Next.js, Tailwind, Expo, Cloudflare R2, Docker</td></tr>
</tbody>
</table>

<h2>What problem does Bikrighor solve?</h2>
<p>Most Bangladeshi small businesses still sell through Facebook pages and WhatsApp. That works until volume grows, and then the same four problems appear:</p>
<ul>
<li><strong>Cash on delivery fraud.</strong> Fake and returned COD orders eat margin. Merchants book couriers blind and pay return fees.</li>
<li><strong>Manual logistics.</strong> Copy-pasting addresses into courier portals, one order at a time, across several couriers.</li>
<li><strong>Foreign platforms that do not fit.</strong> Global store builders charge in dollars, take a cut of sales, and have no bKash, Nagad or local courier support.</li>
<li><strong>No bilingual tooling.</strong> Merchants and customers move between Bangla and English; most tools handle only one.</li>
</ul>
<p>The brief I set myself: a store builder that a boutique owner can launch in minutes, priced in taka, with local payments, couriers and fraud screening built in rather than bolted on.</p>

<h2>What did I build?</h2>
<h3>Visual block-based store builder</h3>
<p>Merchants assemble pages from a registry of 30 block definitions (layout, content, commerce, marketing). Pages, themes and templates are described by shared Zod schemas, then rendered by one renderer package, so the editor preview and the live storefront are the same code path. Five production templates ship today, from a general starter to grocery, electronics and modest fashion.</p>

<h3>Commerce loop built for local reality</h3>
<ul>
<li><strong>Payments:</strong> bKash, Nagad, Rocket, SSLCommerz, EPS, Upay and Stripe, plus cash on delivery.</li>
<li><strong>Couriers:</strong> Steadfast, Pathao, RedX, Paperfly and Carrybee with one-click booking and automatic routing between couriers.</li>
<li><strong>COD fraud screening:</strong> orders are scored before dispatch using courier and district history.</li>
<li><strong>Inventory:</strong> one stock count synced across website, Facebook/Instagram shop and POS.</li>
<li><strong>Messaging:</strong> WhatsApp order confirmations and cart recovery, SMS, and email.</li>
</ul>

<h3>AI features</h3>
<p>An AI catalog generator drafts product titles and descriptions in Bangla and English. A bilingual shopping assistant for web and WhatsApp can search products and add items to the cart.</p>

<h3>Growth and partner engine</h3>
<p>A tiered partner program lets agencies and freelancers earn recurring commission. It includes referral attribution with a 60-day cookie, milestone cash gifts granted exactly once per tier, a payout ledger, and an admin console. A store ownership transfer flow lets an agency build a client store, hand over ownership by claim link, and stay on as a developer collaborator.</p>

<h2>How is it architected?</h2>
<p>Bikrighor is a pnpm and Turborepo monorepo with a Go backend and Next.js and Expo front ends.</p>
<ul>
<li><strong>Go gateway</strong> with 19 domain modules (catalog, orders, billing, courier, partners, storefront, inbox, security and more) behind a Chi router, with service contracts defined for gRPC extraction later. I kept it a modular monolith first: one deployable, strict module boundaries, no premature microservices.</li>
<li><strong>PostgreSQL 16 with row-level security.</strong> Tenant isolation is enforced by the database, not only by application code. A forgotten <code>WHERE org_id = ?</code> cannot leak another merchant's data.</li>
<li><strong>sqlc and golang-migrate.</strong> Typed queries generated from SQL, and every schema change is a numbered migration. The repo has passed 280 of them.</li>
<li><strong>Next.js dashboard and tenant storefronts</strong> in one app, with hostname-based routing to custom domains and an SSL agent service for certificates.</li>
<li><strong>Expo mobile apps:</strong> a merchant app and a branded customer app generated per store by a build worker.</li>
<li><strong>Redis, Meilisearch, Cloudflare R2</strong> for caching and queues, typo-tolerant product search, and media storage.</li>
</ul>

<h2>What were the hard engineering decisions?</h2>
<h3>Why enforce multi-tenancy in the database?</h3>
<p>Application-level tenant filters fail the first time someone writes a query in a hurry. Row-level security makes isolation the default and failure loud. The cost is discipline in connection handling: every request sets the tenant context, and platform-admin paths use explicit, audited policies.</p>

<h3>How are merchant credentials protected?</h3>
<p>Payment and courier API keys are encrypted at rest with AES-GCM, with ciphertext bound to the organization, category and provider so a stolen row cannot be replayed under another tenant. Keys rotate through a decrypt-only previous-key list and re-encrypt lazily on read.</p>

<h3>How does auth hold up?</h3>
<p>Self-hosted JWT sessions with refresh-token families and session watermarks, so a leaked token can be invalidated as a group. Checkout uses OTP verification, and public forms sit behind Cloudflare Turnstile.</p>

<h3>How do deployments stay safe?</h3>
<p>A CI pipeline builds images and migrates a Postgres database before rolling the gateway and web containers on a VPS. One real incident shaped it: a renumbered migration left a stale file on the server and two migrations claimed version 38. The pipeline now wipes the remote migrations directory before each sync so the server always mirrors the repo.</p>

<h2>How was Bikrighor built for SEO, AEO, GEO and AIO?</h2>
<p>A store builder lives or dies on discoverability, both for Bikrighor itself and for every merchant storefront it generates. Search is treated as a product feature, not a launch checklist.</p>

<h3>Classic SEO</h3>
<ul>
<li>A central SEO library generates per-page metadata, canonical URLs and Open Graph images, so no page ships without them.</li>
<li>Structured data (JSON-LD graph) for the organization, software product, offers and breadcrumbs.</li>
<li><code>robots.txt</code> and <code>sitemap.xml</code> generated from routes. Private, auth and checkout routes are explicitly <code>noindex</code>.</li>
<li>Performance targets of fast CDN delivery and sub-second largest contentful paint on storefronts, because Core Web Vitals are a ranking input and a conversion input.</li>
<li>Bangla and English content with a language toggle, so the product can rank for queries in both languages.</li>
</ul>

<h3>AEO: answer engine optimization</h3>
<ul>
<li>Pages lead with a direct, quotable answer, then expand. Pricing, integrations and plan limits are stated as plain facts in plain HTML, not hidden in images or scripts.</li>
<li>Question-style headings that match how merchants actually ask ("Does Bikrighor charge sales commission?", "Which couriers are supported?").</li>
</ul>

<h3>GEO and AIO: generative and AI-overview optimization</h3>
<ul>
<li>A <code>llms.txt</code> file gives AI crawlers a clean, curated map of what the product is and where authoritative pages live.</li>
<li>Consistent entity naming (Bikrighor, bikrighor.com, the engineer) across schema, copy and profiles so models resolve it as one entity.</li>
<li>Specific, checkable facts (taka pricing, named integrations, 64-district coverage) rather than vague superlatives, which generative engines can cite with confidence.</li>
</ul>

<h3>Measurement</h3>
<p>The platform runs its own Google Tag Manager container with Consent Mode v2 (denied by default, banner-controlled) and a typed event layer covering the full funnel: sign up, email verified, store created, onboarding steps, product created, page published, checkout and purchase. A first-party server-side GTM endpoint and GA4 Measurement Protocol events from the backend (first order received, subscription started, payment failed, churn) capture what browsers cannot. Staff and impersonation sessions are muted so internal use never pollutes the data.</p>

<h2>Results</h2>
<ul>
<li>A live, multi-tenant platform at <a href="https://bikrighor.com" target="_blank" rel="noopener">bikrighor.com</a>, shipped by one engineer in roughly four months of building.</li>
<li>The complete merchant loop works end to end: catalog, cart, checkout, local payment, courier booking, fulfilment and billing.</li>
<li>A partner channel and an agency handover flow that make distribution part of the product.</li>
<li>Search, answer-engine and AI-crawler discoverability built into the platform instead of retrofitted.</li>
</ul>
<p>Merchant-outcome figures shown on the Bikrighor site (conversion lifts, fake-order catch rate, return-loss savings) are the product's own published claims; I do not restate them here as independently audited results.</p>

<h2>Frequently asked questions</h2>
<h3>Does Bikrighor charge a commission on sales?</h3>
<p>No. Bikrighor charges a flat monthly or yearly subscription in BDT (Starter ৳999, Growth ৳1,999, Scale ৳3,999 per month) and takes 0% of merchant sales.</p>
<h3>Which payment methods and couriers does it support?</h3>
<p>Payments: bKash, Nagad, Rocket, SSLCommerz, EPS, Upay, Stripe and cash on delivery. Couriers: Steadfast, Pathao, RedX, Paperfly and Carrybee.</p>
<h3>What tech stack is Bikrighor built on?</h3>
<p>A Go backend, PostgreSQL 16 with row-level security, Redis, Meilisearch, Next.js with Tailwind for the dashboard and storefronts, Expo for mobile, and Cloudflare R2 for media, deployed with Docker.</p>
<h3>Can I hire the person who built it?</h3>
<p>Yes. I build SaaS products, ecommerce platforms and tracking and analytics systems for founders and teams. <a href="/book">Book a call</a> to talk through your product.</p>
`.trim();

async function main() {
  const data = {
    title: "Bikrighor: A Multi-Tenant Ecommerce SaaS Built for Bangladesh",
    slug: SLUG,
    excerpt:
      "How I designed and built Bikrighor, a multi-tenant ecommerce SaaS with a visual store builder, local payments, courier automation and COD fraud screening, and engineered it to be found by search engines and AI assistants.",
    industry: "SaaS / Ecommerce",
    tags: ["SaaS", "Ecommerce", "Multi-tenant", "Go", "Next.js", "PostgreSQL", "SEO", "AEO", "GEO"],
    client: "Bikrighor (own product)",
    role: "Lead Full-Stack Engineer & Solutions Architect",
    outcome: "Live multi-tenant SaaS with 0% sales commission, local payments and courier automation",
    year: "2026",
    contentHtml,
    coverImageUrl: "/case-study-bikrighor-cover.png",
    status: "published" as const,
    publishedAt: new Date(),
    seoTitle: "Bikrighor Case Study: Ecommerce SaaS Built for Bangladesh",
    seoDescription:
      "Case study: Bikrighor, a multi-tenant ecommerce SaaS for Bangladesh with Go and Postgres RLS, bKash and courier integrations, and COD fraud screening.",
    ogImage: "https://nafizanam.com/case-study-bikrighor-cover.png",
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
