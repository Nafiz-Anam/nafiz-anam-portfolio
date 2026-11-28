/**
 * Upserts the Ponnokhata case study into the Project table.
 * Run from apps/api:  pnpm exec tsx --env-file=../../.env src/scripts/seed-ponnokhata-case-study.ts
 * Idempotent: re-running updates the same slug.
 *
 * Homepage order is publishedAt desc. This date places it 6th, directly after Servero
 * (2026-11-24) and before "ai-business-intelligence-dashboard" (older work).
 */
import { prisma } from "@portfolio/db";

const SLUG = "ponnokhata-pos-business-management-saas-bangladesh";

const contentHtml = `
<h2>Short answer: what is Ponnokhata?</h2>
<p><strong>Ponnokhata</strong> (<a href="https://ponnokhata.com" target="_blank" rel="noopener">ponnokhata.com</a>) is a cloud point-of-sale and business management SaaS that I designed and built for shops in Bangladesh. One platform covers the till, inventory, purchasing, customers and loyalty, HR and payroll, accounting, courier booking, a unified WhatsApp, Messenger and Instagram inbox, and multi-branch control, in English and Bangla. Plans start at ৳499/month with a 14-day free trial and no credit card.</p>
<p>This case study covers the problem, the architecture, the hard engineering decisions, and how the product was set up to be found by search engines, answer engines and AI assistants.</p>

<h2>Project snapshot</h2>
<table>
<tbody>
<tr><th>Product</th><td>Ponnokhata, POS and business management for Bangladesh</td></tr>
<tr><th>Live site</th><td><a href="https://ponnokhata.com" target="_blank" rel="noopener">ponnokhata.com</a></td></tr>
<tr><th>My role</th><td>Lead Full-Stack Engineer & Solutions Architect</td></tr>
<tr><th>Model</th><td>Multi-tenant, multi-branch SaaS with a web back office, a till, a customer display, a self-checkout kiosk and a mobile app</td></tr>
<tr><th>Build window</th><td>First commit February 2026, shipping continuously through November 2026</td></tr>
<tr><th>Scale of the codebase</th><td>150 data models, 160+ front-end pages, 60+ backend services, 190,000+ lines of TypeScript</td></tr>
<tr><th>Stack</th><td>Node.js, Express, Prisma, PostgreSQL, Redis, BullMQ, Socket.IO, Next.js 16, React 19, Expo, Docker</td></tr>
</tbody>
</table>

<h2>What problem does Ponnokhata solve?</h2>
<p>A typical Bangladeshi retailer runs on a notebook, a basic billing app and a Facebook page. As the shop grows, the gaps show:</p>
<ul>
<li><strong>Stock does not match the shelf.</strong> Sales, purchases and returns live in different places, so nobody trusts the numbers.</li>
<li><strong>Customer orders arrive in chat.</strong> WhatsApp, Messenger and Instagram messages are handled by hand and copied into the till.</li>
<li><strong>Delivery is manual.</strong> Couriers are booked one parcel at a time in separate portals.</li>
<li><strong>Imported tools do not fit.</strong> Few handle bKash and Nagad, Bangla receipts, local tax invoices (Mushak) and taka pricing together.</li>
<li><strong>Growth means more branches,</strong> and most small-shop software has no sane way to run several.</li>
</ul>
<p>The brief: a POS that a cashier can learn in minutes, that keeps stock, money and customers consistent across every channel, and that scales from one counter to a chain.</p>

<h2>What did I build?</h2>
<h3>The till and the shop floor</h3>
<ul>
<li><strong>Point of sale</strong> with barcode scanning, split and mixed payments, coupons, gift cards, loyalty points and receipts in English or Bangla.</li>
<li><strong>Customer-facing display</strong> and a <strong>self-checkout kiosk</strong> mode, driven in real time over Socket.IO.</li>
<li><strong>Cash register management</strong> with opening and closing reports and card payment and payout reports.</li>
</ul>

<h3>Back office</h3>
<ul>
<li><strong>Inventory and catalog</strong> with brands, categories, custom fields and stock tracking per branch.</li>
<li><strong>Purchasing and suppliers,</strong> purchase orders and due tracking.</li>
<li><strong>Customers and loyalty,</strong> including due reports, activity reports and reseller and wholesale pricing on higher plans.</li>
<li><strong>HR and payroll:</strong> employees, departments, attendance, leave, payroll and performance reports.</li>
<li><strong>Accounting:</strong> expenses, bank accounts, a ledger and summary reports with Excel and PDF export.</li>
</ul>

<h3>Selling beyond the counter</h3>
<ul>
<li><strong>Unified inbox</strong> for WhatsApp, Facebook Messenger and Instagram DMs, with canned responses.</li>
<li><strong>Courier booking</strong> with Pathao and Steadfast, plus shipping zones and parcel tracking.</li>
<li><strong>Payments:</strong> bKash and Nagad, with online payment collection.</li>
<li><strong>Meta catalog sync</strong> to publish products to Facebook and Instagram shops.</li>
<li><strong>Public API and API keys</strong> for integrations, gated by plan and enforced on every request.</li>
</ul>

<h3>Beyond Bangladesh</h3>
<p>The platform has implementation plans and shipped phases for the UAE (VAT, Stripe) and the USA (sales tax, card receipts, payouts, accessibility and privacy controls, QuickBooks, Shippo shipping). Region-specific rules are isolated so that Bangladesh behaviour is not disturbed.</p>

<h3>Platform and subscription layer</h3>
<p>A platform-owner console manages tenants, plans and feature flags, announcements, a support inbox, audit logs and banned IPs. Tenants subscribe to Starter, Pro or Business plans, and branch billing adds extra branches on a per-branch basis.</p>

<h2>How is it architected?</h2>
<ul>
<li><strong>Express and TypeScript API</strong> with Joi validation on every request body, strict layering of routes, controllers and services, and a consistent error type. Business logic lives in services, so web, mobile and jobs share one implementation.</li>
<li><strong>PostgreSQL with Prisma</strong> for 150 models and a long migration history covering catalog, sales, stock movements, HR, ledger, inbox and billing.</li>
<li><strong>Redis and BullMQ</strong> for billing notifications and other background work, so slow third-party calls never block the till.</li>
<li><strong>Socket.IO</strong> for the live customer display, kiosk state and inbox updates.</li>
<li><strong>Next.js 16 back office</strong> and a separate Next.js marketing website with Tailwind, Framer Motion and next-intl for English and Bangla.</li>
<li><strong>Expo mobile app</strong> for owners and staff on the move.</li>
<li><strong>Docker Compose deployment</strong> with CI/CD, secret-rotation and backup runbooks.</li>
</ul>

<h2>What were the hard engineering decisions?</h2>
<h3>How do you gate features by plan without breaking the till?</h3>
<p>Plans are defined as a catalog of feature flags and limits, checked on the server for every protected route and mirrored in the interface. The till hides tiles for payment methods a plan does not include and skips the matching API calls, so a Starter shop never sees a broken loyalty button. Public API keys re-check the plan on every request, so downgrading a plan switches off integrations immediately. Legal features such as Mushak and VAT invoices stay on every plan.</p>

<h3>How does one product serve several countries?</h3>
<p>Tax, receipt and payment rules differ by country. Rather than scatter conditionals through sales code, region logic sits behind services and settings, with separate phases for the UAE and the USA. New markets add rules, not branches of the till.</p>

<h3>How do you handle many channels without duplicate orders or oversold stock?</h3>
<p>Every channel, whether till, kiosk, chat or catalog, ends in the same sales and stock services, so inventory is decremented in one place. The unified inbox links conversations to customers and orders instead of keeping a parallel record.</p>

<h3>How is a retail system kept trustworthy?</h3>
<p>Role and permission plans restrict who can discount, refund or close a register. Two-factor authentication, audit logs, secret-rotation procedures and encrypted data at rest protect the money path, and a payment cutover to AgiloPay, my own payment engine, replaced separate gateway adapters with one tested route.</p>

<h2>How was Ponnokhata built for SEO, AEO, GEO and AIO?</h2>
<p>Shop owners search in Bangla and English, often on a phone, usually with a question: "best POS for a grocery shop in Bangladesh", "does it support bKash". The marketing site is built to answer exactly that.</p>
<h3>Classic SEO</h3>
<ul>
<li>A standalone Next.js marketing site with a clear single-page structure: product walkthrough, pricing and plans, then a custom-quote form.</li>
<li>English and Bangla message catalogs through next-intl, so content can rank in both languages.</li>
<li>Pricing, plan limits and module lists live in indexable text and in JSON-LD structured data, kept in sync with the real plan catalog.</li>
<li>Web analytics planned and documented as part of the build, not added afterwards.</li>
</ul>
<h3>AEO: answer engine optimization</h3>
<ul>
<li>Feature and pricing facts written as direct, quotable statements: which plan includes loyalty, how many branches each plan allows, what the trial includes.</li>
<li>Question-style sections matching real shop-owner searches.</li>
</ul>
<h3>GEO and AIO: generative and AI-overview optimization</h3>
<ul>
<li>An <code>llms.txt</code> file carries current prices and plan details, updated whenever the catalog changes.</li>
<li>Consistent entity naming for Ponnokhata and ponnokhata.com across schema, copy and docs.</li>
<li>Concrete, checkable specifics (named couriers, payment methods and plan limits) rather than generic claims.</li>
</ul>

<h2>Results</h2>
<ul>
<li>A working POS and business suite with 13 feature modules, a till, a kiosk, a customer display and a mobile app, built by one engineer in about nine months.</li>
<li>Three subscription tiers with enforced feature gating, branch-based billing and a custom-quote path for larger chains.</li>
<li>Multichannel selling from a single inventory: till, chat inbox, courier booking and social catalog.</li>
<li>Multi-region groundwork for the UAE and the USA without destabilizing the Bangladesh product.</li>
</ul>
<p>Figures on the Ponnokhata site, such as checkout speed, stock accuracy, time saved on reports and customer counts, are the product's own claims. The live counters on the site appear unpopulated and its dashboard numbers are illustrative. I do not restate them here as audited results.</p>

<h2>Frequently asked questions</h2>
<h3>What does Ponnokhata cost?</h3>
<p>Starter is ৳499/month for one shop, Pro is ৳999/month and includes 3 branches with loyalty, HR, payroll, courier booking and WhatsApp, and Business is ৳2,499/month and includes 5 branches with resellers, accounting, Meta catalog sync and API access. All plans start with a 14-day free trial, and yearly billing gives two months free.</p>
<h3>Does it support bKash, Nagad and couriers?</h3>
<p>Yes. It supports bKash and Nagad payments and books Pathao and Steadfast couriers from the platform.</p>
<h3>Is it available in Bangla?</h3>
<p>Yes. Screens, receipts and reports work in English and Bangla.</p>
<h3>What tech stack is Ponnokhata built on?</h3>
<p>Node.js, Express and TypeScript with Prisma and PostgreSQL, Redis and BullMQ for background jobs, Socket.IO for live displays, Next.js 16 for the back office and website, Expo for mobile, and Docker for deployment.</p>
<h3>Can I hire the person who built it?</h3>
<p>Yes. I build SaaS products, POS and retail systems, and billing and payment integrations. <a href="/book">Book a call</a> to talk through your product.</p>
`.trim();

