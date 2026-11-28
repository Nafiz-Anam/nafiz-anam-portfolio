/**
 * Upserts the ISP Nova case study into the Project table.
 * Run from apps/api:  pnpm exec tsx --env-file=../../.env src/scripts/seed-ispnova-case-study.ts
 * Idempotent: re-running updates the same slug.
 */
import { prisma } from "@portfolio/db";

const SLUG = "ispnova-isp-management-billing-saas-bangladesh";

const contentHtml = `
<h2>Short answer: what is ISP Nova?</h2>
<p><strong>ISP Nova</strong> (<a href="https://ispnova.cloud" target="_blank" rel="noopener">ispnova.cloud</a>) is a multi-tenant SaaS I designed and built to run an internet service provider in Bangladesh. One platform handles subscriber management, automated billing, MikroTik and OLT network control, reseller hierarchies, support ticketing and BTRC compliance. ISPs sign up on flat BDT plans starting at ৳799/month with a 14-day free trial.</p>
<p>This case study covers the problem, the architecture, the hard engineering decisions, and how the product was set up to be found by search engines, answer engines and AI assistants.</p>

<h2>Project snapshot</h2>
<table>
<tbody>
<tr><th>Product</th><td>ISP Nova, ISP management and billing software for Bangladesh</td></tr>
<tr><th>Live site</th><td><a href="https://ispnova.cloud" target="_blank" rel="noopener">ispnova.cloud</a></td></tr>
<tr><th>My role</th><td>Lead Full-Stack Engineer & Solutions Architect</td></tr>
<tr><th>Model</th><td>Multi-tenant SaaS with four portals: platform admin, ISP admin, reseller and customer</td></tr>
<tr><th>Build window</th><td>First commit April 2026, actively shipping through November 2026</td></tr>
<tr><th>Scale of the codebase</th><td>120+ data models, 70+ backend services, 130,000+ lines of TypeScript across server, web and two mobile apps</td></tr>
<tr><th>Stack</th><td>Node.js, Express, Prisma, PostgreSQL, Redis, BullMQ, Socket.IO, Next.js, Expo, Docker, Prometheus, Grafana and Loki</td></tr>
</tbody>
</table>

<h2>What problem does ISP Nova solve?</h2>
<p>A typical Bangladeshi ISP starts as one operator with a MikroTik router and a spreadsheet. By a few hundred subscribers, the spreadsheet is the bottleneck:</p>
<ul>
<li><strong>Billing leaks revenue.</strong> Due dates are tracked by hand, reminders go out late, and expired customers stay connected or get cut off by mistake.</li>
<li><strong>Network and billing are separate worlds.</strong> Suspending a non-paying subscriber means logging into the router by hand.</li>
<li><strong>Reseller chains are opaque.</strong> Many ISPs sell through area agents and sub-agents, and tracking balances and commissions across that tree is error-prone.</li>
<li><strong>Compliance is manual.</strong> BTRC reporting and subscriber records are rebuilt from scratch each time.</li>
<li><strong>Foreign tools do not fit.</strong> Few support bKash, Nagad, local SMS, OLT/GPON gear and BDT pricing in one place.</li>
</ul>
<p>The brief: one system where a payment, a connection state and a customer record never drift apart, usable by a five-person ISP or a multi-zone operator.</p>

<h2>What did I build?</h2>
<h3>Four portals on one platform</h3>
<ul>
<li><strong>Platform admin:</strong> onboard and manage ISPs, define subscription plans and quotas, view invoices, announcements, audit logs, system health and support-session impersonation.</li>
<li><strong>ISP admin:</strong> dashboard, customers, connection requests, zones, packages, invoices, expenses, tickets, network devices and reports, with role-based permissions for owners, managers and staff.</li>
<li><strong>Reseller portal:</strong> master, area and sub-reseller hierarchy with balances, commission rates and payout requests.</li>
<li><strong>Customer portal and app:</strong> view and pay invoices, raise tickets, check connection status.</li>
</ul>

<h3>Billing automation</h3>
<p>A scheduler detects due dates, generates invoices, sends SMS, WhatsApp and email notices, collects payment through bKash and Nagad, and renews or suspends service automatically. Partial payments, overdue states, expenses and a double-entry ledger are supported on higher plans.</p>

<h3>Network control</h3>
<p>Native integration with MikroTik (PPPoE and hotspot), RADIUS, SNMP and LDAP, plus OLT/GPON management for Huawei and ZTE gear. Router health, live bandwidth and topology are monitored, and a captive-portal flow redirects expired customers to a pay-now page.</p>

<h3>Business operations beyond billing</h3>
<p>Hotspot voucher sales, inventory and purchase orders, HRM with attendance, leave and payroll, KYC records, and revenue analytics covering MRR, churn and ARPU.</p>

<h3>Mobile apps</h3>
<p>An Expo customer app that can be white-labeled per ISP tenant (each tenant gets its own branding config), and a separate Expo staff app for field teams, with push notifications.</p>

<h2>How is it architected?</h2>
<ul>
<li><strong>Express and TypeScript API</strong> with Zod validation on every input, layered as routes, controllers and services. Business rules live in services so the same logic serves the web app, mobile apps and background jobs.</li>
<li><strong>PostgreSQL with Prisma</strong> and a migration history, modelling organizations, subscriptions, customers, invoices, ledgers, resellers, devices and compliance records.</li>
<li><strong>BullMQ on Redis</strong> for scheduled billing, notifications, bulk messaging and device polling, so slow router or SMS calls never block a request. A queue dashboard gives operators visibility.</li>
<li><strong>Socket.IO</strong> for live device status and bandwidth.</li>
<li><strong>Next.js front end</strong> for the four portals, and a separate Next.js marketing site with English and Bangla message catalogs.</li>
<li><strong>Observability:</strong> Prometheus, Grafana, Loki and Alertmanager run beside the app, so an ISP outage is something I see before the customer calls.</li>
<li><strong>A shared Bangladesh locations API</strong> for divisions, districts and upazilas used in addresses and zones.</li>
</ul>

<h2>What were the hard engineering decisions?</h2>
<h3>How do you keep billing and the network in sync?</h3>
<p>The invoice state is the source of truth. A payment webhook marks the invoice paid, which enqueues a job that re-enables the subscriber on the router. If the router is unreachable, the job retries with backoff and the mismatch is surfaced in the dashboard instead of silently lost. Suspension runs the same path in reverse.</p>

<h3>How is tenant data isolated?</h3>
<p>Every domain record carries an organization id, and every query is scoped through a shared resolver rather than hand-written filters in each controller. Platform-admin impersonation is a first-class, time-boxed, audit-logged session, never a shared password.</p>

<h3>How is SaaS billing handled?</h3>
<p>ISP Nova's own subscription billing runs through AgiloPay, a payment engine I built separately, which abstracts bKash, Nagad, Rocket, SSLCommerz, EPS and Paddle behind one API. I deleted the legacy per-gateway adapters during the cutover, so there is a single payment path to secure and test.</p>

<h3>How are secrets and abuse handled?</h3>
<p>Sensitive fields such as device credentials are encrypted at rest. Auth has progressive rate limiting, password policy enforcement, optional OTP and phone login, IP allowlisting for platform routes, and security event logging. Admin actions land in a tamper-evident audit log for compliance.</p>

<h2>How was ISP Nova built for SEO, AEO, GEO and AIO?</h2>
<p>ISP software is bought after research: owners search for comparisons, pricing and "does it work with MikroTik and bKash". The marketing site is built to win those moments.</p>
<h3>Classic SEO</h3>
<ul>
<li>A standalone Next.js marketing site, separate from the app, so it can be statically rendered, fast and crawlable.</li>
<li>English and Bangla message catalogs, so the site can rank for queries in both languages.</li>
<li>Clear page titles such as "ISP Management Software Bangladesh", with pricing, features and integrations in indexable text rather than screenshots.</li>
</ul>
<h3>AEO: answer engine optimization</h3>
<ul>
<li>Pricing, plan limits (customers, routers, staff) and integrations are stated as plain facts, so answer engines can quote them directly.</li>
<li>Question-led headings matching real searches, such as "Does it support MikroTik?" and "Is it BTRC compliant?".</li>
<li>An in-app Help Center and knowledge base of task-oriented articles that doubles as source material for assistants.</li>
</ul>
<h3>GEO and AIO: generative and AI-overview optimization</h3>
<ul>
<li>Consistent entity naming (ISP Nova, ISPnova, ispnova.cloud, built by Agilo) across copy, metadata and profiles, so models resolve one product.</li>
<li>Specific, citable facts: named hardware (MikroTik, Huawei and ZTE OLT), named payment methods, BDT prices and quotas.</li>
<li>Clear separation between the product and its parent company, which avoids entity confusion in AI answers.</li>
</ul>

<h2>Results</h2>
<ul>
<li>A working multi-tenant platform covering the full ISP lifecycle, from connection request to billing, network control, reseller payouts and support.</li>
<li>Four web portals plus two mobile apps, built and shipped by one engineer in about seven months.</li>
<li>A single, hardened payment path through AgiloPay, replacing six separate gateway adapters.</li>
<li>Monitoring, queues and audit trails in place, so the system can be operated, not just demoed.</li>
</ul>
<p>Adoption and savings figures on the ISP Nova site (ISPs onboarded, hours saved, compliance claims) are the product's own marketing claims, and dashboard numbers on the site are illustrative sample data. I do not restate them here as audited results.</p>

<h2>Frequently asked questions</h2>
<h3>What does ISP Nova cost?</h3>
<p>Starter is ৳799/month (up to 300 customers, 2 routers, 3 staff), Business is ৳1,699/month (up to 2,000 customers, 10 routers, 10 staff), and Enterprise is ৳3,499/month (unlimited, plus OLT/GPON, ledger, API keys and white-label branding). All plans include a 14-day free trial.</p>
<h3>Does it work with MikroTik and local payments?</h3>
<p>Yes. It integrates with MikroTik, RADIUS and SNMP for network control, and supports bKash and Nagad for subscriber payments.</p>
<h3>What tech stack is ISP Nova built on?</h3>
<p>Node.js, Express and TypeScript with Prisma and PostgreSQL, Redis and BullMQ for background jobs, Next.js for the portals, Expo for mobile, and Docker with Prometheus and Grafana for operations.</p>
<h3>Can I hire the person who built it?</h3>
<p>Yes. I build SaaS products, billing and payment systems, and network-connected platforms. <a href="/book">Book a call</a> to talk through your product.</p>
`.trim();

