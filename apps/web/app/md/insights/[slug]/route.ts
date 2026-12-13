import { fetchBlogPost } from "@/lib/blog";
import { blogPostToMarkdown, markdownNotFound, markdownResponse } from "@/lib/markdown";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await fetchBlogPost(slug);
  if (!data || data.post.status !== "published") return markdownNotFound();
  return markdownResponse(blogPostToMarkdown(data.post), `/insights/${slug}`, req);
}