async function main() {
  const data = {
    title: "Ponnokhata: A Cloud POS and Business Management SaaS for Bangladesh",
    slug: SLUG,
    excerpt:
      "How I designed and built Ponnokhata, a multi-branch cloud POS SaaS that unifies the till, inventory, loyalty, HR, accounting, courier booking and a WhatsApp, Messenger and Instagram inbox for Bangladeshi shops.",
    industry: "SaaS / Retail",
    tags: ["SaaS", "POS", "Retail", "Inventory", "Multi-tenant", "Node.js", "PostgreSQL", "Next.js", "SEO", "AEO"],
    client: "Ponnokhata (own product)",
    role: "Lead Full-Stack Engineer & Solutions Architect",
    outcome: "Multi-branch POS SaaS with a till, kiosk, mobile app, unified inbox and plan-gated billing",
    year: "2026",
    contentHtml,
    coverImageUrl: "/case-study-ponnokhata-cover.png",
    status: "published" as const,
    publishedAt: new Date("2026-11-23T00:00:00.000Z"),
    seoTitle: "Ponnokhata Case Study: Cloud POS SaaS for Bangladesh",
    seoDescription:
      "Case study: Ponnokhata, a multi-branch cloud POS and business management SaaS for Bangladesh covering till, inventory, HR, accounting and courier booking.",
    ogImage: "https://nafizanam.com/case-study-ponnokhata-cover.png",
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
