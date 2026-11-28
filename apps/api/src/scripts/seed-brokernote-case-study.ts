/**
 * Upserts the Broker Note case study into the Project table.
 * Run from apps/api:  pnpm exec tsx --env-file=../../.env src/scripts/seed-brokernote-case-study.ts
 * Idempotent: re-running updates the same slug.
 *
 * Homepage order is publishedAt desc. This date places it 3rd, after AgiloPay (2026-11-27)
 * and before ISP Nova (2026-11-25). See seed-agilopay-case-study.ts for the full target order.
 */
import { prisma } from "@portfolio/db";

const SLUG = "broker-note-grain-broker-platform-australia";

const contentHtml = `
<h2>Short answer: what is Broker Note?</h2>
<p><strong>Broker Note</strong> (<a href="https://grainbrokernote.com.au" target="_blank" rel="noopener">grainbrokernote.com.au</a>) is a multi-tenant SaaS for Australian grain brokers. A broker enters a deal once, and the platform produces a GTA-style broker note, emails branded PDFs to the seller and the buyer, and raises the buyer invoice and the seller's RCTI in Xero. It replaces retyping the same deal into Word, email and accounting software.</p>
<p>This case study covers the problem, the serverless architecture, the hard engineering decisions, and how the marketing site was built to be found and understood by search engines and AI assistants.</p>

<h2>Project snapshot</h2>
<table>
<tbody>
<tr><th>Product</th><td>Broker Note, broker note, RCTI and invoicing software for Australian grain brokers</td></tr>
<tr><th>Live site</th><td><a href="https://grainbrokernote.com.au" target="_blank" rel="noopener">grainbrokernote.com.au</a></td></tr>
<tr><th>My role</th><td>Lead Full-Stack & Cloud Engineer</td></tr>
<tr><th>Model</th><td>Multi-tenant SaaS for brokers, with counterparties receiving PDFs without needing an account</td></tr>
<tr><th>Build window</th><td>First commit August 2026, shipping continuously through November 2026</td></tr>
<tr><th>Scale of the codebase</th><td>70,000+ lines of TypeScript across the backend, web app and landing site, with 275+ backend commits</td></tr>
<tr><th>Stack</th><td>AWS Lambda, API Gateway, Cognito, RDS PostgreSQL with RLS, Drizzle, Hono, EventBridge, SQS, S3, SES, Terraform, Next.js, Astro, Cloudflare</td></tr>
</tbody>
</table>

<h2>What problem does Broker Note solve?</h2>
<p>A grain broker negotiates a deal between a grower and a buyer, then has to document it. In practice that meant:</p>
<ul>
<li><strong>Typing every deal several times:</strong> once for the contract note, again for the buyer's invoice, again for the seller's recipient-created tax invoice (RCTI).</li>
<li><strong>Getting the terms right:</strong> commodity, grade, delivery and conveyance terms, GTA contract options and settlement terms, all with legal weight.</li>
<li><strong>Chasing paperwork:</strong> PDFs emailed by hand, with no clear record of which notes were invoiced or completed.</li>
<li><strong>Keeping accounts in sync:</strong> invoices copied into Xero manually, with errors that surface at tax time.</li>
</ul>
<p>The brief: enter the deal once, get correct documents and accounting entries out of it, and keep a trustworthy record.</p>

<h2>What did I build?</h2>
<h3>The broker note wizard</h3>
<p>A five-step wizard covers 14 Australian commodities with multi-grade spreads, delivery and conveyance terms, GTA contract options, settlement terms and custom special terms. Validation is shared between the API and the UI through common Zod schemas, so a note that passes in the browser is a note the server accepts.</p>

<h3>Counterparty directories</h3>
<p>Seller and buyer records store ABN, NGR, farm and silo locations and separate trading and accounts contacts, so a deal can be started from saved details.</p>

<h3>Documents and email</h3>
<p>Branded PDF broker notes and RCTIs are rendered in the background, stored securely and emailed to each party from the broker's own Google Workspace address or the platform sender, using customisable templates. Bounces and complaints are handled automatically.</p>

<h3>Xero invoicing</h3>
<p>Brokers connect Xero over OAuth 2.0. Buyer sales invoices and seller RCTIs are raised from the note, with token refresh running on a schedule so connections do not quietly expire.</p>

<h3>Registry, dashboard and billing</h3>
<p>A notes registry tracks Draft, Invoiced and Completed states and supports duplicating, emailing and invoicing. A dashboard shows notes created, tonnes traded, brokerage earned and remaining quota. Subscriptions run through Stripe Billing with a free tier of two notes, and a separate platform admin panel manages tenants across the whole system.</p>

<h2>How is it architected?</h2>
<p>The backend is serverless on AWS, defined entirely in Terraform, with one account per stage.</p>
<ul>
<li><strong>One function per trust boundary.</strong> The broker-facing API and the platform admin API are separate Lambda functions with separate database roles, so a bug in one cannot leak data across tenants.</li>
<li><strong>Hono on Lambda behind API Gateway,</strong> with a Cognito JWT authorizer for email and Google sign-in. Signature-verified webhook receivers sit on their own unauthenticated route.</li>
<li><strong>PostgreSQL 17 with row-level security</strong> and an RDS Proxy. Tenant isolation is enforced by the database. The Drizzle ORM defines tables, migrations and policies.</li>
<li><strong>Event-driven async work.</strong> Anything slow or unreliable (PDF rendering, email, Xero, billing) runs off the request path: an event is published to EventBridge, a durable SQS queue holds it, and a worker processes it. Every queue has a dead-letter queue and an alarm.</li>
<li><strong>Layered packages:</strong> shared schemas, database, pure domain services with no cloud imports, HTTP middleware, PDF, email and observability modules.</li>
<li><strong>Web application:</strong> a Next.js app built as a static export and served from Cloudflare, calling the API over HTTPS.</li>
<li><strong>Marketing site:</strong> a separate, fully static Astro site on Cloudflare.</li>
</ul>

<h2>What were the hard engineering decisions?</h2>
<h3>How do you isolate brokers' data?</h3>
<p>Brokerage deals are commercially sensitive. Rather than rely on a tenant filter in every query, isolation is enforced by Postgres row-level security under a restricted role, while only the admin function uses a role that bypasses it. Tests run against real policies, not a superuser that hides mistakes.</p>

<h3>Why serverless, and why separate functions?</h3>
<p>Traffic is spiky and tied to the trading day, so paying per request fits better than idle servers. Splitting functions by trust boundary rather than by route keeps the security model simple: two roles, two blast radii.</p>

<h3>How do you integrate an accounting system reliably?</h3>
<p>Xero tokens expire and APIs rate-limit, so calls never run in the request. A scheduled refresher keeps tokens alive every twenty minutes, and invoice creation runs through queues with retries and dead-letter handling. A failure becomes a visible, retryable job instead of a lost invoice.</p>

<h3>How do you produce documents people can trust?</h3>
<p>PDFs are generated from the stored note, not from the form, so what the broker sent is exactly what is on record. Documents are stored privately and shared through presigned links.</p>

<h3>How is it operated?</h3>
<p>Sentry captures errors in every function and worker, CloudWatch alarms watch the dead-letter queues, and CI audits dependencies, type-checks, tests and builds before each deploy to staging or production. A local end-to-end script brings up real Postgres policies and emulated AWS services for development.</p>

<h2>How was Broker Note built for SEO, AEO, GEO and AIO?</h2>
<p>Brokers search for specific, practical things: "grain broker note template", "RCTI calculator", "GTA contract". The marketing site is built around those intents.</p>
<h3>Classic SEO</h3>
<ul>
<li>A fully static Astro site: no framework runtime, self-hosted fonts and a single small bundled script, so pages load fast and are easy to crawl.</li>
<li>Generated <code>robots.txt</code> and <code>sitemap.xml</code>, built from the same single source file as the page content.</li>
<li>Security headers and a content security policy, with CI that fails the build if any page ships an inline script other than structured data.</li>
<li>Two free tools that target real searches: a grain contract template and a per-tonne brokerage and RCTI payout calculator.</li>
</ul>
<h3>AEO: answer engine optimization</h3>
<ul>
<li>A FAQ written from one shared data file feeds both the visible page and the structured data, so the questions answered in the page are the same ones machines read.</li>
<li>Pricing, plan limits and supported commodities stated as plain facts, with an example deal that shows exactly how brokerage and payout are calculated.</li>
</ul>
<h3>GEO and AIO: generative and AI-overview optimization</h3>
<ul>
<li>A JSON-LD graph describes the product, organization, offers and FAQ with consistent naming.</li>
<li>A 90-second demo video with chapter markers and a full transcript, so assistants can quote the product walkthrough without watching it.</li>
<li>Localised specifics (Australian terms such as ABN, NGR, GTA and RCTI, AUD pricing, Sydney data hosting) that tie the product to the market it serves.</li>
</ul>

<h2>Results</h2>
<ul>
<li>A working multi-tenant platform that turns one deal entry into a broker note, emailed PDFs, a buyer invoice and a seller RCTI.</li>
<li>Database-enforced tenant isolation and an event-driven backend with dead-letter queues and alarms on every path.</li>
<li>A static, fast and structured marketing site with free tools aimed at the exact searches brokers make.</li>
<li>Staging and production environments defined as code and deployed through CI, delivered in roughly three months.</li>
</ul>
<p>Figures on the Broker Note site, such as "a note in 90 seconds", are the product's own claims, and the example deal numbers and document numbers are illustrative. I do not restate them here as audited results.</p>

<h2>Frequently asked questions</h2>
<h3>What does Broker Note do?</h3>
<p>It lets an Australian grain broker enter a deal once, then generates a GTA-style broker note, emails PDFs to the buyer and seller, and raises the buyer invoice and seller RCTI in Xero.</p>
<h3>How much does it cost?</h3>
<p>There is a free plan with two broker notes. Paid plans have unlimited notes, billed as AUD $4,999 a year or $499 a month at launch pricing, which the site says rises from 1 January 2027.</p>
<h3>What tech stack is it built on?</h3>
<p>AWS Lambda with Hono and PostgreSQL row-level security through Drizzle, EventBridge and SQS for background work, Cognito for sign-in, Stripe for billing, Terraform for infrastructure, and Next.js and Astro on Cloudflare for the web app and marketing site.</p>
<h3>Can I hire the person who built it?</h3>
<p>Yes. I build serverless SaaS platforms, accounting and invoicing integrations, and document workflows. <a href="/book">Book a call</a> to talk through your project.</p>
`.trim();

