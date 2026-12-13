import { fetchProjectList } from "@/lib/projects";
import { SITE_URL, markdownResponse } from "@/lib/markdown";

export async function GET(req: Request) {
  const { projects } = await fetchProjectList({ limit: 50 });
  const body =
    `# Case Studies\n\n> Client engagements with measurable outcomes.\n\n` +
    projects.map((p) => `- [${p.title}](${SITE_URL}/case-studies/${p.slug}.md): ${p.excerpt}`).join("\n") +
    "\n";
  return markdownResponse(body, "/case-studies", req);
}
