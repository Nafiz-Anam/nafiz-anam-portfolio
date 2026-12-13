import { getServicePageData } from "@/lib/services";
import { markdownNotFound, markdownResponse, serviceToMarkdown } from "@/lib/markdown";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getServicePageData(slug);
  if (!data) return markdownNotFound();
  return markdownResponse(serviceToMarkdown(data), `/services/${slug}`, req);
}