async function main() {
  const data = {
    title: "Broker Note: A Multi-Tenant Contract and Invoicing Platform for Australian Grain Brokers",
    slug: SLUG,
    excerpt:
      "How I built Broker Note, a serverless multi-tenant SaaS that turns one grain deal into a GTA-style broker note, emailed PDFs, a Xero invoice and a seller RCTI for Australian brokers.",
    industry: "SaaS / Agriculture",
    tags: ["SaaS", "AgTech", "Serverless", "AWS", "Xero", "Multi-tenant", "PostgreSQL", "Terraform", "Next.js", "SEO"],
    client: "Broker Note (grainbrokernote.com.au)",
    role: "Lead Full-Stack & Cloud Engineer",
    outcome: "Serverless multi-tenant platform that turns one deal into notes, PDFs, invoices and RCTIs",
    year: "2026",
    contentHtml,
    coverImageUrl: "/case-study-brokernote-cover.png",
    thumbnailUrl: "/case-study-brokernote-thumbnail.png",
    status: "published" as const,
    publishedAt: new Date("2026-11-26T00:00:00.000Z"),
    seoTitle: "Broker Note Case Study: Serverless SaaS for Grain Brokers",
    seoDescription:
      "Case study: Broker Note, a serverless multi-tenant SaaS for Australian grain brokers with GTA broker notes, RCTIs, Xero invoicing and Postgres RLS.",
    ogImage: "https://nafizanam.com/case-study-brokernote-cover.png",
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
