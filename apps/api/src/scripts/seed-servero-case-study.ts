/**
 * Upserts the Servero case study into the Project table.
 * Run from apps/api:  pnpm exec tsx --env-file=../../.env src/scripts/seed-servero-case-study.ts
 * Idempotent: re-running updates the same slug.
 *
 * Homepage order is publishedAt desc. This date places it 5th, directly after the
 * ISP Nova case study (2026-11-25) and before "ai-business-intelligence-dashboard" (older work).
 */
import { prisma } from "@portfolio/db";

const SLUG = "servero-server-side-gtm-hosting-saas";

const contentHtml = `
<h2>Short answer: what is Servero?</h2>
<p><strong>Servero</strong> (<a href="https://servero.io" target="_blank" rel="noopener">servero.io</a>) is a managed server-side Google Tag Manager (sGTM) hosting platform that I designed and built. A customer connects their domain with one DNS record, Servero provisions an isolated sGTM container on a first-party subdomain such as <code>track.yourstore.com</code>, and conversion events are routed server-side to Meta, Google, TikTok and other ad platforms. The goal is to recover conversion data lost to ad blockers, Safari cookie limits and stripped click IDs. Plans run from a free tier to custom volume, priced in USD or BDT.</p>
<p>This case study covers the problem, the architecture, the hard engineering decisions, and how the product was set up to be found by search engines, answer engines and AI assistants.</p>

<h2>Project snapshot</h2>
<table>
<tbody>
<tr><th>Product</th><td>Servero, managed server-side GTM hosting</td></tr>
<tr><th>Live site</th><td><a href="https://servero.io" target="_blank" rel="noopener">servero.io</a></td></tr>
<tr><th>My role</th><td>Lead Full-Stack & DevOps Engineer</td></tr>
<tr><th>Model</th><td>Multi-tenant SaaS that runs one isolated sGTM container per customer</td></tr>
<tr><th>Build window</th><td>First commit January 2026, with the white-label core backend following in May 2026 and shipping continuously since</td></tr>
<tr><th>Scale of the codebase</th><td>85+ data models, 130+ database migrations, 190,000+ lines of TypeScript across the backend, dashboard app, marketing site and SSL agent</td></tr>
<tr><th>Stack</th><td>Node.js, Express, Prisma, PostgreSQL 16, Redis, BullMQ, Dockerode, Next.js 15, nginx, certbot, Docker</td></tr>
</tbody>
</table>

<h2>What problem does Servero solve?</h2>
<p>Browser-side tracking is leaking. Ad blockers, Safari's Intelligent Tracking Prevention, shorter cookie lifetimes and click IDs stripped from URLs mean ad platforms see only part of the conversions they drive. Their optimization then runs on incomplete data and ad spend is wasted.</p>
<p>Server-side tagging is the standard fix, but self-hosting an sGTM container means standing up cloud infrastructure, wiring a custom domain and SSL, and watching it for failures. Existing hosted options either charge heavily at volume or leave out the modules that actually recover data. The brief I set for Servero:</p>
<ul>
<li><strong>Fifteen minutes to first-party tracking</strong> for a store owner who has never touched a server.</li>
<li><strong>Data recovery built in,</strong> not sold as add-ons: longer-lived cookies, click ID restoration and consent handling.</li>
<li><strong>Fair, predictable pricing</strong> by monthly request volume, including local currency billing for South Asian customers.</li>
<li><strong>Agency-friendly operation,</strong> with many client containers under one account.</li>
</ul>

<h2>What did I build?</h2>
<h3>Managed sGTM containers on the customer's own subdomain</h3>
<p>The customer adds a CNAME. An SSL agent issues and renews certificates, a load balancer routes traffic, and the backend provisions an isolated Google Tag Manager server container for that tenant. Because the tracking endpoint lives on the customer's own domain, it is first-party and far harder for blockers to cut off.</p>

<h3>Power-ups that recover and protect data</h3>
<ul>
<li><strong>Cookie Keeper:</strong> extends identity cookie life from 7 days to 365 days.</li>
<li><strong>Click ID Restorer:</strong> recovers fbclid, gclid, msclkid and ttclid across sessions when they are stripped from the URL.</li>
<li><strong>Consent Mode v2:</strong> consent-aware tracking with geography-based defaults.</li>
<li><strong>Custom Loader:</strong> serves the tag script from the first-party domain to avoid script blocking.</li>
<li><strong>Quality and safety:</strong> bot detection, IP and country blocklists, user-agent and geo headers, PII anonymization, and an XML-to-JSON transformer.</li>
<li><strong>Operations:</strong> multi-domain containers, multi-container accounts, dedicated IP, request scheduling and delay, and a file proxy.</li>
</ul>

<h3>Destinations and integrations</h3>
<p>Guides and templates for Meta Conversions API, Google Analytics 4, Google Ads, TikTok Events, LinkedIn, Snapchat and more, plus a custom GA4 deduplication client written as a GTM template. CRM integrations and inbound webhooks feed offline and lead events back in.</p>

<h3>Observability for customers</h3>
<p>A live event stream, per-destination delivery status, request-volume meters and a tracking health-check browser extension help customers prove that events are arriving and being accepted, which is the first question every server-side setup gets.</p>

<h3>Business layer</h3>
<p>Plans by monthly request volume, billing through Paddle for international customers and a local gateway for Bangladesh, coupons, an affiliate programme with levels, an academy for courses, agency handover and client pay links, a marketplace, support tickets and a full admin console.</p>

<h2>How is it architected?</h2>
<p>Servero is split into small deployable pieces that share a white-label core.</p>
<ul>
<li><strong>White-label core backend:</strong> Express, TypeScript and Prisma on PostgreSQL 16. All brand strings come from environment variables, so the same codebase can run under another brand without edits.</li>
<li><strong>Container orchestration with Dockerode:</strong> the backend provisions, monitors, restarts and retires per-tenant sGTM containers, with health monitors, idle-container jobs and config-drift checks.</li>
<li><strong>Redis and BullMQ</strong> run the background work: usage rollups, retention, token expiry, audience sync, reconciliation, alerts and grace-period notices.</li>
<li><strong>Next.js 15 apps:</strong> a marketing website for servero.io and a separate dashboard application.</li>
<li><strong>nginx edge and an SSL agent</strong> handle custom-domain routing and certificate lifecycle on the VPS fleet.</li>
<li><strong>Disaster and rollback runbooks</strong> sit next to the code, because a tracking pipeline that is down loses revenue data that cannot be replayed.</li>
</ul>

<h2>What were the hard engineering decisions?</h2>
<h3>How do you isolate tenants running arbitrary tracking logic?</h3>
<p>Each customer gets their own container rather than sharing a multi-tenant GTM process. A misconfigured tag from one customer cannot slow or leak into another. The cost is orchestration complexity, which I handled with a container service that treats desired state as the source of truth and reconciles against what is actually running.</p>

<h3>How do you keep a tracking endpoint reliable?</h3>
<p>Circuit breakers protect upstream destinations so one slow ad platform does not stall the pipeline. Failed deliveries can be replayed, and a request-delay option and event log retention jobs keep storage and latency predictable. Health checks look at the container, the domain and the custom loader separately, so an alert names the real fault.</p>

<h3>How do you meter and bill fairly?</h3>
<p>Billing is by monthly request count, so the metering has to be exact. I built a period counter with a documented design, a grace period before enforcement, and expiry notifications, so customers are warned before anything is throttled. Payments run through Paddle and a local gateway, with a reconciliation job to catch mismatches.</p>

<h3>How are customer credentials and tokens protected?</h3>
<p>Platform API tokens, integration tokens and OAuth connections are stored encrypted and scoped, with token-expiry jobs and an admin audit log. Auth uses JWT with optional TOTP two-factor, and sensitive admin actions require extra authorization.</p>

<h2>How was Servero built for SEO, AEO, GEO and AIO?</h2>
<p>Server-side tracking is a research-heavy purchase: people search for how to fix lost conversions, for Meta CAPI setup guides, and for comparisons with other hosts. Content is part of the product.</p>
<h3>Classic SEO</h3>
<ul>
<li>A dedicated Next.js 15 marketing site with feature pages, pricing, comparison pages, a changelog, a blog and free tools, each with its own metadata.</li>
<li>A programmatic integrations section, with one page per destination, targeting long-tail searches such as "Meta CAPI server-side setup".</li>
<li>Generated <code>robots.txt</code> and sitemap, with the app dashboard on a separate subdomain so marketing pages stay fast and crawlable.</li>
</ul>
<h3>AEO: answer engine optimization</h3>
<ul>
<li>FAQ and product structured data (JSON-LD) components reused across pages, so questions and answers are machine-readable.</li>
<li>Pricing, request limits and module lists are stated as plain facts, ready to be quoted.</li>
<li>A knowledge base of power-up and integration guides written as direct answers to setup questions.</li>
</ul>
<h3>GEO and AIO: generative and AI-overview optimization</h3>
<ul>
<li>Consistent entity naming for Servero, servero.io and sGTM hosting across schema, copy and docs, so models treat it as one product.</li>
<li>Specific, citable claims instead of vague superlatives: named platforms, named click IDs and exact cookie lifetimes.</li>
<li>Free interactive tools with schema markup, which earn links and citations that a pure feature page does not.</li>
</ul>

<h2>Results</h2>
<ul>
<li>A live managed sGTM hosting product with a free tier, five paid tiers and custom enterprise volume.</li>
<li>Per-tenant container provisioning with first-party domains and automated SSL, so setup takes a DNS record rather than a DevOps project.</li>
<li>More than twenty power-ups and integration guides covering data recovery, consent, filtering and delivery.</li>
<li>Billing, affiliate, agency and admin tooling that let the product operate as a business, built by one engineer.</li>
</ul>
<p>Figures shown on the Servero site, such as customer counts, match-rate and CPA improvements, uptime and latency, and the competitor comparison, are the product's own marketing claims. The live dashboard numbers on the site are illustrative. I do not restate them here as independently audited results.</p>

<h2>Frequently asked questions</h2>
<h3>What does Servero cost?</h3>
<p>There is a free plan with 20K requests a month, then paid plans at $10 (300K), $17 (600K), $35 (2M) and $75 (5M) per month, plus custom plans for 100M+ requests. Yearly billing saves 17%, and billing is available in USD or BDT.</p>
<h3>How does server-side tracking recover lost conversions?</h3>
<p>Events are sent to a container on your own subdomain and forwarded to ad platforms from the server. That avoids many ad-blocker rules and browser cookie limits, and tools such as Cookie Keeper and Click ID Restorer preserve identifiers that browsers would otherwise drop.</p>
<h3>What tech stack is Servero built on?</h3>
<p>A Node.js, Express and Prisma backend on PostgreSQL 16 with Redis and BullMQ, Docker orchestration through Dockerode for per-tenant sGTM containers, Next.js 15 for the website and dashboard, and nginx with an SSL agent for custom domains.</p>
<h3>Can I hire the person who built it?</h3>
<p>Yes. I build SaaS products, tracking and analytics systems, and server-side tagging setups. <a href="/book">Book a call</a> to talk through your project.</p>
`.trim();

