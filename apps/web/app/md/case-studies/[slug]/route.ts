import { fetchProject } from "@/lib/projects";
import { markdownNotFound, markdownResponse, projectToMarkdown } from "@/lib/markdown";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await fetchProject(slug);
  if (!data || data.project.status !== "published") return markdownNotFound();
  return markdownResponse(projectToMarkdown(data.project), `/case-studies/${slug}`, req);
}
