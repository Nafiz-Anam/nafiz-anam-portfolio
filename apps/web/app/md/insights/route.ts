import { fetchBlogList } from "@/lib/blog";
import { SITE_URL, markdownResponse } from "@/lib/markdown";

export async function GET(req: Request) {
  const { posts } = await fetchBlogList({ limit: 50 });
  const body =
    `# Insights\n\n> Articles by Nafiz Anam.\n\n` +
    posts.map((p) => `- [${p.title}](${SITE_URL}/insights/${p.slug}.md): ${p.excerpt}`).join("\n") +
    "\n";
  return markdownResponse(body, "/insights", req);
}
