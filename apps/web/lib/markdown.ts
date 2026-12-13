import TurndownService from "turndown";
import type { BlogPost, Project } from "@portfolio/types";
import { sanitizeContent } from "./sanitize";
import type { ServicePageData } from "./service-pages";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafizanam.com";

const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
td.remove(["script", "style", "iframe"]);

/** Sanitized (same allow-list as the HTML pages) CMS HTML -> markdown. */
export function htmlToMarkdown(html: string): string {
  return td.turndown(sanitizeContent(html)).trim();
}

function absolutize(url: string | null | undefined): string | null {
  if (!url) return null;
  return url.startsWith("/") ? `${SITE_URL}${url}` : url;
}

function frontmatter(fields: Record<string, string | string[] | null | undefined>): string {
  const lines = Object.entries(fields)
    .filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  return `---\n${lines.join("\n")}\n---\n\n`;
}

const iso = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString() : null);

export function blogPostToMarkdown(post: BlogPost): string {
  const url = `${SITE_URL}/insights/${post.slug}`;
  return (
    frontmatter({
      title: post.title,
      url,
      author: post.authorName,
      published: iso(post.publishedAt),
      updated: iso(post.updatedAt),
      category: post.category,
      tags: post.tags,
    }) +
    `# ${post.title}\n\n` +
    (post.excerpt ? `> ${post.excerpt}\n\n` : "") +
    htmlToMarkdown(post.contentHtml) +
    `\n\n---\nSource: ${url}\n`
  );
}

export function projectToMarkdown(p: Project): string {
  const url = `${SITE_URL}/case-studies/${p.slug}`;
  const facts = [
    p.client && `- **Client:** ${p.client}`,
    p.industry && `- **Industry:** ${p.industry}`,
    p.role && `- **Role:** ${p.role}`,
    p.year && `- **Year:** ${p.year}`,
    p.outcome && `- **Outcome:** ${p.outcome}`,
  ].filter(Boolean);
  return (
    frontmatter({
      title: p.title,
      url,
      author: "Nafiz Anam",
      published: iso(p.publishedAt),
      updated: iso(p.updatedAt),
      industry: p.industry,
      tags: p.tags,
    }) +
    `# ${p.title}\n\n` +
    (p.excerpt ? `> ${p.excerpt}\n\n` : "") +
    (facts.length ? `${facts.join("\n")}\n\n` : "") +
    htmlToMarkdown(p.contentHtml) +
    `\n\n---\nSource: ${url}\n`
  );
}

export function serviceToMarkdown(s: ServicePageData): string {
  const url = `${SITE_URL}/services/${s.slug}`;
  const list = (items: { title: string; description: string }[]) =>
    items.map((i) => `- **${i.title}:** ${i.description}`).join("\n");
  return (
    frontmatter({ title: s.metaTitle, url, author: "Nafiz Anam", image: absolutize(s.metaImage) }) +
    `# ${s.tagline}\n\n> ${s.metaDescription}\n\n` +
    `## ${s.headline} ${s.headlineAccent}\n\n${s.description}\n\n` +
    `## Problems this solves\n\n${list(s.problems)}\n\n` +
    `## What you get\n\n${list(s.deliverables)}\n\n` +
    `## Process\n\n${s.process.map((p) => `${p.number}. **${p.title}:** ${p.description}`).join("\n")}\n\n` +
    `## Ideal for\n\n${s.idealFor.map((i) => `- **${i.type}:** ${i.description}`).join("\n")}\n\n` +
    `## Technologies\n\n${s.technologies.join(", ")}\n\n` +
    (s.faqs.length ? `## FAQ\n\n${s.faqs.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}\n\n` : "") +
    `## ${s.ctaHeadline} ${s.ctaHeadlineAccent}\n\n${s.ctaDescription}\n\nBook a call: ${SITE_URL}/book\n\n---\nSource: ${url}\n`
  );
}

/**
 * `req` lets us tell an explicit `.md` URL (safe to cache publicly) from `Accept: text/markdown` negotiation on the
 * HTML URL, which must not be stored by a shared cache keyed on URL alone (it would poison the HTML page).
 */
export function markdownResponse(body: string, canonicalPath: string, req?: Request): Response {
  const negotiated = req ? !new URL(req.url).pathname.endsWith(".md") : false;
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": negotiated ? "private, no-store" : "public, max-age=3600, stale-while-revalidate=86400",
      Link: `<${SITE_URL}${canonicalPath}>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
      Vary: "Accept",
    },
  });
}

export const markdownNotFound = () =>
  new Response("# Not found\n", { status: 404, headers: { "Content-Type": "text/markdown; charset=utf-8" } });

// Pages whose copy lives in React section components (no CMS/data source). Their markdown is derived from the
// server-rendered HTML of the real page, so it can never drift from what visitors see.
export const RENDERED_PAGES: Record<string, { path: string; title: string }> = {
  home: { path: "/", title: "Nafiz Anam | Technology & Product Partner" },
  about: { path: "/about", title: "About Nafiz Anam" },
  "how-i-work": { path: "/how-i-work", title: "How I Work" },
  contact: { path: "/contact", title: "Contact" },
};

const pageTd = new TurndownService({ headingStyle: "atx", bulletListMarker: "-" });
pageTd.remove(["script", "style", "iframe", "nav", "footer", "form", "button", "template", "noscript"]);
pageTd.addRule("drop-svg", { filter: (n) => n.nodeName.toLowerCase() === "svg", replacement: () => "" });
pageTd.addRule("drop-images", { filter: "img", replacement: () => "" });
pageTd.addRule("absolute-links", {
  filter: (node) => node.nodeName === "A" && !!node.getAttribute("href"),
  replacement: (content, node) => {
    const href = (node as HTMLElement).getAttribute("href") ?? "";
    const abs = href.startsWith("/") ? `${SITE_URL}${href}` : href;
    const text = content.trim();
    if (abs.startsWith("#")) return text;
    return text ? `[${text}](${abs})` : abs.startsWith("mailto:") ? abs.slice(7) : abs;
  },
});

export async function renderedPageToMarkdown(key: string): Promise<string | null> {
  const page = RENDERED_PAGES[key];
  if (!page) return null;
  const origin = process.env.INTERNAL_WEB_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;
  try {
    const res = await fetch(`${origin}${page.path}`, {
      headers: { Accept: "text/html" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const main = html.match(/<main[\s\S]*<\/main>/i)?.[0];
    if (!main) return null;
    const body = pageTd.turndown(main).replace(/\n{3,}/g, "\n\n").trim();
    const url = `${SITE_URL}${page.path === "/" ? "" : page.path}`;
    return frontmatter({ title: page.title, url, author: "Nafiz Anam" }) + `${body}\n\n---\nSource: ${url}\n`;
  } catch {
    return null;
  }
}
