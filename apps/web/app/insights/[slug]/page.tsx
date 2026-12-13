import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Clock, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Nav } from "@/components/sections/Nav";
import { Footer } from "@/components/sections/Footer";
import { BookingButton } from "@/components/sections/BookingButton";
import { draftMode } from "next/headers";
import { fetchBlogPost, fetchBlogList } from "@/lib/blog";
import { sanitizeContent } from "@/lib/sanitize";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { posts } = await fetchBlogList({ limit: 500 });
  return posts.map((p) => ({ slug: p.slug }));
}

function slugifyHeading(text: string) {
  return text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9\s]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}

function processHtml(rawHtml: string) {
  const html = sanitizeContent(rawHtml);
  type TocItem = { id: string; text: string };
  const toc: TocItem[] = [];
  const seen = new Map<string, number>();
  const processed = html.replace(/<(h[2-4])((?:\s[^>]*)?)>([\s\S]*?)<\/\1>/gi, (_m, tag, attrs, inner) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    const level = parseInt(tag[1], 10);
    const base = slugifyHeading(text) || `h${level}-${seen.size + 1}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    if (level === 2) toc.push({ id, text });
    const cleanAttrs = attrs.replace(/\s+id="[^"]*"/, "").replace(/\s+style="[^"]*"/, "");
    return `<${tag}${cleanAttrs} id="${id}" style="scroll-margin-top:96px">${inner}</${tag}>`;
  });
  return { processed, toc };
}

function formatDate(iso: string | Date | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

function extractFaq(html: string): { q: string; a: string }[] {
  const strip = (t: string) =>
    t.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&rarr;/g, "→").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ").trim();
  const start = html.search(/<h2[^>]*>\s*(frequently asked questions|faq)\s*<\/h2>/i);
  if (start === -1) return [];
  const rest = html.slice(start).replace(/^<h2[^>]*>[\s\S]*?<\/h2>/i, "");
  const next = rest.search(/<h2[\s>]/i);
  const section = next === -1 ? rest : rest.slice(0, next);
  const out: { q: string; a: string }[] = [];
  const re = /<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3[\s>]|$)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(section))) {
    const q = strip(m[1] ?? "");
    const a = strip(m[2] ?? "");
    if (q && a) out.push({ q, a });
  }
  return out;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { isEnabled: isPreview } = await draftMode();
  const data = await fetchBlogPost(slug, isPreview);
  if (!data) return { title: "Insights" };
  const { post } = data;
  return {
    title: post.seoTitle || post.title,
    alternates: { canonical: `/insights/${slug}`, types: { "text/markdown": `/insights/${slug}.md` } },
    description: post.seoDescription || post.excerpt,
    keywords: post.tags,
    ...(isPreview ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      images: post.ogImage || post.coverImageUrl
        ? [{ url: (post.ogImage || post.coverImageUrl) as string, alt: post.seoTitle || post.title }]
        : undefined,
      type: "article",
      publishedTime: post.publishedAt?.toString() ?? undefined,
      authors: [post.authorName],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      images: post.ogImage || post.coverImageUrl
        ? [{ url: (post.ogImage || post.coverImageUrl) as string, alt: post.seoTitle || post.title }]
        : undefined,
    },
  };
}

export default async function InsightDetailPage({ params }: Props) {
  const { slug } = await params;
  const { isEnabled: isPreview } = await draftMode();
  const data = await fetchBlogPost(slug, isPreview);
  if (!data) notFound();

  const { post, prev, next } = data;
  const { processed, toc } = processHtml(post.contentHtml);
  const SITE_URL_DRAFT = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafizanam.com";
  const initials = post.authorName.split(" ").map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();

  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafizanam.com";
  const faqItems = extractFaq(post.contentHtml);
  const articleSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${SITE_URL}/insights/${post.slug}#blogposting`,
        headline: post.seoTitle || post.title,
        description: post.seoDescription || post.excerpt,
        ...(post.ogImage || post.coverImageUrl ? { image: post.ogImage || post.coverImageUrl } : {}),
        datePublished: post.publishedAt ?? post.createdAt,
        dateModified: post.updatedAt,
        author: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        url: `${SITE_URL}/insights/${post.slug}`,
        mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/insights/${post.slug}` },
        inLanguage: "en",
        speakable: { "@type": "SpeakableSpecification", cssSelector: ["article h1", "article h2"] },
        isPartOf: { "@id": `${SITE_URL}/insights#blog` },
        ...(post.category ? { articleSection: post.category } : {}),
        ...(post.tags.length > 0 ? { keywords: post.tags.join(", ") } : {}),
        ...(post.readTimeMinutes ? { wordCount: post.readTimeMinutes * 200 } : {}),
      },
      ...(faqItems.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${SITE_URL}/insights/${post.slug}#faq`,
              mainEntity: faqItems.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights` },
          { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_URL}/insights/${post.slug}` },
        ],
      },
    ],
  };

  return (
    <main className="dark min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      {isPreview && (
        <div className="flex items-center justify-between bg-amber-500 px-6 py-2 text-xs font-bold text-black">
          <span>DRAFT PREVIEW: not published</span>
          <a href={`${SITE_URL_DRAFT}/api/disable-draft`} className="underline">Exit preview</a>
        </div>
      )}

      <Nav />

      <article className="relative">
        {/* Hero */}
        <div className="dark bg-texture-lines bg-background pb-10 pt-14 text-foreground">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-20">
          <Link
            href="/insights"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-foreground/40 transition-colors hover:text-foreground"
          >
            <ArrowLeft size={12} /> All insights
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {post.category && (
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                {post.category}
              </span>
            )}
            {post.tags.slice(0, 4).map((t) => (
              <span key={t} className="rounded-full border border-foreground/[0.08] bg-foreground/[0.03] px-2.5 py-0.5 text-[11px] text-foreground/40">
                #{t}
              </span>
            ))}
          </div>

          <h1 className="mt-6 text-[2rem] font-bold leading-[1.3] tracking-tight sm:text-[2.75rem] sm:leading-[1.25]">
            {post.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-foreground">{post.excerpt}</p>

          <div className="mt-7 flex flex-wrap items-center gap-4 rounded-xl border border-foreground/[0.08] bg-foreground/[0.03] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                {initials}
              </div>
              <div>
                <Link href="/about" className="text-sm font-semibold hover:text-accent">{post.authorName}</Link>
                <div className="text-[11px] text-foreground/40">Lead Software Engineer</div>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-5">
              <div className="flex items-center gap-1.5 text-xs text-foreground/40">
                <Calendar size={12} /> {formatDate(post.publishedAt)}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-foreground/40">
                <Clock size={12} /> {post.readTimeMinutes} min read
              </div>
            </div>
          </div>
        </div>

        {post.coverImageUrl && (
          <div className="mx-auto max-w-[1120px] px-6 pt-10 lg:px-20">
            <div className="overflow-hidden rounded-2xl border border-foreground/[0.08]">
              <Image src={post.coverImageUrl} alt={post.title} width={1200} height={630} className="h-auto w-full object-cover" priority />
            </div>
          </div>
        )}
        </div>

        {/* Content + TOC */}
        <div className="dark bg-texture-lines bg-background py-20 text-foreground">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-20">
          <div className="lg:flex lg:gap-12">
            {/* Article body */}
            <div className="min-w-0 lg:flex-1">
              <div
                className="prose prose-slate dark:prose-invert max-w-none text-base"
                dangerouslySetInnerHTML={{ __html: processed }}
              />

              {/* Prev / Next */}
              {(prev || next) && (
                <div className="mt-12 border-t border-panel-foreground/[0.08] pt-8">
                  <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-panel-foreground/40">Continue reading</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {prev ? (
                      <Link
                        href={`/insights/${prev.slug}`}
                        className="flex flex-col gap-1.5 rounded-xl border border-panel-foreground/[0.08] bg-background p-4 transition-all hover:-translate-y-0.5 hover:border-accent/40"
                      >
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-panel-foreground/40 hover:text-accent">
                          <ChevronLeft size={12} /> Previous
                        </span>
                        <span className="text-sm font-semibold leading-snug line-clamp-2">{prev.title}</span>
                      </Link>
                    ) : <div />}
                    {next ? (
                      <Link
                        href={`/insights/${next.slug}`}
                        className="flex flex-col items-end gap-1.5 rounded-xl border border-panel-foreground/[0.08] bg-background p-4 text-right transition-all hover:-translate-y-0.5 hover:border-accent/40"
                      >
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-panel-foreground/40 hover:text-accent">
                          Next <ChevronRight size={12} />
                        </span>
                        <span className="text-sm font-semibold leading-snug line-clamp-2">{next.title}</span>
                      </Link>
                    ) : <div />}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky TOC */}
            {toc.length > 0 && (
              <aside className="mt-10 hidden lg:mt-0 lg:block lg:w-[240px] lg:shrink-0">
                <div className="sticky top-24 rounded-xl border border-panel-foreground/[0.08] bg-background p-5">
                  <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-panel-foreground">On this page</p>
                  <ul className="space-y-2">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block text-[13px] text-panel-foreground/40 transition-colors hover:text-panel-foreground line-clamp-2"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}
          </div>
        </div>
        </div>

        {/* Final CTA */}
        <div className="dark bg-texture-lines bg-background border-t border-panel-foreground/[0.08] px-6 py-20 text-foreground lg:px-20">
          <div className="mx-auto flex max-w-[900px] flex-col items-center gap-6 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent">Work Together</p>
            <h2 className="max-w-[560px] text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
              Facing something similar in your product?
            </h2>
            <p className="max-w-[480px] text-[15px] leading-[1.8] text-foreground/40">
              I help founders and technical teams design, build, and scale software products the right way. Let's talk about your specific challenges.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <BookingButton
                location="blog_detail_final"
                eventParams={{ article_slug: post.slug }}
                className="rounded-[5px] bg-accent px-8 py-3.5 text-xs font-bold uppercase tracking-wide text-accent-foreground transition-opacity hover:opacity-90"
              >
                Book a Discovery Call
              </BookingButton>
              <Link
                href="/services"
                className="rounded-[5px] border border-foreground/20 px-8 py-3.5 text-xs font-bold uppercase tracking-wide transition-colors hover:border-foreground/40 hover:bg-foreground/[0.03]"
              >
                Explore Services
              </Link>
              <Link
                href="/case-studies"
                className="rounded-[5px] border border-foreground/20 px-8 py-3.5 text-xs font-bold uppercase tracking-wide transition-colors hover:border-foreground/40 hover:bg-foreground/[0.03]"
              >
                See Case Studies
              </Link>
            </div>
          </div>
        </div>
      </article>

      <Footer />
    </main>
  );
}
