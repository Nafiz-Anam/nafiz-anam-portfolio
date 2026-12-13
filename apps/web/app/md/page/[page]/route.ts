import { RENDERED_PAGES, markdownNotFound, markdownResponse, renderedPageToMarkdown } from "@/lib/markdown";

export async function GET(req: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const md = await renderedPageToMarkdown(page);
  if (!md) return markdownNotFound();
  return markdownResponse(md, RENDERED_PAGES[page]!.path, req);
}
