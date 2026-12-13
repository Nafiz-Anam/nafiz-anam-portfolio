import { SERVICE_PAGES } from "@/lib/service-pages";
import { SITE_URL, markdownResponse } from "@/lib/markdown";

export async function GET(req: Request) {
  const body =
    `# Services\n\n> Services offered by Nafiz Anam, Technology & Product Partner.\n\n` +
    SERVICE_PAGES.map((s) => `- [${s.tagline}](${SITE_URL}/services/${s.slug}.md): ${s.metaDescription}`).join("\n") +
    "\n";
  return markdownResponse(body, "/services", req);
}