async function main() {
  const data = {
    title: "ISP Nova: Billing and Network Management SaaS for Bangladeshi ISPs",
    slug: SLUG,
    excerpt:
      "How I designed and built ISP Nova, a multi-tenant SaaS that unifies subscriber billing, MikroTik and OLT control, reseller hierarchies and BTRC compliance for internet service providers in Bangladesh.",
    industry: "SaaS / Telecom",
    tags: ["SaaS", "ISP", "Billing", "MikroTik", "Multi-tenant", "Node.js", "PostgreSQL", "BullMQ", "SEO", "AEO"],
    client: "ISP Nova (own product)",
    role: "Lead Full-Stack Engineer & Solutions Architect",
    outcome: "Multi-tenant ISP platform with automated billing, network control and four portals",
    year: "2026",
    contentHtml,
    coverImageUrl: "/case-study-ispnova-cover.png",
    status: "published" as const,
    publishedAt: new Date("2026-11-25T00:00:00.000Z"), // 4th on the homepage (ordered by publishedAt desc)
    seoTitle: "ISP Nova Case Study: ISP Billing SaaS for Bangladesh",
    seoDescription:
      "Case study: ISP Nova, a multi-tenant ISP management SaaS for Bangladesh with automated billing, MikroTik and OLT control, and reseller payouts.",
    ogImage: "https://nafizanam.com/case-study-ispnova-cover.png",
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
