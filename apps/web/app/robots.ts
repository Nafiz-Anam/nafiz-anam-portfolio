import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafizanam.com";

// Search/answer-engine crawlers and user-triggered AI fetchers are welcome. Pure training crawlers are not.
// NOTE: Cloudflare "Managed robots.txt" / AI Crawl Control can override this file at the edge.
const AI_RETRIEVAL_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
];
const AI_TRAINING_BOTS = ["GPTBot", "ClaudeBot", "anthropic-ai", "CCBot", "Bytespider", "Applebot-Extended", "Google-Extended"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // /*.md URLs are markdown twins for AI agents — not for search indexing.
      // Disallow them for Googlebot to avoid crawl budget waste and GSC noise.
      { userAgent: "*", allow: "/", disallow: "/*.md" },
      // AI retrieval bots are the intended consumers of the .md endpoints.
      { userAgent: AI_RETRIEVAL_BOTS, allow: "/" },
      { userAgent: AI_TRAINING_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
