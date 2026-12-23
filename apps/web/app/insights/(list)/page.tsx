import { redirect } from "next/navigation";
import type { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafizanam.com";

import { Nav } from "@/components/sections/Nav";
import { Footer } from "@/components/sections/Footer";
import { InsightsHero } from "@/components/sections/insights/InsightsHero";
import { ArticlesSection } from "@/components/sections/insights/ArticlesSection";
import { InsightsFAQ } from "@/components/sections/insights/InsightsFAQ";
import { fetchBlogList } from "@/lib/blog";

const TITLE = "Engineering Insights & Technical Notes | Nafiz Anam";
const DESCRIPTION =
  "Practical lessons on software architecture, engineering leadership, and building technology that businesses can actually depend on.";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { page?: string };
}): Promise<Metadata> {
  const page = Math.max(1, Number(searchParams.page) || 1);
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: "/insights", types: { "text/markdown": "/insights.md" } },
    robots: page > 1 ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      title: "Insights | Nafiz Anam",
      description: DESCRIPTION,
      url: "/insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Insights | Nafiz Anam",
      description: DESCRIPTION,
    },
  };
}

const PAGE_SIZE = 9;

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const { posts, categories, total, totalPages } = await fetchBlogList({ page, limit: PAGE_SIZE });

  if (page > 1 && totalPages > 0 && page > totalPages) {
    redirect("/insights");
  }

  const avgReadTime =
    posts.length > 0
      ? `${Math.round(posts.reduce((sum, p) => sum + p.readTimeMinutes, 0) / posts.length)} min`
      : "—";

  const insightsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE_URL}/insights#blog`,
        url: `${SITE_URL}/insights`,
        name: "Insights | Nafiz Anam",
        description: DESCRIPTION,
        author: { "@id": `${SITE_URL}/#person` },
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          "@id": `${SITE_URL}/insights/${p.slug}`,
          headline: p.title,
          url: `${SITE_URL}/insights/${p.slug}`,
          description: p.excerpt,
          ...(p.publishedAt ? { datePublished: p.publishedAt } : {}),
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How often do you publish?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No fixed schedule. I write when I have something genuinely useful to say, not to hit a quota.",
            },
          },
          {
            "@type": "Question",
            name: "What topics do you cover?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Mostly software architecture, engineering leadership, and the technical decisions founders and growing businesses get wrong most often. Occasionally, lessons from running Agilo IT and Syrona IT directly.",
            },
          },
          {
            "@type": "Question",
            name: "Can I suggest a topic?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. If there's a technical problem you're wrestling with and can't find a clear answer to, send it through the contact page. It's often exactly the kind of thing worth writing about.",
            },
          },
          {
            "@type": "Question",
            name: "Are these articles technical, or written for business readers?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Both, depending on the piece. Some go deep on architecture for other engineers. Others are written for founders and business leaders who need to understand a technical tradeoff without needing to implement it themselves.",
            },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights` },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(insightsSchema) }} />
      <Nav />
      <div className="dark bg-texture-lines bg-background text-foreground">
        <InsightsHero
          articlesPublished={total}
          topicCount={categories.length}
          avgReadTime={avgReadTime}
        />
      </div>
      <ArticlesSection posts={posts} categories={categories} page={page} totalPages={totalPages} />
      <InsightsFAQ />
      <Footer />
    </main>
  );
}
