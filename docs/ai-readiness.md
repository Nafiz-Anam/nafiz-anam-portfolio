# AI / LLM / GEO readiness

Date: 2026-12-14

## Audit result (before)

Good: server-rendered HTML, `/llms.txt`, rich JSON-LD (Person, Organization, ProfessionalService, Service, FAQPage,
BreadcrumbList, BlogPosting, SpeakableSpecification), sitemap, RSS, canonicals.

Blocking issue (not fixable in code): Cloudflare's managed robots.txt overrides `app/robots.ts` at the edge and
sets `Disallow: /` for GPTBot, ClaudeBot, anthropic-ai, Google-Extended, CCBot and for user-triggered fetchers
(ChatGPT-User, Claude-User, Perplexity-User, MistralAI-User, NotebookLM). `ClaudeBot` and `PerplexityBot` user agents
also got HTTP 403 from the edge (WAF / bot fight).

## What was built (apps/web)

One source of truth, two renderings. No separate site.

| Capability | Where |
| --- | --- |
| `.md` twin of every page (`/x.md`) | rewrites in `next.config.mjs` -> `app/md/**` |
| `Accept: text/markdown` on the normal URL | same rewrites (`has: accept`) |
| Services / insights / case studies markdown | `lib/markdown.ts` (turndown, input run through `sanitizeContent`) |
| Home, about, how-i-work, contact markdown | derived from the server-rendered HTML of the real page (`renderedPageToMarkdown`), so it cannot drift |
| `/llms-full.txt` | `app/llms-full.txt/route.ts` (all services, case studies, posts) |
| `/llms.txt` links to `.md` URLs + full-content pointer | `app/llms.txt/route.ts` |
| `<link rel="alternate" type="text/markdown">` | `alternates.types` in every page's metadata |
| robots.txt: retrieval bots allowed, training bots disallowed | `app/robots.ts` |

Response headers on markdown: `Content-Type: text/markdown`, `Link: <html url>; rel="canonical"`,
`X-Robots-Tag: noindex`, `Vary: Accept`. Explicit `.md` URLs are publicly cacheable (5 min, +1h stale-while-revalidate); `Accept`-negotiated responses are
`private, no-store` so a shared cache keyed on URL cannot serve markdown in place of the HTML page.

Dynamic content: blog and case-study markdown is read from the API on request (60s fetch revalidate, 1h HTTP cache).

## Verified locally

- `/about.md`, `/how-i-work.md`, `/contact.md`, `/index.md`, service/insight/case-study `.md`, list `.md`, `/llms.txt`,
  `/llms-full.txt` (~335 KB, 37 sources) return correct markdown. Unknown slug -> 404 `text/markdown`.
- Insights/case studies tested against the production API (`INTERNAL_API_URL=https://api.nafizanam.com`).
- `tsc --noEmit` clean.

## Still needs the owner (Cloudflare dashboard)

1. Security -> Bots -> AI Crawl Control / Managed robots.txt: turn off the managed block, or allow the retrieval bots
   (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User). Otherwise it overrides
   `app/robots.ts`.
2. WAF: add a skip rule for those user agents so they stop getting 403.
3. Training-bot policy is a choice: `app/robots.ts` currently disallows GPTBot, ClaudeBot, anthropic-ai, CCBot,
   Bytespider, Applebot-Extended, Google-Extended (matches the prior `ai-train=no` stance). Edit if that changes.
4. After deploy, verify:
   `curl -A ClaudeBot -I https://nafizanam.com/about.md`, `curl https://nafizanam.com/robots.txt`,
   `curl -H 'Accept: text/markdown' https://nafizanam.com/about`.

## Notes / known limits

- Markdown for component-built pages is fetched from the app itself (`INTERNAL_WEB_URL`, default `http://localhost:$PORT`;
  the web container listens on 3000). Documented in `.env.example`.
- No major AI vendor documents preferring `.md` twins or `llms.txt`; they help agents and RAG tools. Crawlability and
  entity data (JSON-LD, sameAs) remain the main GEO levers.
- `/book` has no markdown twin (interactive booking page).
- Existing gap (unrelated): page-level `alternates` replaces the layout's RSS `<link>`; not changed here.

## Freshness on publish

Publishing a post or case study makes the API revalidate `/`, the list and slug pages, `/sitemap.xml`, `/llms.txt` and
`/llms-full.txt`. Markdown routes read the API per request (60s fetch cache). Markdown HTTP cache is 5 min. Services
markdown changes only on deploy (static data).