async function main() {
  const data = {
    title: "Servero: Managed Server-Side GTM Hosting SaaS",
    slug: SLUG,
    excerpt:
      "How I designed and built Servero, a multi-tenant SaaS that hosts isolated server-side Google Tag Manager containers on first-party domains, with data-recovery power-ups, usage billing and built-in SEO.",
    industry: "SaaS / Analytics",
    tags: ["SaaS", "Server-side GTM", "Tracking", "Analytics", "Docker", "Node.js", "PostgreSQL", "Next.js", "SEO", "AEO"],
    client: "Servero (own product)",
    role: "Lead Full-Stack & DevOps Engineer",
    outcome: "Live managed sGTM platform with per-tenant containers, first-party domains and usage-based billing",
    year: "2026",
    contentHtml,
    coverImageUrl: "/case-study-servero-cover.png",
    status: "published" as const,
    publishedAt: new Date("2026-11-24T00:00:00.000Z"),
    seoTitle: "Servero Case Study: Managed Server-Side GTM SaaS",
    seoDescription:
      "Case study: Servero, a managed server-side GTM hosting SaaS with per-tenant Docker containers, first-party domains, Cookie Keeper and Click ID Restorer.",
    ogImage: "https://nafizanam.com/case-study-servero-cover.png",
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
