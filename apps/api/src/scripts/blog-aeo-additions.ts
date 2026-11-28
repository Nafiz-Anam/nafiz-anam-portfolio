/**
 * Adds an answer-first "Short answer" lead to every blog post and a FAQ block to the
 * posts that lack one. Idempotent: skips posts that already contain the marker/section.
 * Run from apps/api:  pnpm exec tsx --env-file=../../.env src/scripts/blog-aeo-additions.ts
 */
import { prisma } from "@portfolio/db";

type Faq = { q: string; a: string };

const SHORT: Record<string, string> = {
  "woocommerce-checkout-problems":
    "WooCommerce checkout problems usually come from payment gateway configuration, plugin conflicts, JavaScript errors, shipping settings, or caching and session issues. Find the exact step where checkout fails first, reproduce it in staging, check the logs, and test the full purchase journey before and after any fix.",
  "hidden-technical-costs-growing-woocommerce-store":
    "A growing WooCommerce store collects hidden technical costs: slower real-world performance, plugin debt, unreliable tracking, hosting spend that doesn't fix the cause, a heavier database, harder customization, security risk and fragile integrations. Review performance, architecture, tracking, security and scalability before they start limiting growth.",
  "whats-actually-worth-automating-with-ai":
    "Automate a task when it is repetitive, happens often enough to repay the build cost, and a mistake is cheap to catch and fix. Document processing, first-pass triage, reporting and repetitive support questions usually qualify. High-stakes, low-volume or inconsistent processes usually don't.",
  "do-you-need-a-full-time-cto":
    "Most companies asking this don't need a full-time CTO yet. They need consistent senior technical judgment, which fractional leadership, a technical advisor or an interim lead can provide. A full-time CTO makes sense once the team reaches around ten or more engineers, technical decisions happen daily, or you need a permanent, visible technical leader.",
  "rebuild-vs-refactor-how-to-actually-decide":
    "Don't rebuild until you can name what is actually broken. Most \"rebuild\" problems are really process, scope or knowledge problems that a targeted refactor fixes. Rebuild only when the core assumptions no longer fit the business, the technology is unsupported, or an honest cost comparison shows patching costs more.",
  "what-seven-years-of-production-incidents-taught-me":
    "Seven years of production incidents come down to six lessons: alerts need owners, rollback speed matters more than deploy speed, most database problems are query problems, small failures shouldn't cascade, postmortems must change behavior, and the deploys that feel routine are the riskiest.",
  "contractor-vs-agency-vs-full-time-engineer":
    "Hire a contractor for a scoped, well-defined build, an agency when you need a full team fast and have no in-house technical leadership, and a full-time engineer once product direction is stable and ongoing work builds institutional knowledge. The costly mistake is choosing the wrong category for your stage.",
  "how-i-structure-discovery-calls-with-new-clients":
    "A good discovery call asks four things: what is broken today in specific terms, who touches the workflow and how often, what doing nothing costs over the next six months, and what \"done\" means to the person paying. If those answers aren't clear, scoping waits for a second call.",
  "saas-architecture-decisions-that-matter-early":
    "Four early SaaS decisions are expensive to reverse: the multi-tenancy model, primary key strategy, auth and session architecture, and billing assumptions in the data model. Framework, hosting, ORM and UI library choices are reversible, so spend early architecture time on the four that touch customer data.",
  "the-real-cost-of-technical-debt-with-numbers":
    "Measure technical debt by comparing time-to-ship for comparable features over time, then track bug rate per release, onboarding time, unplanned work and review friction. Pay debt down when the code is touched often and the team already loses time to it; leave stable, rarely changed code alone.",
  "why-custom-software-projects-fail-before-they-start":
    "Custom software projects usually fail in discovery, not development. Four things in place before the first sprint predict success: a written problem statement everyone agrees on, a single owner for scope decisions, a checkable definition of done, and a plan pressure-tested against real constraints.",
};

