import { fetchBlogList, fetchBlogPost } from "@/lib/blog";
import { fetchProject, fetchProjectList } from "@/lib/projects";
import { SERVICE_PAGES } from "@/lib/service-pages";
import { SITE_URL, blogPostToMarkdown, projectToMarkdown, serviceToMarkdown } from "@/lib/markdown";

export const revalidate = 3600;

export async function GET() {
  const [{ posts }, { projects }] = await Promise.all([
    fetchBlogList({ limit: 50 }),
    fetchProjectList({ limit: 50 }),
  ]);
  const [postDocs, projectDocs] = await Promise.all([
    Promise.all(posts.map((p) => fetchBlogPost(p.slug))),
    Promise.all(projects.map((p) => fetchProject(p.slug))),
  ]);

  const sections = [
    `# Nafiz Anam: full site content\n\n> Technology & Product Partner for growth-stage businesses and funded founders. Canonical site: ${SITE_URL}. Index: ${SITE_URL}/llms.txt`,
    ...SERVICE_PAGES.map(serviceToMarkdown),
    ...projectDocs.flatMap((d) => (d?.project.status === "published" ? [projectToMarkdown(d.project)] : [])),
    ...postDocs.flatMap((d) => (d?.post.status === "published" ? [blogPostToMarkdown(d.post)] : [])),
  ];

  return new Response(sections.join("\n\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