const FAQ: Record<string, Faq[]> = {
  "hidden-technical-costs-growing-woocommerce-store": [
    {
      q: "What are the hidden technical costs of a growing WooCommerce store?",
      a: "Slower real-world performance, plugin debt, unreliable tracking, hosting spend that doesn't fix an inefficient application, a heavier database, costlier customization, security risk, checkout failures and fragile third-party integrations.",
    },
    {
      q: "Will a bigger server fix a slow WooCommerce store?",
      a: "Not necessarily. More resources can hide problems temporarily, but if the cause is inefficient queries, heavy plugins or slow third-party requests, the store stays slow. Find the bottleneck before upgrading hosting.",
    },
    {
      q: "Why do my analytics and my WooCommerce orders show different numbers?",
      a: "Browser-based tracking is affected by ad blockers, privacy changes, consent settings and network failures, so analytics can report fewer purchases than the store recorded. Combining browser events with server-side tracking improves measurement quality.",
    },
    {
      q: "When should a WooCommerce store invest in engineering?",
      a: "When traffic, ad spend, orders or integrations are growing and you can't trust page speed, checkout reliability, conversion data or plugin health. A technical health check across performance, architecture, tracking, security and scalability shows what to fix first.",
    },
  ],
  "whats-actually-worth-automating-with-ai": [
    {
      q: "What tasks are worth automating with AI?",
      a: "Repetitive, rule-based tasks with enough volume to repay the build cost, where an occasional mistake is recoverable: document processing and data extraction, first-pass classification and triage, report generation and summarization, and repetitive, well-scoped customer questions.",
    },
    {
      q: "What should you not automate with AI?",
      a: "High-stakes decisions that are hard to reverse without a human in the loop, very low-volume tasks, work that depends on judgment and context, and anything built on an inconsistent or undocumented process. Fix the process first.",
    },
    {
      q: "How do I know whether an automation will pay for itself?",
      a: "Check volume and the cost of errors. A task done twice a week rarely repays the build and maintenance cost, while one done two hundred times a week almost always does. Also check whether a simpler fix would solve most of the problem.",
    },
    {
      q: "Should a human stay involved in AI automation?",
      a: "For anything touching money, legal exposure or customer relationships, yes: a person should review the output. Low-risk work, such as an internal summary, can run with lighter review.",
    },
  ],
  "do-you-need-a-full-time-cto": [
    {
      q: "Do I need a full-time CTO?",
      a: "Usually not yet. Most companies asking this have a gap in senior technical judgment, not enough ongoing decision-making to justify a full-time executive. Fractional leadership, an advisor or an interim lead often covers it.",
    },
    {
      q: "When does a company need a full-time CTO?",
      a: "When the engineering team has outgrown what a part-time leader can oversee (around ten or more engineers), technical decisions happen daily across product lines, or the company needs a permanent, visible technical leader for hiring, culture and credibility.",
    },
    {
      q: "What are the alternatives to hiring a full-time CTO?",
      a: "Fractional or part-time technical leadership, a technical advisor for specific high-stakes decisions, or an interim technical lead during a transition between CTOs.",
    },
    {
      q: "What does hiring a CTO too early cost?",
      a: "It is expensive financially and organizationally, and hard to undo quickly: a senior salary, equity and a permanent leadership seat for a role the company may not yet be able to use fully. Having no senior technical judgment at all is costly too, just more slowly.",
    },
  ],
  "rebuild-vs-refactor-how-to-actually-decide": [
    {
      q: "Should I rebuild or refactor my software?",
      a: "Diagnose first. If most of the pain traces to a few modules, or the cause is process or lost knowledge, refactor. Rebuild only when the core assumptions no longer match the business, the technology is unsupported, or patching genuinely costs more.",
    },
    {
      q: "When is a full rebuild the right call?",
      a: "When the original assumptions no longer fit (for example, a single-tenant system that must become multi-tenant), when the technology is unsupported, or when an honest comparison shows ongoing patching costs more than rebuilding.",
    },
    {
      q: "What are the alternatives to a full rebuild?",
      a: "A targeted refactor of the worst modules, an architecture review before any code is touched, or a phased modernization that replaces the system piece by piece behind a stable interface.",
    },
    {
      q: "What does a wrong rebuild decision cost?",
      a: "The expensive mistake is making the call without diagnosing the problem first. A rebuild also carries opportunity cost: every month spent rebuilding is a month not spent on features and growth.",
    },
  ],
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function faqHtml(items: Faq[]) {
  return (
    "<h2>Frequently Asked Questions</h2>\n" +
    items.map((f) => `<h3>${esc(f.q)}</h3>\n<p>${esc(f.a)}</p>`).join("\n")
  );
}

async function main() {
  for (const [slug, short] of Object.entries(SHORT)) {
    const post = await prisma.blogPost.findUnique({ where: { slug }, select: { id: true, contentHtml: true } });
    if (!post) {
      console.log("missing", slug);
      continue;
    }
    let html = post.contentHtml;
    const changes: string[] = [];

    if (!/Short answer:/i.test(html)) {
      html = `<p><strong>Short answer:</strong> ${esc(short)}</p>\n` + html;
      changes.push("short-answer");
    }
    const faq = FAQ[slug];
    if (faq && !/frequently asked|<h2[^>]*>\s*FAQ/i.test(html)) {
      // Insert before the trailing "Need help?" CTA heading when present, else append.
      const cta = html.search(/<h2[^>]*>\s*Need help/i);
      html = cta > -1 ? html.slice(0, cta) + faqHtml(faq) + "\n" + html.slice(cta) : html + "\n" + faqHtml(faq);
      changes.push("faq");
    }
    if (changes.length === 0) {
      console.log("unchanged", slug);
      continue;
    }
    await prisma.blogPost.update({ where: { id: post.id }, data: { contentHtml: html } });
    console.log("updated", slug, changes.join("+"));
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
